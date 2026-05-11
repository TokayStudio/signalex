import { useState } from 'react'
import { useAuth }       from '../../contexts/AuthContext'
import AuthModal         from '../auth/AuthModal'
import SyncIndicator     from './SyncIndicator'

export default function Header() {
  const { user, loading } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)

  const initial = user?.email?.[0]?.toUpperCase() ?? null

  return (
    <>
      <header className="sticky top-0 z-40 glass border-b border-black/5">
        <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
          {/* Logo */}
          <span className="font-syne font-extrabold text-xl text-primary tracking-tight">
            Signal
          </span>

          {/* Centre : indicateur de sync */}
          <SyncIndicator />

          {/* Droite : bouton compte */}
          {!loading && (
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 transition-all active:scale-95"
            >
              {user ? (
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center relative">
                  <span className="text-white font-syne font-bold text-sm">{initial}</span>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card"
                    style={{ backgroundColor: '#34C759' }}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-1.5 bg-bg px-3 py-1.5 rounded-full">
                  <span className="text-sm">👤</span>
                  <span className="text-xs font-medium text-secondary">Connexion</span>
                </div>
              )}
            </button>
          )}
        </div>
      </header>

      <AuthModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
