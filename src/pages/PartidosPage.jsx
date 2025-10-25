import React, { useState } from 'react'
import { usePartidos } from '../hooks/usePartidos'
import PartidoForm from '../components/partidos/PartidoForm'
import PartidoRatings from '../components/partidos/PartidoRatings'
import { Plus, Edit2, Trash2, Calendar, Clock } from 'lucide-react'
import { useArbitros } from '../hooks/useArbitros'

const PartidosPage = () => {
  const { partidos, loading, createPartido, updatePartido, deletePartido, fetchCalificacionesByPartido, upsertCalificacion } = usePartidos()
  const { arbitros } = useArbitros()

  const [showForm, setShowForm] = useState(false)
  const [editingPartido, setEditingPartido] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const getNombre = (id) => arbitros.find(a => a.id === id)?.nombre_completo || '—'

  const handleSubmit = async (data) => {
    setSubmitting(true)
    try {
      let result
      if (editingPartido) {
        result = await updatePartido(editingPartido.id, data)
      } else {
        result = await createPartido(data)
      }
      if (result.success) {
        setShowForm(false)
        setEditingPartido(null)
      } else {
        console.error(result.error)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (p) => {
    setEditingPartido(p)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      const r = await deletePartido(id)
      if (!r.success) console.error(r.error)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Asignación de Partidos</h1>
          <p className="text-gray-600 mt-1">Gestiona las asignaciones y calificaciones de árbitros</p>
        </div>
        {!showForm && (
          <button className="btn-primary" onClick={() => { setEditingPartido(null); setShowForm(true) }}>
            <Plus className="w-4 h-4 inline mr-1" /> Nuevo Partido
          </button>
        )}
      </div>

      {showForm && (
        <PartidoForm
          partido={editingPartido}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingPartido(null) }}
          loading={submitting}
        />
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="card">
            <div className="animate-pulse h-24 bg-gray-200 rounded"></div>
          </div>
        ) : partidos.length === 0 ? (
          <div className="card text-center text-gray-500">No hay partidos asignados</div>
        ) : (
          partidos.map((p) => (
            <div key={p.id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {p.equipo_local} vs {p.equipo_visitante}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {p.jornada ? `Jornada ${p.jornada}` : ''}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{p.fecha_partido ? new Date(p.fecha_partido).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</span>
                    </div>
                    {p.hora_partido && (
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{String(p.hora_partido).slice(0,5)}</span>
                      </div>
                    )}
                  </div>

                  {/* Árbitros */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                    <Field label="Árbitro Central" value={getNombre(p.arbitro_central)} />
                    <Field label="Asistente 1" value={getNombre(p.asistente_1)} />
                    <Field label="Asistente 2" value={getNombre(p.asistente_2)} />
                    <Field label="Cuarto Árbitro" value={getNombre(p.cuarto_arbitro)} />
                    <Field label="VAR" value={getNombre(p.var_arbitro)} />
                    <Field label="AVAR 1" value={getNombre(p.avar_1)} />
                    <Field label="AVAR 2" value={p.avar_2 ? getNombre(p.avar_2) : '—'} />
                  </div>
                </div>

                <div className="flex space-x-2 ml-4">
                  <button onClick={() => handleEdit(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Editar">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p.id)} disabled={deletingId === p.id} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Eliminar">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Editor de calificaciones */}
              <PartidoRatings
                partido={p}
                fetchCalificacionesByPartido={fetchCalificacionesByPartido}
                upsertCalificacion={upsertCalificacion}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const Field = ({ label, value }) => (
  <div>
    <span className="font-medium text-gray-700">{label}:</span>
    <br />
    <span className="text-gray-900">{value}</span>
  </div>
)

export default PartidosPage
