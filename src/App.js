import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/common/Layout'
import ArbitrosPage from './pages/ArbitrosPage'
import PartidosPage from './pages/PartidosPage'
import EstadisticasPage from './pages/EstadisticasPage'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/arbitros" replace />} />
          <Route path="/arbitros" element={<ArbitrosPage />} />
          <Route path="/partidos" element={<PartidosPage />} />
          <Route path="/estadisticas" element={<EstadisticasPage />} />
          <Route path="*" element={
            <div className="text-center py-12 text-red-500">
              Página no encontrada
            </div>
          } />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
