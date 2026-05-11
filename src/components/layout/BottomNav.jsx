import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/feed',    label: 'Feed',       icon: '📡' },
  { to: '/sources', label: 'Sources',    icon: '🔍' },
  { to: '/saved',   label: 'Sauvegardés', icon: '🔖' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-black/5 z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-4"
           style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {tabs.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-accent'
                  : 'text-secondary hover:text-primary'
              }`
            }
          >
            <span className="text-xl">{icon}</span>
            <span className="text-[10px] font-medium tracking-wide">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
