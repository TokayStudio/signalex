import { useState } from 'react'
import { Link }     from 'react-router-dom'
import { useAuth }  from '../../contexts/AuthContext'
import AuthModal    from '../auth/AuthModal'

export default function Header({ onBurger }) {
  const { user, loading } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 glass border-b border-white/5">
        <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
          {/* Burger button */}
          <button
            onClick={onBurger}
            className="w-9 h-9 flex flex-col items-center justify-center gap-[5px] rounded-xl hover:bg-muted/60 transition-colors"
            aria-label="Menu"
          >
            <span className="w-5 h-[2px] bg-primary rounded-full" />
            <span className="w-4 h-[2px] bg-primary/60 rounded-full self-start ml-2" />
            <span className="w-5 h-[2px] bg-primary rounded-full" />
          </button>

          {/* Logo */}
          <span className="font-syne font-extrabold text-xl text-primary tracking-tight">
            🌿 Jungle
          </span>

          {/* Right: profile */}
          {!loading && (
            user ? (
              <Link
                to="/profile"
                className="w-9 h-9 rounded-full bg-accent2 flex items-center justify-center relative transition-all active:scale-95"
              >
                <span className="text-white font-syne font-bold text-sm">
                  {user.email?.[0]?.toUpperCase() ?? '?'}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-bg bg-nature" />
              </Link>
            ) : (
              <button
                onClick={() => setModalOpen(true)}
                className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-full transition-all active:scale-95"
              >
                <span className="text-xs font-medium text-secondary">Connexion</span>
              </button>
            )
          )}

          {loading && <div className="w-9 h-9" />}
        </div>
      </header>

      <AuthModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
