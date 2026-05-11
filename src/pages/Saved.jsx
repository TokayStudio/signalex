import { useSavedItems } from '../hooks/useSavedItems'

function relativeTime(iso) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  if (h < 24) return `il y a ${Math.max(1, h)}h`
  const d = Math.floor(h / 24)
  if (d < 30) return `il y a ${d}j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

function SavedCard({ item, onUnsave }) {
  return (
    <article className="bg-card rounded-card shadow-card overflow-hidden fade-up">
      {item.thumbnail && (
        <a href={item.url} target="_blank" rel="noopener noreferrer">
          <img src={item.thumbnail} alt="" className="w-full h-40 object-cover bg-bg" loading="lazy" />
        </a>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Source + date */}
            <div className="flex items-center gap-1.5 mb-2">
              {item.source?.color && (
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.source.color }} />
              )}
              <span className="text-[11px] text-secondary">
                {item.source?.emoji} {item.source?.title ?? 'Source inconnue'}
              </span>
              <span className="text-[11px] text-secondary">· {relativeTime(item.savedAt)}</span>
            </div>

            {/* Titre */}
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              <h2 className="font-syne font-bold text-[15px] text-primary leading-snug line-clamp-3 hover:text-accent transition-colors">
                {item.title}
              </h2>
            </a>
          </div>

          {/* Supprimer */}
          <button
            onClick={() => onUnsave(item.url)}
            className="flex-shrink-0 text-secondary hover:text-red-400 transition-colors text-xl leading-none mt-0.5"
            aria-label="Retirer des sauvegardés"
          >
            ×
          </button>
        </div>

        {item.description && !item.thumbnail && (
          <p className="text-sm text-secondary line-clamp-2 mt-2 leading-relaxed">{item.description}</p>
        )}

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-accent mt-3 block"
        >
          Lire →
        </a>
      </div>
    </article>
  )
}

export default function Saved() {
  const { saved, unsaveItem, loading } = useSavedItems()

  return (
    <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-baseline justify-between mb-5">
        <h1 className="font-syne font-bold text-2xl text-primary">Sauvegardés</h1>
        {saved.length > 0 && (
          <span className="text-sm text-secondary">{saved.length} article{saved.length > 1 ? 's' : ''}</span>
        )}
      </div>

      {/* Chargement */}
      {loading && (
        <div className="flex justify-center py-16">
          <span className="w-6 h-6 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
        </div>
      )}

      {/* État vide */}
      {!loading && saved.length === 0 && (
        <div className="text-center py-16 space-y-3">
          <span className="text-5xl">🏷️</span>
          <p className="font-medium text-primary text-sm">Rien de sauvegardé</p>
          <p className="text-secondary text-xs leading-relaxed">
            Appuie sur 🏷️ dans le feed pour sauvegarder un article.
          </p>
        </div>
      )}

      {/* Liste */}
      <div className="space-y-4">
        {saved.map((item, i) => (
          <SavedCard
            key={item.id}
            item={item}
            onUnsave={unsaveItem}
          />
        ))}
      </div>
    </div>
  )
}
