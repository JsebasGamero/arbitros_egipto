import React, { useState } from 'react'
import { ROLES_LABELS } from '../../constants/roles'
import { User, Save, X } from 'lucide-react'

const opcionesRoles = Object.entries(ROLES_LABELS).map(([value, label]) => ({ value, label }))

const ArbitroForm = ({ onSubmit, onCancel, arbitro = null, loading = false }) => {
  const [formData, setFormData] = useState({
    nombre_completo: arbitro?.nombre_completo || ''
  })
  const [roles, setRoles] = useState(arbitro?.roles || []) // array
  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    if (!formData.nombre_completo.trim()) {
      newErrors.nombre_completo = 'El nombre completo es obligatorio'
    }
    if (roles.length < 1) {
      newErrors.roles = 'Seleccione al menos 1 rol'
    }
    if (roles.length > 2) {
      newErrors.roles = 'Máximo 2 roles'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit({
        nombre_completo: formData.nombre_completo.trim(),
        roles: roles.slice(0, 2)
      })
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const handleRolesChange = (e) => {
    const selected = Array.from(e.target.selectedOptions).map(o => o.value)
    setRoles(selected.slice(0, 2)) // limitar a 2
    if (errors.roles) setErrors(prev => ({ ...prev, roles: '' }))
  }

  return (
    <div className="card">
      <div className="flex items-center space-x-2 mb-6">
        <User className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-800">
          {arbitro ? 'Editar Árbitro' : 'Registrar Nuevo Árbitro'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nombre_completo" className="block text-sm font-medium text-gray-700 mb-1">
            Nombre Completo *
          </label>
          <input
            type="text"
            id="nombre_completo"
            value={formData.nombre_completo}
            onChange={(e) => handleChange('nombre_completo', e.target.value)}
            className={`input-field ${errors.nombre_completo ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
            placeholder="Ingrese el nombre completo del árbitro"
            disabled={loading}
          />
          {errors.nombre_completo && (
            <p className="text-red-500 text-sm mt-1">{errors.nombre_completo}</p>
          )}
        </div>

        <div>
          <label htmlFor="roles" className="block text-sm font-medium text-gray-700 mb-1">
            Roles (máximo 2) *
          </label>
          <select
            id="roles"
            multiple
            value={roles}
            onChange={handleRolesChange}
            className={`input-field h-32 ${errors.roles ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
            disabled={loading}
          >
            {opcionesRoles.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Mantenga presionada la tecla Ctrl (Windows) o Cmd (Mac) para seleccionar dos roles.
          </p>
          {errors.roles && (
            <p className="text-red-500 text-sm mt-1">{errors.roles}</p>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-4 h-4 inline mr-1" />
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 inline mr-1" />
            {loading ? 'Guardando...' : (arbitro ? 'Actualizar' : 'Registrar')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ArbitroForm
