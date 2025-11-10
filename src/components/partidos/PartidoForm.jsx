import React, { useEffect, useMemo, useState } from 'react'
import { useArbitros } from '../../hooks/useArbitros'
import { Calendar, Clock, Save, X, AlertTriangle } from 'lucide-react'
import Select from 'react-select'

const PartidoForm = ({ onSubmit, onCancel, partido = null, loading = false }) => {
  const { arbitros } = useArbitros()

  const [formData, setFormData] = useState({
    equipo_local: partido?.equipo_local || '',
    equipo_visitante: partido?.equipo_visitante || '',
    fecha_partido: partido?.fecha_partido ? new Date(partido.fecha_partido).toISOString().slice(0,10) : '',
    hora_partido: partido?.hora_partido ? String(partido.hora_partido).slice(0,5) : '',
    jornada: partido?.jornada ?? '',

    arbitro_central: partido?.arbitro_central || '',
    asistente_1: partido?.asistente_1 || '',
    asistente_2: partido?.asistente_2 || '',
    cuarto_arbitro: partido?.cuarto_arbitro || '',
    var_arbitro: partido?.var_arbitro || '',
    avar_1: partido?.avar_1 || '',
    avar_2: partido?.avar_2 || '' // opcional
  })

  const [errors, setErrors] = useState({})
  const [duplicados, setDuplicados] = useState([])

  const allAssignments = useMemo(() => ([
    formData.arbitro_central,
    formData.asistente_1,
    formData.asistente_2,
    formData.cuarto_arbitro,
    formData.var_arbitro,
    formData.avar_1,
    formData.avar_2
  ].filter(Boolean)), [formData])

  useEffect(() => {
    const dups = allAssignments.filter((id, i, arr) => arr.indexOf(id) !== i)
    const uniqueDupIds = [...new Set(dups)]
    const nombres = uniqueDupIds.map(id => arbitros.find(a => a.id === id)?.nombre_completo).filter(Boolean)
    setDuplicados(nombres)
  }, [allAssignments, arbitros])

  const validateForm = () => {
    const e = {}
    if (!formData.equipo_local.trim()) e.equipo_local = 'Obligatorio'
    if (!formData.equipo_visitante.trim()) e.equipo_visitante = 'Obligatorio'
    if (formData.equipo_local.trim().toLowerCase() === formData.equipo_visitante.trim().toLowerCase()) {
      e.equipo_visitante = 'Debe ser diferente al local'
    }
    if (!formData.fecha_partido) e.fecha_partido = 'Obligatorio'
    if (!formData.arbitro_central) e.arbitro_central = 'Obligatorio'
    if (!formData.asistente_1) e.asistente_1 = 'Obligatorio'
    if (!formData.asistente_2) e.asistente_2 = 'Obligatorio'
    if (!formData.cuarto_arbitro) e.cuarto_arbitro = 'Obligatorio'
    if (!formData.var_arbitro) e.var_arbitro = 'Obligatorio'
    if (!formData.avar_1) e.avar_1 = 'Obligatorio'
    // avar_2 es opcional
    if (formData.jornada !== '' && Number(formData.jornada) <= 0) e.jornada = 'Debe ser > 0'
    if (duplicados.length > 0) e.duplicados = 'Hay árbitros repetidos en múltiples posiciones'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateForm()) return

    const payload = {
      equipo_local: formData.equipo_local.trim(),
      equipo_visitante: formData.equipo_visitante.trim(),
      fecha_partido: formData.fecha_partido || null,
      hora_partido: formData.hora_partido ? (formData.hora_partido.length === 5 ? `${formData.hora_partido}:00` : formData.hora_partido) : null,
      jornada: formData.jornada === '' ? null : Number(formData.jornada),

      arbitro_central: formData.arbitro_central || null,
      asistente_1: formData.asistente_1 || null,
      asistente_2: formData.asistente_2 || null,
      cuarto_arbitro: formData.cuarto_arbitro || null,
      var_arbitro: formData.var_arbitro || null,
      avar_1: formData.avar_1 || null,
      avar_2: formData.avar_2 || null
    }
    onSubmit(payload)
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  // Opciones para react-select
  const arbitroOptions = arbitros.map(a => ({
    value: a.id,
    label: a.nombre_completo
  }))

  return (
    <div className="card">
      <div className="flex items-center space-x-2 mb-6">
        <Calendar className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-800">
          {partido ? 'Editar Asignación de Partido' : 'Nueva Asignación de Partido'}
        </h2>
      </div>

      {duplicados.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <div className="flex items-center space-x-2 text-yellow-800">
            <AlertTriangle className="w-4 h-4" />
            <span>Árbitros repetidos: {duplicados.join(', ')}</span>
          </div>
        </div>
      )}

      {errors.duplicados && (
        <p className="text-red-600 text-sm mb-3">{errors.duplicados}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Información del Partido */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Equipo Local *</label>
            <input
              type="text"
              value={formData.equipo_local}
              onChange={(e) => handleChange('equipo_local', e.target.value)}
              className={`input-field ${errors.equipo_local ? 'border-red-500' : ''}`}
              placeholder="Nombre del equipo local"
              disabled={loading}
            />
            {errors.equipo_local && <p className="text-red-500 text-sm mt-1">{errors.equipo_local}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Equipo Visitante *</label>
            <input
              type="text"
              value={formData.equipo_visitante}
              onChange={(e) => handleChange('equipo_visitante', e.target.value)}
              className={`input-field ${errors.equipo_visitante ? 'border-red-500' : ''}`}
              placeholder="Nombre del equipo visitante"
              disabled={loading}
            />
            {errors.equipo_visitante && <p className="text-red-500 text-sm mt-1">{errors.equipo_visitante}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Calendar className="w-4 h-4 inline mr-1" /> Fecha del Partido *
            </label>
            <input
              type="date"
              value={formData.fecha_partido}
              onChange={(e) => handleChange('fecha_partido', e.target.value)}
              className={`input-field ${errors.fecha_partido ? 'border-red-500' : ''}`}
              disabled={loading}
            />
            {errors.fecha_partido && <p className="text-red-500 text-sm mt-1">{errors.fecha_partido}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Clock className="w-4 h-4 inline mr-1" /> Hora del Partido
            </label>
            <input
              type="time"
              value={formData.hora_partido}
              onChange={(e) => handleChange('hora_partido', e.target.value)}
              className="input-field"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jornada</label>
            <input
              type="number"
              min="1"
              value={formData.jornada}
              onChange={(e) => handleChange('jornada', e.target.value)}
              className={`input-field ${errors.jornada ? 'border-red-500' : ''}`}
              placeholder="Ej: 1, 2, 3..."
              disabled={loading}
            />
            {errors.jornada && <p className="text-red-500 text-sm mt-1">{errors.jornada}</p>}
          </div>
        </div>

        {/* Asignación de Árbitros usando react-select */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ['arbitro_central', 'Árbitro Central *'],
            ['asistente_1', 'Asistente 1 *'],
            ['asistente_2', 'Asistente 2 *'],
            ['cuarto_arbitro', 'Cuarto Árbitro *'],
            ['var_arbitro', 'VAR *'],
            ['avar_1', 'AVAR 1 *'],
            ['avar_2', 'AVAR 2 (opcional)']
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <Select
                options={arbitroOptions}
                value={arbitroOptions.find(opt => opt.value === formData[key]) || null}
                onChange={opt => handleChange(key, opt ? opt.value : '')}
                isClearable
                placeholder="Buscar árbitro por nombre..."
                isDisabled={loading}
                classNamePrefix={errors[key] ? 'border-red-500' : ''}
              />
              {errors[key] && <p className="text-red-500 text-sm mt-1">{errors[key]}</p>}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button type="button" onClick={onCancel} disabled={loading} className="btn-secondary">
            <X className="w-4 h-4 inline mr-1" /> Cancelar
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            <Save className="w-4 h-4 inline mr-1" /> {loading ? 'Guardando...' : (partido ? 'Actualizar' : 'Asignar Partido')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PartidoForm
