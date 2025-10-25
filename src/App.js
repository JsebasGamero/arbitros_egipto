import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/auth/PrivateRoute'
import Layout from './components/common/Layout'
import LoginPage from './pages/LoginPage'
import ArbitrosPage from './pages/ArbitrosPage'
import PartidosPage from './pages/PartidosPage'
import EstadisticasPage from './pages/EstadisticasPage'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Ruta pública de login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas */}
          <Route path="/" element={<Navigate to="/arbitros" replace />} />
          <Route
            path="/arbitros"
            element={
              <PrivateRoute>
                <Layout>
                  <ArbitrosPage />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/partidos"
            element={
              <PrivateRoute>
                <Layout>
                  <PartidosPage />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/estadisticas"
            element={
              <PrivateRoute>
                <Layout>
                  <EstadisticasPage />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
