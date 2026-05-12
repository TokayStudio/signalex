import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }  from './contexts/AuthContext'
import { SyncProvider }  from './contexts/SyncContext'
import { ToastProvider } from './contexts/ToastContext'
import Layout      from './components/layout/Layout'
import Feed        from './pages/Feed'
import Sources     from './pages/Sources'
import Saved       from './pages/Saved'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  return (
    <AuthProvider>
      <SyncProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/feed" replace />} />
                <Route path="/feed"    element={<Feed />} />
                <Route path="/sources" element={<Sources />} />
                <Route path="/saved"   element={<Saved />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </SyncProvider>
    </AuthProvider>
  )
}
