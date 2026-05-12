import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSources }     from '../hooks/useSources'
import { useFeed }        from '../hooks/useFeed'
import { useSavedItems }  from '../hooks/useSavedItems'
import { useReadHistory } from '../hooks/useReadHistory'
import ArticleCard  from '../components/feed/ArticleCard'
import FeedFilters  from '../components/feed/FeedFilters'
import SkeletonCard from '../components/feed/SkeletonCard'

export default function Feed() {
  const { sources }              = useSources()
  const { articles, loading, error, lastFetch, refresh } = useFeed()
  const { isSaved, saveItem, unsaveItem } = useSavedItems()
  const { isRead, markRead }     = useReadHistory()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSource = searchParams.get('source')
  const [filter, setFilter] = useState(urlSource || 'all')

  // Sync filter with URL params (from burger menu)
  useEffect(() => {
    if (urlSource) setFilter(urlSource)
  }, [urlSource])

  const handleFilter = (val) => {
    setFilter(val)
    if (val === 'all') setSearchParams({})
    else setSearchParams({ source: val })
  }

  useEffect(() => {
    refresh(sources)
  }, [sources.map(s => s.id).join(',')])

  const displayed = useMemo(() => {
    if (filter === 'all') return articles
    return articles.filter(a => a.source?.id === filter)
  }, [articles, filter])

  if (!sources.length && !loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-8 text-center gap-5">
        <span className="text-6xl">🌱</span>
        <div>
          <h2 className="font-syne font-bold text-xl text-primary mb-1">Aucune source</h2>
          <p className="text-secondary text-sm leading-relaxed">
            Utilise le menu burger pour explorer, ou ajoute des sources RSS et YouTube.
          </p>
        </div>
        <Link
          to="/sources"
          className="bg-accent text-white px-6 py-3 rounded-full text-sm font-medium transition-all active:scale-95"
        >
          Ajouter une source
        </Link>
      </div>
    )
  }

  return (
    <div className="pb-4">
      {/* Source filter chips */}
      {sources.length > 0 && (
        <div className="sticky top-14 z-30 bg-bg/90 backdrop-blur-md border-b border-white/5">
          <FeedFilters sources={sources} active={filter} onChange={handleFilter} />
        </div>
      )}

      {/* Refresh bar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-1">
        <p className="text-xs text-secondary">
          {lastFetch
            ? `Mis à jour à ${new Date(lastFetch).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
            : 'Chargement…'}
        </p>
        <button
          onClick={() => refresh(sources)}
          disabled={loading}
          className="text-xs text-accent font-medium disabled:opacity-40 flex items-center gap-1"
        >
          {loading
            ? <span className="w-3 h-3 border border-accent/40 border-t-accent rounded-full animate-spin" />
            : '↻'
          }
          Actualiser
        </button>
      </div>

      {error && (
        <div className="mx-4 mt-2 px-4 py-3 rounded-card text-xs text-secondary border border-red-500/20" style={{ background: 'rgba(255,59,48,0.08)' }}>
          ⚠️ {error}
        </div>
      )}

      {loading && !articles.length && (
        <div className="px-4 mt-3 space-y-4">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && !displayed.length && articles.length > 0 && (
        <div className="text-center py-16 text-secondary">
          <p className="text-sm">Aucun article pour ce filtre</p>
        </div>
      )}

      <div className="px-4 mt-3 space-y-4">
        {displayed.map((article, i) => (
          <ArticleCard
            key={`${article.link}-${i}`}
            article={article}
            isSaved={isSaved(article.link)}
            onSave={saveItem}
            onUnsave={unsaveItem}
            onRead={markRead}
            style={{ animationDelay: `${Math.min(i * 60, 300)}ms` }}
          />
        ))}
      </div>
    </div>
  )
}
