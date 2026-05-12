import { useEffect, useState } from 'react'

function getYouTubeId(url) {
  const m = url?.match(/[?&]v=([^&]+)/) || url?.match(/youtu\.be\/([^?]+)/) || url?.match(/shorts\/([^?]+)/)
  return m?.[1] ?? null
}

export default function ArticleReader({ article, onClose }) {
  const [iframeError, setIframeError] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const youtubeId = getYouTubeId(article.link)

  return (
    <div className="fixed inset-0 z-[60] bg-bg flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-white/5 flex-shrink-0 glass">
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-muted text-primary text-lg transition-all active:scale-90"
        >
          ←
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-accent truncate">
            {article.source?.emoji} {article.source?.title}
          </p>
          <p className="text-sm font-medium text-primary truncate leading-tight">
            {article.title}
          </p>
        </div>
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 text-xs text-accent px-3 py-1.5 rounded-full bg-accent/10 hover:bg-accent/20 transition-colors"
        >
          ↗ Ouvrir
        </a>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {youtubeId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={article.title}
          />
        ) : iframeError ? (
          <div className="flex flex-col items-center justify-center h-full gap-6 px-8 text-center">
            <span className="text-6xl">🔒</span>
            <div>
              <p className="font-syne font-bold text-lg text-primary mb-2">
                Ce site bloque la lecture intégrée
              </p>
              <p className="text-secondary text-sm leading-relaxed">
                {article.description || 'Ouvre l\'article dans ton navigateur pour le lire.'}
              </p>
            </div>
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-accent text-white px-6 py-3 rounded-full text-sm font-medium transition-all active:scale-95"
            >
              Lire sur le site →
            </a>
          </div>
        ) : (
          <iframe
            src={article.link}
            className="w-full h-full border-none"
            title={article.title}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            onError={() => setIframeError(true)}
          />
        )}
      </div>
    </div>
  )
}
