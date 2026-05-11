import { useSync } from '../../contexts/SyncContext'
import { useAuth } from '../../contexts/AuthContext'

const STATES = {
  offline: { label: 'Hors ligne', icon: '⚠️', color: '#FF9500' },
  syncing: { label: 'Sync…',      icon: '🔄', color: '#007AFF' },
  pending: { label: 'En attente', icon: '↑',  color: '#FF9500' },
  synced:  null, // Rien à afficher quand tout est OK
}

export default function SyncIndicator() {
  const { user }   = useAuth()
  const { status } = useSync()

  // N'affiche rien si connecté + synchronisé
  const state = STATES[status]
  if (!state) return null

  // Toujours afficher "Hors ligne" même sans compte
  if (status === 'synced') return null
  if (!user && status !== 'offline') return null

  return (
    <div
      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-[10px] font-medium"
      style={{ backgroundColor: state.color }}
    >
      <span className={status === 'syncing' ? 'animate-spin inline-block' : ''}>
        {state.icon}
      </span>
      <span>{state.label}</span>
    </div>
  )
}
