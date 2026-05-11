import { useState } from 'react'

function Favicon({ src, emoji }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) return <span className="text-base">{emoji || '📰'}</span>
  return (
    <img
      src={src}
      alt=""
      className="w-8 h-8 rounded-lg object-cover"
      onError={() => setBroken(true)}
    />
  )
}

export default function SourceCard({ source, onRemove }) {
  return (
    <div className="bg-card rounded-card shadow-card px-4 py-3 flex items-center gap-3">
      {/* Indicateur couleur */}
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: source.color }}
      />

      {/* Favicon */}
      <Favicon src={source.favicon} emoji={source.emoji} />

      {/* Infos */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-primary truncate">{source.title}</p>
        <p className="text-[11px] text-secondary">
          {source.type === 'youtube' ? '🎬 YouTube' : '📰 RSS'}
        </p>
      </div>

      {/* Supprimer */}
      <button
        onClick={() => onRemove(source.id)}
        className="text-secondary hover:text-red-500 transition-colors text-xl leading-none px-1 flex-shrink-0"
        aria-label="Supprimer la source"
      >
        ×
      </button>
    </div>
  )
}
