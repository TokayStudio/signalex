const BASE = import.meta.env.DEV
  ? (import.meta.env.VITE_WORKER_URL || 'http://localhost:8787')
  : ''

export async function detectSource(url) {
  const res = await fetch(`${BASE}/detect?url=${encodeURIComponent(url)}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data
}

export async function fetchFeed(feedUrl) {
  const res = await fetch(`${BASE}/rss?url=${encodeURIComponent(feedUrl)}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data
}
