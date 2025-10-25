import React, { useState } from 'react'
import { ROLES_LABELS } from '../../constants/roles'
import { Edit2, Trash2, Search, Filter } from 'lucide-react'

const ArbitrosList = ({ arbitros, onEdit, onDelete, loading }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('')

  const filteredArbitros = arbitros.filter(arbitro => {
    const matchesSearch = arbitro.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = !filterRole || (arbitro.roles || []).includes(filterRole)
    return matchesSearch && matchesRole
  })

  const getRoleBadgeColor = (rol) => {
    switch (rol) {
      case 'arbitro_central_primera_a':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'arbitro_fifa':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'asistente_fifa':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300'
      case 'var':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      case 'var_fifa':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300'
      case 'asistente_normal':
        return 'bg-gray-100 text-gray-700 border-gray-300'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-lg font-semibold text-gray-800">
          Lista de Árbitros ({filteredArbitros.length})
        </h2>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {/* Buscador */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar árbitro..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
            />
          </div>
          
          {/* Filtro por rol */}
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white w-full sm:w-60"
            >
              <option value="">Todos los roles</option>
              {Object.entries(ROLES_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredArbitros.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            {searchTerm || filterRole ? 'No se encontraron resultados' : 'No hay árbitros registrados'}
          </h3>
          <p className="text-gray-500">
            {searchTerm || filterRole 
              ? 'Intenta con diferentes términos de búsqueda o filtros'
              : 'Registra el primer árbitro usando el formulario de arriba'
            }
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Nombre Completo</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Roles</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Fecha de Registro</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredArbitros.map((arbitro) => (
                <tr key={arbitro.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">{arbitro.nombre_completo}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-2">
                      {(arbitro.roles || []).map(rol => (
                        <span key={rol} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleBadgeColor(rol)}`}>
                          {ROLES_LABELS[rol]}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(arbitro.created_at).toLocaleDateString('es-ES')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => onEdit(arbitro)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar árbitro"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(arbitro)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar árbitro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ArbitrosList
