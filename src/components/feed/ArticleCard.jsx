import { useState } from 'react'
import ArticleReader from './ArticleReader'

function relativeTime(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  if (h < 1)  return 'il y a moins d\'1h'
  if (h < 24) return `il y a ${h}h`
  const d = Math.floor(h / 24)
  if (d < 30) return `il y a ${d}j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

export default function ArticleCard({ article, isSaved, onSave, onUnsave, onRead, style }) {
  const { title, link, pubDate, description, thumbnail, source } = article
  const [readerOpen, setReaderOpen] = useState(false)

  const openReader = () => {
    onRead?.(link)
    setReaderOpen(true)
  }

  return (
    <>
      <article
        className="bg-card rounded-card shadow-card overflow-hidden fade-up border border-white/[0.04]"
        style={style}
      >
        {/* Thumbnail */}
        {thumbnail && (
          <button onClick={openReader} className="block w-full text-left">
            <img
              src={thumbnail}
              alt=""
              className="w-full h-44 object-cover bg-bg"
              loading="lazy"
            />
          </button>
        )}

        <div className="p-4">
          {/* Source + date */}
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: source?.color || '#3EB9A8' }}
              />
              <span className="text-[11px] font-medium text-secondary tracking-wide">
                {source?.emoji} {source?.title}
              </span>
            </div>
            <span className="text-[11px] text-secondary">{relativeTime(pubDate)}</span>
          </div>

          {/* Titre */}
          <button onClick={openReader} className="text-left w-full">
            <h2 className="font-syne font-bold text-[15px] text-primary leading-snug line-clamp-3 mb-2 hover:text-accent transition-colors">
              {title}
            </h2>
          </button>

          {/* Description (sans thumbnail) */}
          {description && !thumbnail && (
            <p className="text-sm text-secondary line-clamp-2 mb-3 leading-relaxed">
              {description}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-2">
            <button
              onClick={openReader}
              className="text-xs font-medium text-accent hover:text-accent/80 transition-colors"
            >
              Lire →
            </button>

            <button
              onClick={() => isSaved ? onUnsave(link) : onSave(article)}
              className="text-lg transition-all active:scale-110 px-1"
              aria-label={isSaved ? 'Retirer des sauvegardés' : 'Sauvegarder'}
            >
              {isSaved ? '🔖' : '🏷️'}
            </button>
          </div>
        </div>
      </article>

      {readerOpen && (
        <ArticleReader article={article} onClose={() => setReaderOpen(false)} />
      )}
    </>
  )
}
