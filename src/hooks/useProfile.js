import { useState, useEffect } from 'react'
import { useAuth }   from '../contexts/AuthContext'
import { supabase }  from '../lib/supabase'

export function useProfile() {
  const { user } = useAuth()
  const [profile, setProfile]   = useState(null)
  const [loading, setLoading]   = useState(false)
  const [saving,  setSaving]    = useState(false)

  useEffect(() => {
    if (!user || !supabase) return
    setLoading(true)
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        setProfile(data)
        setLoading(false)
      })
  }, [user?.id])

  const updateProfile = async (fields) => {
    if (!user || !supabase) return
    setSaving(true)
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, ...fields, updated_at: new Date().toISOString() })
      .select()
      .single()
    if (!error && data) setProfile(data)
    setSaving(false)
    if (error) throw error
  }

  return { profile, loading, saving, updateProfile }
}
