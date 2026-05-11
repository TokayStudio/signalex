import { useState, useEffect, useRef } from 'react'
import { useAuth }         from '../contexts/AuthContext'
import { useSync }         from '../contexts/SyncContext'
import { useToast }        from '../contexts/ToastContext'
import { supabase }        from '../lib/supabase'
import { useLocalStorage } from './useLocalStorage'

function fromDb(row) {
  return {
    id:          row.id,
    title:       row.title,
    url:         row.url,
    link:        row.url,
    description: row.description,
    thumbnail:   row.thumbnail,
    pubDate:     row.published_at,
    savedAt:     row.saved_at,
    sourceId:    row.source_id,
  }
}

export function useSavedItems() {
  const { user }            = useAuth()
  const { push: queuePush } = useSync()
  const { showToast }       = useToast()
  const [localSaved, setLocalSaved] = useLocalStorage('signal:saved', [])
  const [dbSaved,    setDbSaved]    = useState([])
  const [loading,    setLoading]    = useState(false)
  const ownWrites = useRef(new Set())

  // ── Chargement initial ─────────────────────────────────────────
  useEffect(() => {
    if (!user || !supabase) return
    setLoading(true)
    supabase
      .from('saved_items')
      .select('*')
      .order('saved_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setDbSaved(data.map(fromDb))
        setLoading(false)
      })
  }, [user?.id])

  // ── Subscription Realtime ──────────────────────────────────────
  useEffect(() => {
    if (!user || !supabase) return

    const channel = supabase
      .channel(`saved-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'saved_items', filter: `user_id=eq.${user.id}` },
        ({ eventType, new: newRow, old: oldRow }) => {
          if (eventType === 'INSERT') {
            const isOwnWrite = ownWrites.current.has(newRow.id)
            if (isOwnWrite) {
              ownWrites.current.delete(newRow.id)
              // Remplace l'optimistic par les vraies données Supabase
              setDbSaved(prev => prev.map(s =>
                s.id === newRow.id ? fromDb(newRow) : s
              ))
              return
            }
            // Vient d'un autre appareil
            setDbSaved(prev => {
              if (prev.some(s => s.id === newRow.id)) return prev
              return [fromDb(newRow), ...prev]
            })
            showToast('🔖 Article sauvegardé depuis un autre appareil', 'info')
          }

          if (eventType === 'DELETE') {
            setDbSaved(prev => prev.filter(s => s.id !== oldRow.id))
          }
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user?.id])

  const saved = user ? dbSaved : localSaved

  // ── saveItem ──────────────────────────────────────────────────
  const saveItem = async (article) => {
    if (user && supabase) {
      const newId = crypto.randomUUID()
      const row = {
        id:           newId,
        user_id:      user.id,
        source_id:    article.source?.id ?? null,
        title:        article.title,
        url:          article.link,
        description:  article.description  ?? null,
        thumbnail:    article.thumbnail    ?? null,
        published_at: article.pubDate      ?? null,
      }
      // Optimistic update
      const optimistic = {
        id: newId, title: article.title, url: article.link, link: article.link,
        description: article.description, thumbnail: article.thumbnail,
        pubDate: article.pubDate, savedAt: new Date().toISOString(),
        sourceId: article.source?.id ?? null,
      }
      setDbSaved(prev => [optimistic, ...prev.filter(s => s.url !== article.link)])
      ownWrites.current.add(newId)

      try {
        const { error } = await supabase
          .from('saved_items')
          .upsert(row, { onConflict: 'user_id,url' })
        if (error) throw error
      } catch {
        ownWrites.current.delete(newId)
        queuePush('save_item', row)
      }
    } else {
      setLocalSaved(prev => {
        if (prev.some(s => s.url === article.link)) return prev
        return [{
          id: crypto.randomUUID(), title: article.title, url: article.link,
          link: article.link, description: article.description ?? null,
          thumbnail: article.thumbnail ?? null, pubDate: article.pubDate ?? null,
          savedAt: new Date().toISOString(), source: article.source ?? null,
        }, ...prev]
      })
    }
  }

  // ── unsaveItem ────────────────────────────────────────────────
  const unsaveItem = async (url) => {
    if (user && supabase) {
      setDbSaved(prev => prev.filter(s => s.url !== url))
      try {
        const { error } = await supabase
          .from('saved_items')
          .delete()
          .eq('user_id', user.id)
          .eq('url', url)
        if (error) throw error
      } catch {
        queuePush('unsave_item', { url })
      }
    } else {
      setLocalSaved(prev => prev.filter(s => s.url !== url))
    }
  }

  const isSaved = (url) => saved.some(s => s.url === url)

  return { saved, saveItem, unsaveItem, isSaved, loading }
}
