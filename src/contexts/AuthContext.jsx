import { createContext, useContext, useState, useEffect } from 'react'
import { supabase, isSupabaseEnabled } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseEnabled) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email) => {
    if (!isSupabaseEnabled) throw new Error('Supabase non configuré')
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) throw error
  }

  const verifyOtp = async (email, token) => {
    if (!isSupabaseEnabled) throw new Error('Supabase non configuré')
    // Try both types — Supabase sends magiclink tokens via signInWithOtp
    for (const type of ['magiclink', 'email']) {
      const { data, error } = await supabase.auth.verifyOtp({ email, token, type })
      if (!error && data.session) return
    }
    throw new Error('Code incorrect ou expiré — demande un nouveau code')
  }

  const signOut = async () => {
    if (!isSupabaseEnabled) return
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, verifyOtp, signOut, isSupabaseEnabled }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
