import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

const MIGRATED_KEY = 'signal:migrated'

function readLocal() {
  try {
    return {
      sources: JSON.parse(localStorage.getItem('signal:sources') || '[]'),
      saved:   JSON.parse(localStorage.getItem('signal:saved')   || '[]'),
    }
  } catch {
    return { sources: [], saved: [] }
  }
}

export default function MigrationModal() {
  const { user } = useAuth()
  const [show,      setShow]      = useState(false)
  const [localData, setLocalData] = useState({ sources: [], saved: [] })
  const [status,    setStatus]    = useState('idle')   // idle | migrating | done | error
  const [step,      setStep]      = useState('')
  const [errMsg,    setErrMsg]    = useState('')

  // Déclenche quand l'utilisateur vient de se connecter
  useEffect(() => {
    if (!user || !supabase) return
    if (localStorage.getItem(MIGRATED_KEY)) return

    const local = readLocal()
    if (local.sources.length > 0 || local.saved.length > 0) {
      setLocalData(local)
      setShow(true)
    } else {
      // Rien à migrer, on marque quand même
      localStorage.setItem(MIGRATED_KEY, 'true')
    }
  }, [user?.id])

  const dismiss = () => {
    localStorage.setItem(MIGRATED_KEY, 'true')
    setShow(false)
  }

  const migrate = async () => {
    setStatus('migrating')
    setErrMsg('')

    try {
      // ── Sources ──────────────────────────────────────────────
      if (localData.sources.length > 0) {
        setStep(`Import des sources (${localData.sources.length})…`)
        const rows = localData.sources.map(s => ({
          user_id:  user.id,
          name:     s.title,
          type:     s.type     || 'rss',
          feed_url: s.feedUrl,
          metadata: {
            favicon:     s.favicon     ?? null,
            description: s.description ?? '',
            emoji:       s.emoji       ?? '📰',
          },
          color: s.color ?? null,
          emoji: s.emoji ?? '📰',
        }))
        const { error } = await supabase
          .from('sources')
          .upsert(rows, { onConflict: 'user_id,feed_url' })
        if (error) throw new Error(`Sources : ${error.message}`)
      }

      // ── Articles sauvegardés ──────────────────────────────────
      if (localData.saved.length > 0) {
        setStep(`Import des articles (${localData.saved.length})…`)
        const rows = localData.saved.map(item => ({
          user_id:      user.id,
          title:        item.title,
          url:          item.url || item.link,
          description:  item.description  ?? null,
          thumbnail:    item.thumbnail    ?? null,
          published_at: item.pubDate      ?? null,
        })).filter(r => r.url) // url est obligatoire
        if (rows.length) {
          const { error } = await supabase
            .from('saved_items')
            .upsert(rows, { onConflict: 'user_id,url' })
          if (error) throw new Error(`Articles : ${error.message}`)
        }
      }

      localStorage.setItem(MIGRATED_KEY, 'true')
      setStatus('done')
      setStep('')
    } catch (err) {
      setErrMsg(err.message)
      setStatus('error')
    }
  }

  const reloadAfterMigration = () => window.location.reload()

  if (!show) return null

  const total = localData.sources.length + localData.saved.length

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />

      {/* Modal centré */}
      <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 bg-card rounded-2xl p-6 shadow-2xl max-w-sm mx-auto">

        {/* ── Idle : proposition ────────────────────────────── */}
        {status === 'idle' && (
          <div className="space-y-5 fade-up">
            <div className="text-center space-y-2">
              <span className="text-4xl">☁️</span>
              <h2 className="font-syne font-bold text-lg text-primary">
                Données locales trouvées
              </h2>
              <p className="text-secondary text-sm leading-relaxed">
                Tu as {total} élément{total > 1 ? 's' : ''} stocké{total > 1 ? 's' : ''} sur cet appareil.
                Les importer dans ton compte pour les retrouver partout ?
              </p>
            </div>

            {/* Résumé */}
            <div className="bg-bg rounded-xl p-3 space-y-1.5">
              {localData.sources.length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <span>📡</span>
                  <span className="text-primary font-medium">{localData.sources.length} source{localData.sources.length > 1 ? 's' : ''}</span>
                  <span className="text-secondary text-xs truncate">
                    ({localData.sources.map(s => s.title).slice(0, 2).join(', ')}{localData.sources.length > 2 ? '…' : ''})
                  </span>
                </div>
              )}
              {localData.saved.length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <span>🔖</span>
                  <span className="text-primary font-medium">{localData.saved.length} article{localData.saved.length > 1 ? 's' : ''} sauvegardé{localData.saved.length > 1 ? 's' : ''}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={migrate}
                className="w-full bg-accent text-white font-medium py-3.5 rounded-card text-sm active:scale-95 transition-all"
              >
                ☁️ Importer dans mon compte
              </button>
              <button
                onClick={dismiss}
                className="w-full text-secondary text-sm py-2.5 transition-colors hover:text-primary"
              >
                Garder en local uniquement
              </button>
            </div>
          </div>
        )}

        {/* ── Migration en cours ─────────────────────────────── */}
        {status === 'migrating' && (
          <div className="text-center space-y-4 py-4 fade-up">
            <span className="w-10 h-10 border-2 border-accent/20 border-t-accent rounded-full animate-spin block mx-auto" />
            <p className="font-medium text-primary text-sm">Migration en cours…</p>
            <p className="text-secondary text-xs">{step}</p>
          </div>
        )}

        {/* ── Succès ────────────────────────────────────────── */}
        {status === 'done' && (
          <div className="text-center space-y-4 py-2 fade-up">
            <span className="text-4xl">✅</span>
            <div className="space-y-1">
              <p className="font-syne font-bold text-lg text-primary">Migration réussie !</p>
              <p className="text-secondary text-sm">
                Tes données sont maintenant synchronisées sur tous tes appareils.
              </p>
            </div>
            <button
              onClick={reloadAfterMigration}
              className="w-full bg-accent text-white font-medium py-3.5 rounded-card text-sm active:scale-95 transition-all"
            >
              Continuer →
            </button>
          </div>
        )}

        {/* ── Erreur ────────────────────────────────────────── */}
        {status === 'error' && (
          <div className="text-center space-y-4 py-2 fade-up">
            <span className="text-4xl">⚠️</span>
            <div className="space-y-1">
              <p className="font-syne font-bold text-base text-primary">Erreur de migration</p>
              <p className="text-xs text-secondary">{errMsg}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStatus('idle')}
                className="flex-1 bg-bg text-secondary font-medium py-3 rounded-card text-sm active:scale-95 transition-all"
              >
                Réessayer
              </button>
              <button
                onClick={dismiss}
                className="flex-1 bg-accent text-white font-medium py-3 rounded-card text-sm active:scale-95 transition-all"
              >
                Ignorer
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
