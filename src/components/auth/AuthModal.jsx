import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

function LoginForm({ onClose }) {
  const { signIn, isSupabaseEnabled } = useAuth()
  const [email,   setEmail]   = useState('')
  const [status,  setStatus]  = useState('idle') // idle | loading | sent | error
  const [errMsg,  setErrMsg]  = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('loading')
    setErrMsg('')
    try {
      await signIn(email.trim())
      setStatus('sent')
    } catch (err) {
      setErrMsg(err.message)
      setStatus('error')
    }
  }

  if (!isSupabaseEnabled) {
    return (
      <div className="text-center py-6 space-y-2">
        <p className="text-4xl">⚙️</p>
        <p className="font-medium text-primary text-sm">Supabase non configuré</p>
        <p className="text-secondary text-xs">Remplis les variables VITE_SUPABASE_* dans .env.local</p>
      </div>
    )
  }

  if (status === 'sent') {
    return (
      <div className="text-center py-6 space-y-3 fade-up">
        <p className="text-5xl">📬</p>
        <p className="font-syne font-bold text-lg text-primary">Vérifie tes emails !</p>
        <p className="text-secondary text-sm leading-relaxed">
          On a envoyé un lien magique à<br />
          <span className="text-primary font-medium">{email}</span>
        </p>
        <p className="text-xs text-secondary">Clique sur le lien dans l'email pour te connecter.</p>
        <button onClick={onClose} className="text-accent text-sm font-medium mt-2 block mx-auto">
          Fermer
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center space-y-1">
        <p className="font-syne font-bold text-xl text-primary">Synchronise tes appareils</p>
        <p className="text-secondary text-sm">Entre ton email pour recevoir un lien de connexion</p>
      </div>

      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="ton@email.com"
        autoComplete="email"
        className="w-full bg-bg rounded-card px-4 py-3.5 text-sm text-primary placeholder-secondary outline-none focus:ring-2 focus:ring-accent/30 transition-all"
        disabled={status === 'loading'}
      />

      {status === 'error' && (
        <p className="text-xs text-center" style={{ color: '#FF3B30' }}>{errMsg}</p>
      )}

      <button
        type="submit"
        disabled={!email.trim() || status === 'loading'}
        className="w-full bg-accent text-white font-medium py-3.5 rounded-card text-sm transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
      >
        {status === 'loading' ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Envoi en cours…
          </>
        ) : (
          '✉️ Envoyer le lien magique'
        )}
      </button>

      <button
        type="button"
        onClick={onClose}
        className="w-full text-secondary text-sm py-2 transition-colors hover:text-primary"
      >
        Continuer sans compte
      </button>
    </form>
  )
}

function ProfileView({ onClose }) {
  const { user, signOut } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
    onClose()
  }

  const initial = user?.email?.[0]?.toUpperCase() ?? '?'

  return (
    <div className="space-y-5 fade-up">
      {/* Avatar + email */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center flex-shrink-0">
          <span className="text-white font-syne font-bold text-2xl">{initial}</span>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-secondary">Connecté en tant que</p>
          <p className="font-medium text-primary text-sm truncate">{user?.email}</p>
          <div className="flex items-center gap-1 mt-1">
            <span className="w-2 h-2 rounded-full bg-green inline-block" style={{ backgroundColor: '#34C759' }} />
            <span className="text-xs text-secondary">Synchronisé</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-black/5" />

      {/* Actions */}
      <div className="space-y-2">
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full text-left px-4 py-3 rounded-card bg-bg text-sm font-medium transition-all active:scale-95 flex items-center gap-3"
          style={{ color: '#FF3B30' }}
        >
          <span>↩️</span>
          {signingOut ? 'Déconnexion…' : 'Se déconnecter'}
        </button>
      </div>
    </div>
  )
}

export default function AuthModal({ open, onClose }) {
  const { user } = useAuth()

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className={`fixed left-0 right-0 bottom-0 z-50 bg-card rounded-t-3xl p-6 pt-4 shadow-2xl transition-transform duration-300 ease-out max-w-lg mx-auto ${open ? 'translate-y-0' : 'translate-y-full'}`}
      >
        {/* Handle */}
        <div className="w-10 h-1 rounded-full bg-black/10 mx-auto mb-5" />

        {/* Fermer */}
        <button
          onClick={onClose}
          className="absolute top-4 right-5 text-secondary hover:text-primary text-2xl leading-none transition-colors"
        >
          ×
        </button>

        {user ? <ProfileView onClose={onClose} /> : <LoginForm onClose={onClose} />}
      </div>
    </>
  )
}
