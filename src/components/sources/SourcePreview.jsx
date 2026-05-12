import { useState } from 'react'
import { detectCategory, ALL_CATEGORIES } from '../../lib/categoryUtils'

function Favicon({ src, emoji }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) return <span className="text-2xl">{emoji || '📰'}</span>
  return (
    <img
      src={src}
      alt=""
      className="w-10 h-10 rounded-xl object-cover"
      onError={() => setBroken(true)}
    />
  )
}

function relativeTime(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  if (h < 1)  return 'il y a moins d\'1h'
  if (h < 24) return `il y a ${h}h`
  return `il y a ${Math.floor(h / 24)}j`
}

export default function SourcePreview({ source, onAdd, onCancel }) {
  const [category, setCategory] = useState(source.category || detectCategory(source))

  return (
    <div className="bg-card rounded-card shadow-card p-4 space-y-4 fade-up border border-white/[0.04]">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Favicon src={source.favicon} emoji={source.emoji} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-syne font-bold text-base text-primary truncate">
              {source.title}
            </h3>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full text-white flex-shrink-0"
              style={{ backgroundColor: source.type === 'youtube' ? '#FF3B30' : '#3EB9A8' }}
            >
              {source.type === 'youtube' ? 'YouTube' : 'RSS'}
            </span>
          </div>
          {source.description && (
            <p className="text-xs text-secondary mt-0.5 line-clamp-2">{source.description}</p>
          )}
        </div>
      </div>

      {/* Category picker */}
      <div>
        <p className="text-[11px] font-medium text-secondary uppercase tracking-wider mb-2">
          Catégorie
        </p>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className="px-3 py-1 rounded-full text-xs font-medium transition-all"
              style={
                category === cat
                  ? { backgroundColor: '#3EB9A8', color: '#fff' }
                  : { backgroundColor: '#2C4A40', color: 'rgba(255,255,255,0.55)' }
              }
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sample items */}
      {source.sampleItems?.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium text-secondary uppercase tracking-wider">
            Derniers contenus
          </p>
          <ul className="space-y-2">
            {source.sampleItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                {item.thumbnail ? (
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="w-12 h-9 rounded-lg object-cover flex-shrink-0 bg-muted"
                  />
                ) : (
                  <div className="w-12 h-9 rounded-lg bg-muted flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-primary font-medium line-clamp-2 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-secondary mt-0.5">{relativeTime(item.pubDate)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={onCancel}
          className="flex-1 py-3 rounded-xl text-sm font-medium text-secondary bg-muted transition-all active:scale-95"
        >
          Annuler
        </button>
        <button
          onClick={() => onAdd({ ...source, category })}
          className="flex-[2] py-3 rounded-xl text-sm font-medium text-white bg-accent transition-all active:scale-95"
        >
          ＋ Ajouter
        </button>
      </div>
    </div>
  )
}
