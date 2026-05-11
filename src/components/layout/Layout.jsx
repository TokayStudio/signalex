import { Outlet } from 'react-router-dom'
import Header         from './Header'
import BottomNav      from './BottomNav'
import MigrationModal from '../auth/MigrationModal'

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen bg-bg">
      <Header />
      <main className="flex-1 pb-24">
        <Outlet />
      </main>
      <BottomNav />
      <MigrationModal />
    </div>
  )
}
