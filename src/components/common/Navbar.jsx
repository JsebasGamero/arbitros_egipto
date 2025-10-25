import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Users, Calendar, BarChart3 } from 'lucide-react'
import logoLE from '../../assets/logo_LE.png' // Importar el logo

const Navbar = () => {
  const location = useLocation()
  
  const isActive = (path) => location.pathname === path
  
  const navItems = [
    { path: '/arbitros', label: 'Gestión de Árbitros', icon: Users },
    { path: '/partidos', label: 'Asignación de Partidos', icon: Calendar },
    { path: '/estadisticas', label: 'Estadísticas', icon: BarChart3 }
  ]
  
  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            {/* Reemplazar el div circular con la imagen */}
            <img 
              src={logoLE} 
              alt="Liga Egipcia Logo" 
              className="rounded-full"
              style={{ width: '80px', height: '80px' }} 
            />
            <h1 className="text-xl font-bold text-gray-800">Federación Egipcia - Gestión de Árbitros</h1>
          </div>
          
          <div className="flex space-x-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  isActive(path)
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
