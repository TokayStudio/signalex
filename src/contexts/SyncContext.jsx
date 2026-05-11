import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth }          from './AuthContext'
import { useNetworkStatus } from '../hooks/useNetworkStatus'
import { supabase }         from '../lib/supabase'
import { useLocalStorage }  from '../hooks/useLocalStorage'

const SyncContext = createContext(null)

// Exécute un item de la queue sur Supabase
async function processItem(item, userId) {
  const { type, payload } = item
  switch (type) {
    case 'add_source':
      await supabase.from('sources')
        .upsert({ ...payload, user_id: userId }, { onConflict: 'user_id,feed_url' })
      break
    case 'remove_source':
      await supabase.from('sources').delete().eq('id', payload.id).eq('user_id', userId)
      break
    case 'save_item':
      await supabase.from('saved_items')
        .upsert({ ...payload, user_id: userId }, { onConflict: 'user_id,url' })
      break
    case 'unsave_item':
      await supabase.from('saved_items').delete().eq('user_id', userId).eq('url', payload.url)
      break
    default:
      break
  }
}

export function SyncProvider({ children }) {
  const { user }    = useAuth()
  const { isOnline } = useNetworkStatus()
  const [queue, setQueue] = useLocalStorage('signal:sync-queue', [])
  const [syncing, setSyncing] = useState(false)

  const push = useCallback((type, payload) => {
    setQueue(prev => [...prev, {
      id:        crypto.randomUUID(),
      type,
      payload,
      createdAt: new Date().toISOString(),
    }])
  }, [setQueue])

  const flush = useCallback(async () => {
    if (!user || !supabase || !queue.length) return
    setSyncing(true)

    const failed = []
    for (const item of queue) {
      try {
        await processItem(item, user.id)
      } catch {
        failed.push(item)
      }
    }

    setQueue(failed)
    setSyncing(false)
  }, [user, queue, setQueue])

  // Vide la queue quand on revient en ligne
  useEffect(() => {
    if (isOnline && user && queue.length > 0) {
      flush()
    }
  }, [isOnline, user?.id])

  // Vide la queue au login si on est en ligne
  useEffect(() => {
    if (user && isOnline && queue.length > 0) {
      flush()
    }
  }, [user?.id])

  // Vide la queue sur déconnexion (les items d'un autre user ne doivent pas persister)
  useEffect(() => {
    if (!user) setQueue([])
  }, [user?.id])

  const status = !isOnline
    ? 'offline'
    : syncing
      ? 'syncing'
      : queue.length > 0
        ? 'pending'
        : 'synced'

  return (
    <SyncContext.Provider value={{ isOnline, syncing, queueSize: queue.length, status, push, flush }}>
      {children}
    </SyncContext.Provider>
  )
}

export function useSync() {
  return useContext(SyncContext)
}
