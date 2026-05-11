import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { useLocalStorage } from './useLocalStorage'

export function useReadHistory() {
  const { user } = useAuth()
  const [localRead, setLocalRead] = useLocalStorage('signal:read', [])
  const [dbRead,    setDbRead]    = useState(new Set())

  useEffect(() => {
    if (!user || !supabase) return
    supabase
      .from('read_history')
      .select('item_url')
      .then(({ data }) => {
        if (data) setDbRead(new Set(data.map(r => r.item_url)))
      })
  }, [user?.id])

  const isRead = (url) => user ? dbRead.has(url) : localRead.includes(url)

  const markRead = async (url) => {
    if (user && supabase) {
      if (dbRead.has(url)) return
      setDbRead(prev => new Set([...prev, url]))
      supabase.from('read_history').upsert(
        { user_id: user.id, item_url: url },
        { onConflict: 'user_id,item_url' }
      )
    } else {
      setLocalRead(prev => prev.includes(url) ? prev : [...prev, url])
    }
  }

  return { isRead, markRead }
}
