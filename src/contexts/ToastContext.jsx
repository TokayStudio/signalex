import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'info') => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev.slice(-2), { id, message, type }]) // max 3

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3500)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

// ── Rendu des toasts ────────────────────────────────────────────

const ICONS = { info: '☁️', success: '✅', warning: '⚠️' }

function ToastContainer({ toasts }) {
  if (!toasts.length) return null

  return (
    <div className="fixed bottom-24 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full shadow-card-md text-sm font-medium text-white fade-up"
          style={{ backgroundColor: '#1C1C1E', maxWidth: '280px' }}
        >
          <span>{ICONS[toast.type] ?? '☁️'}</span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  )
}
