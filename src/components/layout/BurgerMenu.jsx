import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useSources }       from '../../hooks/useSources'
import { groupByCategory }  from '../../lib/categoryUtils'

const CATEGORY_ICONS = {
  Investigation: '🔍',
  Politique:     '🏛️',
  International: '🌍',
  Économie:      '📈',
  Tech:          '💻',
  Science:       '🔬',
  Culture:       '🎨',
  Société:       '🧑‍🤝‍🧑',
  Actualités:    '📰',
}

export default function BurgerMenu({ open, onClose }) {
  const { sources } = useSources()
  const navigate    = useNavigate()
  const groups      = groupByCategory(sources)

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  const handleSource = (sourceId) => {
    navigate(`/feed?source=${sourceId}`)
    onClose()
  }

  const handleAll = () => {
    navigate('/feed')
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <aside className="fixed top-0 left-0 bottom-0 z-50 w-72 bg-surface flex flex-col slide-left shadow-card-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-12 pb-5 border-b border-white/5">
          <span className="font-syne font-extrabold text-2xl text-primary tracking-tight">
            🌿 Jungle
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-muted text-secondary hover:text-primary transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Nav scroll area */}
        <nav className="flex-1 overflow-y-auto no-scrollbar py-4">
          {/* All sources shortcut */}
          <button
            onClick={handleAll}
            className="w-full text-left px-5 py-3 flex items-center gap-3 hover:bg-muted/50 transition-colors rounded-xl mx-0 text-secondary hover:text-primary text-sm font-medium"
          >
            <span className="text-lg">📡</span>
            Tout le feed
          </button>

          {/* Categories */}
          {Object.entries(groups).map(([category, srcs]) => (
            <div key={category} className="mt-4">
              <div className="px-5 pb-1 flex items-center gap-2">
                <span className="text-xs font-medium text-accent uppercase tracking-widest">
                  {CATEGORY_ICONS[category] || '📂'} {category}
                </span>
                <span className="text-xs text-secondary">({srcs.length})</span>
              </div>

              {srcs.map(source => (
                <button
                  key={source.id}
                  onClick={() => handleSource(source.id)}
                  className="w-full text-left px-5 py-2.5 flex items-center gap-3 hover:bg-muted/50 transition-colors"
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: source.color || '#3EB9A8' }}
                  />
                  <span className="text-sm text-primary truncate">{source.emoji} {source.title}</span>
                </button>
              ))}
            </div>
          ))}

          {sources.length === 0 && (
            <div className="px-5 py-8 text-center text-secondary text-sm">
              <p className="text-3xl mb-2">🌱</p>
              <p>Aucune source pour l'instant</p>
            </div>
          )}
        </nav>

        {/* Footer links */}
        <div className="border-t border-white/5 py-4 px-4 space-y-1">
          <Link
            to="/sources"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 transition-colors text-sm text-secondary hover:text-primary"
          >
            <span>＋</span> Ajouter une source
          </Link>
          <Link
            to="/profile"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 transition-colors text-sm text-secondary hover:text-primary"
          >
            <span>👤</span> Mon profil
          </Link>
        </div>
      </aside>
    </>
  )
}
