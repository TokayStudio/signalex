import { useState } from 'react'
import { useAuth }    from '../contexts/AuthContext'
import { useProfile } from '../hooks/useProfile'
import AuthModal      from '../components/auth/AuthModal'

function Avatar({ name, size = 20 }) {
  const initial = name?.[0]?.toUpperCase() ?? '?'
  return (
    <div
      className={`w-${size} h-${size} rounded-full bg-accent2 flex items-center justify-center flex-shrink-0`}
      style={{ width: size * 4, height: size * 4 }}
    >
      <span className="font-syne font-bold text-white" style={{ fontSize: size * 1.5 }}>
        {initial}
      </span>
    </div>
  )
}

export default function ProfilePage() {
  const { user, signOut }             = useAuth()
  const { profile, loading, saving, updateProfile } = useProfile()
  const [editing, setEditing]         = useState(false)
  const [name, setName]               = useState('')
  const [authOpen, setAuthOpen]       = useState(false)
  const [copied, setCopied]           = useState(false)

  if (!user) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 text-center gap-6">
          <span className="text-6xl">🌿</span>
          <div>
            <h2 className="font-syne font-bold text-2xl text-primary mb-2">Ton espace Jungle</h2>
            <p className="text-secondary text-sm leading-relaxed">
              Connecte-toi pour retrouver ton feed sur tous tes appareils et obtenir ton code Jungle unique.
            </p>
          </div>
          <button
            onClick={() => setAuthOpen(true)}
            className="bg-accent text-white px-8 py-3 rounded-full text-sm font-medium transition-all active:scale-95"
          >
            Se connecter
          </button>
        </div>
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </>
    )
  }

  const displayName = profile?.name || user.email?.split('@')[0] || 'Explorateur'
  const jungleCode  = profile?.jungle_code || '—'

  const handleEdit = () => {
    setName(displayName)
    setEditing(true)
  }

  const handleSave = async () => {
    try {
      await updateProfile({ name: name.trim() || displayName })
      setEditing(false)
    } catch {
      // keep editing open on error
    }
  }

  const copyCode = () => {
    navigator.clipboard.writeText(jungleCode).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="px-4 pt-8 pb-6 max-w-lg mx-auto space-y-6">
      {/* Avatar + name */}
      <div className="flex flex-col items-center gap-4 pb-2">
        <Avatar name={displayName} size={20} />

        {editing ? (
          <div className="flex items-center gap-2 w-full max-w-xs">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="flex-1 bg-card border border-white/10 rounded-xl px-4 py-2 text-primary text-sm font-medium focus:outline-none focus:border-accent"
              placeholder="Ton prénom ou pseudo"
              autoFocus
              maxLength={40}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium disabled:opacity-50 transition-all active:scale-95"
            >
              {saving ? '…' : '✓'}
            </button>
            <button
              onClick={() => setEditing(false)}
              className="px-3 py-2 rounded-xl bg-muted text-secondary text-sm"
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="text-center">
            <h1 className="font-syne font-bold text-2xl text-primary">{displayName}</h1>
            <p className="text-secondary text-sm mt-0.5">{user.email}</p>
            <button
              onClick={handleEdit}
              className="mt-2 text-xs text-accent hover:text-accent/80 transition-colors"
            >
              Modifier le nom
            </button>
          </div>
        )}
      </div>

      {/* Jungle code card */}
      <div className="bg-card rounded-card p-5 border border-accent/20 space-y-2">
        <p className="text-[11px] font-medium text-accent uppercase tracking-widest">
          🌿 Code Jungle
        </p>
        {loading ? (
          <div className="h-8 w-32 bg-muted rounded-lg animate-pulse" />
        ) : (
          <div className="flex items-center justify-between gap-3">
            <span className="font-syne font-bold text-3xl text-primary tracking-wider">
              {jungleCode}
            </span>
            <button
              onClick={copyCode}
              className="px-4 py-2 rounded-xl bg-accent/15 text-accent text-sm font-medium hover:bg-accent/25 transition-colors active:scale-95"
            >
              {copied ? '✓ Copié' : 'Copier'}
            </button>
          </div>
        )}
        <p className="text-xs text-secondary leading-relaxed">
          Partage ce code avec tes amis pour qu'ils te retrouvent dans Jungle.
        </p>
      </div>

      {/* Info */}
      <div className="bg-card rounded-card divide-y divide-white/5 border border-white/[0.04]">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm text-secondary">Email</span>
          <span className="text-sm text-primary">{user.email}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm text-secondary">Compte créé</span>
          <span className="text-sm text-primary">
            {user.created_at
              ? new Date(user.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
              : '—'}
          </span>
        </div>
      </div>

      {/* Sign out */}
      <button
        onClick={signOut}
        className="w-full py-3 rounded-card text-sm font-medium text-red-400 bg-red-400/10 hover:bg-red-400/15 transition-colors active:scale-95 border border-red-400/15"
      >
        Se déconnecter
      </button>
    </div>
  )
}
