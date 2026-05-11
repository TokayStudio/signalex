import { useState, useCallback } from 'react'
import { fetchFeed } from '../lib/api'

export function useFeed() {
  const [articles,  setArticles]  = useState([])
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)
  const [lastFetch, setLastFetch] = useState(null)

  const refresh = useCallback(async (sources) => {
    if (!sources?.length) {
      setArticles([])
      return
    }
    setLoading(true)
    setError(null)

    const results = await Promise.allSettled(
      sources.map(source =>
        fetchFeed(source.feedUrl).then(data =>
          (data.items || []).map(item => ({ ...item, source }))
        )
      )
    )

    const all = results
      .filter(r => r.status === 'fulfilled')
      .flatMap(r => r.value)
      .sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0))

    const failed = results.filter(r => r.status === 'rejected').length
    if (failed > 0 && all.length === 0) {
      setError(`${failed} source(s) inaccessible(s). Vérifie ta connexion ou le Worker.`)
    }

    setArticles(all)
    setLastFetch(new Date())
    setLoading(false)
  }, [])

  return { articles, loading, error, lastFetch, refresh }
}
