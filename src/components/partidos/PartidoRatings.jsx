import React, { useEffect, useState } from 'react'
import { Check, Save, ChevronDown, ChevronRight } from 'lucide-react'
import { useArbitros } from '../../hooks/useArbitros'
import Collapse from './Collapse'

const posiciones = [
  { key: 'arbitro_central', label: 'Árbitro Central' },
  { key: 'asistente_1', label: 'Asistente 1' },
  { key: 'asistente_2', label: 'Asistente 2' },
  { key: 'cuarto_arbitro', label: 'Cuarto Árbitro' },
  { key: 'var_arbitro', label: 'VAR' },
  { key: 'avar_1', label: 'AVAR 1' },
  { key: 'avar_2', label: 'AVAR 2' }
]

const colorClasses = {
  verde: 'bg-green-100 text-green-800 border-green-300',
  amarillo: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  rojo: 'bg-red-100 text-red-800 border-red-300'
}

const PartidoRatings = ({ partido, fetchCalificacionesByPartido, upsertCalificacion, defaultOpen = false }) => {
  const { arbitros } = useArbitros()
  const [califs, setCalifs] = useState({})
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(defaultOpen)

  const getNombre = (id) => arbitros.find(a => a.id === id)?.nombre_completo || '—'

  useEffect(() => {
    const load = async () => {
      const rows = await fetchCalificacionesByPartido(partido.id)
      const map = {}
      rows.forEach(r => {
        map[r.rol_posicion] = { calificacion: r.calificacion || '', comentario: r.comentario || '', arbitro_id: r.arbitro_id }
      })
      setCalifs(map)
    }
    if (partido?.id) load()
  }, [partido, fetchCalificacionesByPartido])

  const handleChange = (posKey, field, value) => {
    setCalifs(prev => ({
      ...prev,
      [posKey]: {
        ...(prev[posKey] || {}),
        [field]: value
      }
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      for (const { key } of posiciones) {
        const arbitro_id = partido[key]
        if (!arbitro_id) continue
        const entry = califs[key] || {}
        await upsertCalificacion({
          partido_id: partido.id,
          arbitro_id,
          rol_posicion: key,
          calificacion: entry.calificacion || null,
          comentario: entry.comentario || null
        })
      }
    } finally {
      setSaving(false)
    }
  }

  // Cabecera compacta con botón de colapso
  return (
    <div className="border rounded-lg mt-4">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50"
        aria-expanded={open}
      >
        <div className="text-sm font-semibold text-gray-800">
          Calificaciones del cuerpo arbitral
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 hidden sm:inline">
            {open ? 'Ocultar' : 'Mostrar'}
          </span>
          {open ? <ChevronDown className="w-4 h-4 text-gray-500" /> : <ChevronRight className="w-4 h-4 text-gray-500" />}
        </div>
      </button>

      <Collapse open={open}>
        <div className="p-4">
          <div className="flex items-center justify-end mb-4">
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              <Save className="w-4 h-4 inline mr-1" /> {saving ? 'Guardando...' : 'Guardar calificaciones'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {posiciones.map(({ key, label }) => {
              const arbitroId = partido[key]
              if (!arbitroId) {
                return (
                  <div key={key} className="p-3 border rounded-lg bg-gray-50">
                    <div className="text-sm text-gray-600">{label}</div>
                    <div className="text-gray-400 text-sm">Sin asignar</div>
                  </div>
                )
              }

              const entry = califs[key] || {}
              return (
                <div key={key} className="p-3 border rounded-lg">
                  <div className="text-sm text-gray-600">{label}</div>
                  <div className="font-medium text-gray-900 mb-2">{getNombre(arbitroId)}</div>

                  <div className="flex items-center gap-2 mb-2">
                    {['verde','amarillo','rojo'].map(c => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => handleChange(key, 'calificacion', c)}
                        className={`px-3 py-1 rounded-full border text-xs ${entry.calificacion === c ? colorClasses[c] : 'bg-white text-gray-700 border-gray-300'}`}
                        title={c}
                      >
                        {c.charAt(0).toUpperCase() + c.slice(1)} {entry.calificacion === c && <Check className="w-3 h-3 inline ml-1" />}
                      </button>
                    ))}
                  </div>

                  <textarea
                    placeholder="Comentario (opcional)"
                    value={entry.comentario || ''}
                    onChange={(e) => handleChange(key, 'comentario', e.target.value)}
                    className="w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={2}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </Collapse>
    </div>
  )
}

export default PartidoRatings
