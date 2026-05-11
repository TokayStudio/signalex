import { useState } from 'react'

export default function SourceDetectForm({ onDetect, loading }) {
  const [url, setUrl] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = url.trim()
    if (!trimmed) return
    onDetect(trimmed)
  }

  const handlePaste = (e) => {
    // Auto-submit à la colle si le champ était vide
    const pasted = e.clipboardData.getData('text').trim()
    if (!url.trim() && pasted) {
      e.preventDefault()
      setUrl(pasted)
      setTimeout(() => onDetect(pasted), 50)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="relative">
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onPaste={handlePaste}
          placeholder="Colle une URL (site, flux RSS, chaîne YouTube...)"
          className="w-full bg-card rounded-card px-4 py-3.5 pr-12 text-sm text-primary placeholder-secondary shadow-card border-none outline-none focus:ring-2 focus:ring-accent/30 transition-all"
          disabled={loading}
          autoComplete="off"
          autoCapitalize="none"
        />
        {url && !loading && (
          <button
            type="button"
            onClick={() => setUrl('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary hover:text-primary transition-colors text-lg leading-none"
          >
            ×
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={!url.trim() || loading}
        className="w-full bg-accent text-white font-medium py-3.5 rounded-card text-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Détection en cours…
          </>
        ) : (
          '🔍 Détecter la source'
        )}
      </button>
    </form>
  )
}
