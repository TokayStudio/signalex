import { useState } from 'react'
import { detectCategory } from '../../lib/categoryUtils'

function Favicon({ src, emoji }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) return <span className="text-xl">{emoji || '📰'}</span>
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
  const category = source.category || detectCategory(source)

  return (
    <div className="bg-card rounded-card shadow-card px-4 py-3 flex items-center gap-3 border border-white/[0.04]">
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: source.color || '#3EB9A8' }}
      />

      <Favicon src={source.favicon} emoji={source.emoji} />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-primary truncate">{source.title}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[10px] text-secondary">
            {source.type === 'youtube' ? '🎬 YouTube' : '📰 RSS'}
          </span>
          <span className="text-[10px] text-accent2">· {category}</span>
        </div>
      </div>

      <button
        onClick={() => onRemove(source.id)}
        className="text-secondary hover:text-red-400 transition-colors text-xl leading-none px-1 flex-shrink-0"
        aria-label="Supprimer la source"
      >
        ×
      </button>
    </div>
  )
}
