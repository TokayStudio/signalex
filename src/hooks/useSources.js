import { useState, useEffect, useRef } from 'react'
import { useAuth }         from '../contexts/AuthContext'
import { useSync }         from '../contexts/SyncContext'
import { useToast }        from '../contexts/ToastContext'
import { supabase }        from '../lib/supabase'
import { useLocalStorage } from './useLocalStorage'

const PALETTE = ['#007AFF', '#FF9500', '#34C759', '#AF52DE', '#FF3B30', '#5AC8FA', '#FF2D55']

function fromDb(row) {
  return {
    id:          row.id,
    title:       row.name,
    type:        row.type,
    feedUrl:     row.feed_url,
    favicon:     row.metadata?.favicon     ?? null,
    description: row.metadata?.description ?? '',
    emoji:       row.emoji                 ?? '📰',
    color:       row.color,
    addedAt:     row.created_at,
  }
}

export function useSources() {
  const { user }            = useAuth()
  const { push: queuePush } = useSync()
  const { showToast }       = useToast()
  const [localSources, setLocalSources] = useLocalStorage('signal:sources', [])
  const [dbSources,    setDbSources]    = useState([])
  const [loading,      setLoading]      = useState(false)
  const ownWrites = useRef(new Set()) // IDs écrits par cet appareil

  // ── Chargement initial ─────────────────────────────────────────
  useEffect(() => {
    if (!user || !supabase) return
    setLoading(true)
    supabase
      .from('sources')
      .select('*')
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setDbSources(data.map(fromDb))
        setLoading(false)
      })
  }, [user?.id])

  // ── Subscription Realtime ──────────────────────────────────────
  useEffect(() => {
    if (!user || !supabase) return

    const channel = supabase
      .channel(`sources-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sources', filter: `user_id=eq.${user.id}` },
        ({ eventType, new: newRow, old: oldRow }) => {
          if (eventType === 'INSERT') {
            const isOwnWrite = ownWrites.current.has(newRow.id)
            if (isOwnWrite) {
              ownWrites.current.delete(newRow.id)
              return // Déjà ajouté optimistiquement
            }
            // Vient d'un autre appareil
            setDbSources(prev => {
              if (prev.some(s => s.id === newRow.id)) return prev
              return [...prev, fromDb(newRow)]
            })
            showToast(`📡 Source ajoutée depuis un autre appareil`, 'info')
          }

          if (eventType === 'DELETE') {
            setDbSources(prev => prev.filter(s => s.id !== oldRow.id))
          }

          if (eventType === 'UPDATE') {
            setDbSources(prev => prev.map(s => s.id === newRow.id ? fromDb(newRow) : s))
          }
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user?.id])

  const sources = user ? dbSources : localSources

  // ── addSource ─────────────────────────────────────────────────
  const addSource = async (source) => {
    const color = source.color || PALETTE[sources.length % PALETTE.length]
    const newId = crypto.randomUUID() // UUID client pour traquer nos propres écritures

    if (user && supabase) {
      const row = {
        id:       newId,
        user_id:  user.id,
        name:     source.title,
        type:     source.type,
        feed_url: source.feedUrl,
        metadata: { favicon: source.favicon, description: source.description, emoji: source.emoji },
        color,
        emoji: source.emoji ?? '📰',
      }
      // Optimistic update
      setDbSources(prev => {
        if (prev.some(s => s.feedUrl === source.feedUrl)) return prev
        return [...prev, { ...source, id: newId, color, addedAt: new Date().toISOString() }]
      })
      ownWrites.current.add(newId)

      try {
        const { error } = await supabase
          .from('sources')
          .upsert(row, { onConflict: 'user_id,feed_url' })
        if (error) throw error
      } catch {
        ownWrites.current.delete(newId)
        queuePush('add_source', row)
      }
    } else {
      setLocalSources(prev => {
        if (prev.some(s => s.feedUrl === source.feedUrl)) return prev
        return [...prev, { ...source, id: crypto.randomUUID(), color, addedAt: new Date().toISOString() }]
      })
    }
  }

  // ── removeSource ──────────────────────────────────────────────
  const removeSource = async (id) => {
    if (user && supabase) {
      setDbSources(prev => prev.filter(s => s.id !== id))
      try {
        const { error } = await supabase.from('sources').delete().eq('id', id)
        if (error) throw error
      } catch {
        queuePush('remove_source', { id })
      }
    } else {
      setLocalSources(prev => prev.filter(s => s.id !== id))
    }
  }

  return { sources, addSource, removeSource, loading }
}
