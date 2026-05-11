import { useState } from 'react'
import { detectSource } from '../lib/api'
import { useSources } from '../hooks/useSources'
import SourceDetectForm from '../components/sources/SourceDetectForm'
import SourcePreview from '../components/sources/SourcePreview'
import SourceCard from '../components/sources/SourceCard'

// status: 'idle' | 'loading' | 'preview' | 'error' | 'added'

export default function Sources() {
  const { sources, addSource, removeSource } = useSources()
  const [status, setStatus] = useState('idle')
  const [preview, setPreview] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const handleDetect = async (url) => {
    setStatus('loading')
    setPreview(null)
    setErrorMsg('')
    try {
      const result = await detectSource(url)
      setPreview(result)
      setStatus('preview')
    } catch (err) {
      setErrorMsg(err.message)
      setStatus('error')
    }
  }

  const handleAdd = (source) => {
    addSource(source)
    setPreview(null)
    setStatus('added')
    setTimeout(() => setStatus('idle'), 2000)
  }

  const handleCancel = () => {
    setPreview(null)
    setStatus('idle')
    setErrorMsg('')
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-6 max-w-lg mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-syne font-bold text-2xl text-primary">Sources</h1>
        <p className="text-secondary text-sm mt-0.5">
          Colle n'importe quelle URL — on détecte le reste.
        </p>
      </div>

      {/* Formulaire de détection */}
      <SourceDetectForm
        onDetect={handleDetect}
        loading={status === 'loading'}
      />

      {/* Feedback ajout réussi */}
      {status === 'added' && (
        <div className="rounded-card px-4 py-3 text-sm font-medium fade-up" style={{ background: '#34C75920', color: '#34C759' }}>
          ✓ Source ajoutée !
        </div>
      )}

      {/* Erreur */}
      {status === 'error' && (
        <div className="rounded-card px-4 py-3 fade-up space-y-1" style={{ background: '#FF3B3015' }}>
          <p className="text-sm font-medium" style={{ color: '#FF3B30' }}>Détection impossible</p>
          <p className="text-xs text-secondary">{errorMsg}</p>
          <button
            onClick={handleCancel}
            className="text-xs text-accent mt-1 block"
          >
            Réessayer
          </button>
        </div>
      )}

      {/* Preview de la source détectée */}
      {status === 'preview' && preview && (
        <SourcePreview
          source={preview}
          onAdd={handleAdd}
          onCancel={handleCancel}
        />
      )}

      {/* Liste des sources existantes */}
      {sources.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-syne font-bold text-base text-primary">
            Mes sources ({sources.length})
          </h2>
          <div className="space-y-2">
            {sources.map(source => (
              <SourceCard
                key={source.id}
                source={source}
                onRemove={removeSource}
              />
            ))}
          </div>
        </section>
      )}

      {/* État vide */}
      {sources.length === 0 && status === 'idle' && (
        <div className="text-center py-12 text-secondary">
          <p className="text-4xl mb-3">📡</p>
          <p className="text-sm font-medium text-primary">Aucune source pour l'instant</p>
          <p className="text-xs mt-1">Colle une URL ci-dessus pour commencer</p>
        </div>
      )}
    </div>
  )
}
