import React, { useState } from 'react'
import { useArbitros } from '../hooks/useArbitros'
import ArbitroForm from '../components/arbitros/ArbitroForm'
import ArbitrosList from '../components/arbitros/ArbitrosList'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { Plus } from 'lucide-react'

const ArbitrosPage = () => {
  const { arbitros, loading, createArbitro, updateArbitro, deleteArbitro } = useArbitros()
  const [showForm, setShowForm] = useState(false)
  const [editingArbitro, setEditingArbitro] = useState(null)
  const [deletingArbitro, setDeletingArbitro] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    
    try {
      let result
      if (editingArbitro) {
        result = await updateArbitro(editingArbitro.id, formData)
      } else {
        result = await createArbitro(formData)
      }
      
      if (result.success) {
        setShowForm(false)
        setEditingArbitro(null)
        // Podrías agregar una notificación de éxito aquí
      } else {
        // Podrías agregar una notificación de error aquí
        console.error('Error:', result.error)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (arbitro) => {
    setEditingArbitro(arbitro)
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deletingArbitro) return
    
    setSubmitting(true)
    try {
      const result = await deleteArbitro(deletingArbitro.id)
      if (result.success) {
        setDeletingArbitro(null)
        // Podrías agregar una notificación de éxito aquí
      } else {
        // Podrías agregar una notificación de error aquí
        console.error('Error:', result.error)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingArbitro(null)
  }

  const handleNewArbitro = () => {
    setEditingArbitro(null)
    setShowForm(true)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Árbitros</h1>
          <p className="text-gray-600 mt-1">Administra los árbitros de la Liga Egipcia de Fútbol</p>
        </div>
        
        {!showForm && (
          <button
            onClick={handleNewArbitro}
            className="btn-primary"
          >
            <Plus className="w-4 h-4 inline mr-2" />
            Nuevo Árbitro
          </button>
        )}
      </div>

      {showForm && (
        <ArbitroForm
          arbitro={editingArbitro}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={submitting}
        />
      )}

      <ArbitrosList
        arbitros={arbitros}
        onEdit={handleEdit}
        onDelete={setDeletingArbitro}
        loading={loading}
      />

      <ConfirmDialog
        isOpen={!!deletingArbitro}
        title="Eliminar Árbitro"
        message={`¿Estás seguro de que deseas eliminar a ${deletingArbitro?.nombre_completo}? Esta acción no se puede deshacer.`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingArbitro(null)}
        loading={submitting}
        type="danger"
      />
    </div>
  )
}

export default ArbitrosPage
