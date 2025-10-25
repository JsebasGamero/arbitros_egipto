import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Users, Calendar, BarChart3, LogOut } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import logoLE from '../../assets/logo_LE.png'

const Navbar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut, user } = useAuth()

  const isActive = (path) => location.pathname === path

  const navItems = [
    { path: '/arbitros', label: 'Gestión de Árbitros', icon: Users },
    { path: '/partidos', label: 'Asignación de Partidos', icon: Calendar },
    { path: '/estadisticas', label: 'Estadísticas', icon: BarChart3 }
  ]

  const handleLogout = async () => {
    const result = await signOut()
    if (result.success) {
      navigate('/login')
    }
  }

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <img
              src={logoLE}
              alt="Liga Egipcia Logo"
              className="w-11 h-11 rounded-full"
            />
            <h1 className="text-xl font-bold text-gray-800">Liga Egipcia - Gestión de Árbitros</h1>
          </div>

          <div className="flex items-center space-x-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${isActive(path)
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            ))}

            {/* Botón de cerrar sesión */}
            {user && (
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors text-red-600 hover:bg-red-50 ml-2"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Salir</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
