import { useState } from 'react'

function Favicon({ src, emoji, size = 10 }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) {
    return <span className={`text-${size === 10 ? '2xl' : 'xl'}`}>{emoji || '📰'}</span>
  }
  return (
    <img
      src={src}
      alt=""
      className={`w-${size} h-${size} rounded-lg object-cover`}
      onError={() => setBroken(true)}
    />
  )
}

function relativeTime(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  if (h < 1) return 'il y a moins d\'1h'
  if (h < 24) return `il y a ${h}h`
  return `il y a ${Math.floor(h / 24)}j`
}

export default function SourcePreview({ source, onAdd, onCancel }) {
  return (
    <div className="bg-card rounded-card shadow-card-md p-4 space-y-4 fade-up">
      {/* En-tête */}
      <div className="flex items-start gap-3">
        <Favicon src={source.favicon} emoji={source.emoji} size={10} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-syne font-bold text-base text-primary truncate">
              {source.title}
            </h3>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full text-white flex-shrink-0"
              style={{ backgroundColor: source.type === 'youtube' ? '#FF3B30' : '#007AFF' }}
            >
              {source.type === 'youtube' ? 'YouTube' : 'RSS'}
            </span>
          </div>
          {source.description && (
            <p className="text-xs text-secondary mt-0.5 line-clamp-2">{source.description}</p>
          )}
        </div>
      </div>

      {/* Aperçu des derniers contenus */}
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
                    className="w-12 h-9 rounded-lg object-cover flex-shrink-0 bg-bg"
                  />
                ) : (
                  <div className="w-12 h-9 rounded-lg bg-bg flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-primary font-medium line-clamp-2 leading-snug">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-secondary mt-0.5">
                    {relativeTime(item.pubDate)}
                  </p>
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
          className="flex-1 py-3 rounded-xl text-sm font-medium text-secondary bg-bg transition-all active:scale-95"
        >
          Annuler
        </button>
        <button
          onClick={() => onAdd(source)}
          className="flex-2 flex-grow py-3 rounded-xl text-sm font-medium text-white transition-all active:scale-95"
          style={{ backgroundColor: source.type === 'youtube' ? '#FF3B30' : '#007AFF' }}
        >
          ＋ Ajouter cette source
        </button>
      </div>
    </div>
  )
}
