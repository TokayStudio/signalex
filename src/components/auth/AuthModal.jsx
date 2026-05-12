import { useState, useRef } from 'react'
import { useAuth } from '../../contexts/AuthContext'

function OtpInput({ length, value, onChange }) {
  const inputs = useRef([])
  const digits = value.split('')

  const handleChange = (i, e) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = val
    onChange(next.join(''))
    if (val && i < length - 1) inputs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted)
    inputs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ''}
          onChange={e => handleChange(i, e)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={handlePaste}
          autoFocus={i === 0}
          className="w-9 h-12 text-center text-xl font-syne font-bold rounded-xl bg-bg text-primary outline-none transition-all"
          style={{
            boxShadow: digits[i]
              ? '0 0 0 2px #007AFF'
              : '0 0 0 1.5px #E5E5EA',
          }}
        />
      ))}
    </div>
  )
}

function LoginForm({ onClose }) {
  const { signIn, verifyOtp, isSupabaseEnabled } = useAuth()
  const [email,   setEmail]   = useState('')
  const [code,    setCode]    = useState('')
  const [otpLen,  setOtpLen]  = useState(8)
  const [status,  setStatus]  = useState('idle') // idle | loading | sent | verifying | error
  const [errMsg,  setErrMsg]  = useState('')

  const handleSendCode = async (e) => {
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

  const handleVerify = async (e) => {
    e?.preventDefault()
    if (code.length < 6) return
    setStatus('verifying')
    setErrMsg('')
    try {
      await verifyOtp(email.trim(), code.trim())
      onClose()
    } catch (err) {
      setErrMsg('Code incorrect ou expiré')
      setCode('')
      setStatus('sent')
    }
  }

  // Auto-submit when all digits filled
  const handleCodeChange = (val) => {
    setCode(val)
    if (val.length === otpLen) {
      setTimeout(() => handleVerify(), 100)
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

  if (status === 'sent' || status === 'verifying') {
    return (
      <div className="space-y-5 fade-up">
        <div className="text-center space-y-1">
          <div className="text-5xl mb-2">📬</div>
          <p className="font-syne font-bold text-xl text-primary">Vérifie tes emails</p>
          <p className="text-secondary text-sm">
            Code envoyé à <span className="text-primary font-medium">{email}</span>
          </p>
        </div>

        <OtpInput length={otpLen} value={code} onChange={handleCodeChange} />

        {/* Toggle 6/8 chiffres si le code ne marche pas */}
        <p className="text-center text-xs text-secondary">
          Ton code a{' '}
          <button
            type="button"
            className="text-accent font-medium underline underline-offset-2"
            onClick={() => { setOtpLen(otpLen === 8 ? 6 : 8); setCode('') }}
          >
            {otpLen === 8 ? '6 chiffres' : '8 chiffres'}
          </button>
          {' '}?
        </p>

        {errMsg && (
          <p className="text-xs text-center font-medium" style={{ color: '#FF3B30' }}>{errMsg}</p>
        )}

        <button
          onClick={handleVerify}
          disabled={code.length < 6 || status === 'verifying'}
          className="w-full bg-accent text-white font-medium py-3.5 rounded-card text-sm transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {status === 'verifying' ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Vérification…
            </>
          ) : (
            '✓ Confirmer'
          )}
        </button>

        <button
          type="button"
          onClick={() => { setStatus('idle'); setCode(''); setErrMsg('') }}
          className="w-full text-secondary text-sm py-2 transition-colors hover:text-primary"
        >
          ← Changer d'email
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSendCode} className="space-y-4">
      <div className="text-center space-y-1">
        <p className="font-syne font-bold text-xl text-primary">Synchronise tes appareils</p>
        <p className="text-secondary text-sm">Entre ton email pour recevoir un code</p>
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
          '✉️ Envoyer le code'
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
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center flex-shrink-0">
          <span className="text-white font-syne font-bold text-2xl">{initial}</span>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-secondary">Connecté en tant que</p>
          <p className="font-medium text-primary text-sm truncate">{user?.email}</p>
          <div className="flex items-center gap-1 mt-1">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#34C759' }} />
            <span className="text-xs text-secondary">Synchronisé</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-black/5" />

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
      <div
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div
        className={`fixed left-0 right-0 bottom-0 z-50 bg-card rounded-t-3xl p-6 pt-4 shadow-2xl transition-transform duration-300 ease-out max-w-lg mx-auto ${open ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="w-10 h-1 rounded-full bg-black/10 mx-auto mb-5" />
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
