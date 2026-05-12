import { useState, useEffect, useRef } from 'react'
import { useAuth }         from '../contexts/AuthContext'
import { useSync }         from '../contexts/SyncContext'
import { useToast }        from '../contexts/ToastContext'
import { supabase }        from '../lib/supabase'
import { useLocalStorage } from './useLocalStorage'
import { detectCategory }  from '../lib/categoryUtils'

const PALETTE = ['#007AFF', '#FF9500', '#34C759', '#AF52DE', '#FF3B30', '#5AC8FA', '#FF2D55']

const DEFAULT_SOURCES = [
  { id: 'default-blast',    title: 'Blast',            type: 'rss',     feedUrl: 'https://www.blast-info.fr/feed',                                              emoji: '💥', color: '#FF3B30', favicon: 'https://www.blast-info.fr/favicon.ico',   description: 'Média indépendant',           category: 'Investigation' },
  { id: 'default-disclose', title: 'Disclose',         type: 'rss',     feedUrl: 'https://disclose.ngo/fr/feed',                                                emoji: '🔍', color: '#007AFF', favicon: 'https://disclose.ngo/favicon.ico',         description: 'Journalisme d\'investigation', category: 'Investigation' },
  { id: 'default-reflets',  title: 'Reflets',          type: 'rss',     feedUrl: 'https://reflets.info/feed',                                                   emoji: '📡', color: '#34C759', favicon: 'https://reflets.info/favicon.ico',          description: 'Média indépendant',           category: 'Investigation' },
  { id: 'default-off',      title: 'Off Investigation', type: 'youtube', feedUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCt3DBRovH2lEGLo_5lATe8Q', emoji: '🎬', color: '#AF52DE', favicon: null,                                        description: 'Chaîne YouTube',              category: 'Investigation' },
]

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
    category:    row.category              ?? null,
    addedAt:     row.created_at,
  }
}

export function useSources() {
  const { user }            = useAuth()
  const { push: queuePush } = useSync()
  const { showToast }       = useToast()
  const [localSources, setLocalSources] = useLocalStorage('signal:sources', DEFAULT_SOURCES)
  const [dbSources,    setDbSources]    = useState([])
  const [loading,      setLoading]      = useState(false)
  const ownWrites = useRef(new Set())

  // ── Initial load ───────────────────────────────────────────────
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

  // ── Realtime ───────────────────────────────────────────────────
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
            if (isOwnWrite) { ownWrites.current.delete(newRow.id); return }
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

  // ── addSource ──────────────────────────────────────────────────
  const addSource = async (source) => {
    const color    = source.color    || PALETTE[sources.length % PALETTE.length]
    const category = source.category || detectCategory(source)
    const newId    = crypto.randomUUID()

    if (user && supabase) {
      const row = {
        id:       newId,
        user_id:  user.id,
        name:     source.title,
        type:     source.type,
        feed_url: source.feedUrl,
        metadata: { favicon: source.favicon, description: source.description },
        color,
        emoji:    source.emoji ?? '📰',
        category,
      }
      setDbSources(prev => {
        if (prev.some(s => s.feedUrl === source.feedUrl)) return prev
        return [...prev, { ...source, id: newId, color, category, addedAt: new Date().toISOString() }]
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
        return [...prev, { ...source, id: crypto.randomUUID(), color, category, addedAt: new Date().toISOString() }]
      })
    }
  }

  // ── removeSource ───────────────────────────────────────────────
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
