import { useState } from 'react'
import { Outlet }   from 'react-router-dom'
import { useAuth }  from '../../contexts/AuthContext'
import Header       from './Header'
import BottomNav    from './BottomNav'
import BurgerMenu   from './BurgerMenu'
import MigrationModal from '../auth/MigrationModal'

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-bg gap-4">
      <span className="font-syne font-extrabold text-3xl text-primary tracking-tight">🌿 Jungle</span>
      <span className="w-6 h-6 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
    </div>
  )
}

export default function Layout() {
  const { loading }     = useAuth()
  const [burgerOpen, setBurgerOpen] = useState(false)

  if (loading) return <LoadingScreen />

  return (
    <div className="flex flex-col min-h-screen bg-bg">
      <Header onBurger={() => setBurgerOpen(true)} />
      <BurgerMenu open={burgerOpen} onClose={() => setBurgerOpen(false)} />
      <main className="flex-1 pb-24">
        <Outlet />
      </main>
      <BottomNav />
      <MigrationModal />
    </div>
  )
}
