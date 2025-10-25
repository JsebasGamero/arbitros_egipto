import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const usePartidos = () => {
  const [partidos, setPartidos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPartidos = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('partidos')
        .select(`*`)
        .order('fecha_partido', { ascending: false })
        .order('hora_partido', { ascending: false })

      if (error) throw error
      setPartidos(data || [])
    } catch (err) {
      setError(err.message)
      console.error('fetchPartidos:', err)
    } finally {
      setLoading(false)
    }
  }

  const createPartido = async (partidoData) => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('partidos')
        .insert([partidoData])
        .select(`*`)
      if (error) throw error

      setPartidos(prev => [data[0], ...prev])
      return { success: true, data: data[0] }
    } catch (err) {
      console.error('createPartido:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const updatePartido = async (id, partidoData) => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('partidos')
        .update(partidoData)
        .eq('id', id)
        .select(`*`)
      if (error) throw error

      setPartidos(prev => prev.map(p => (p.id === id ? data[0] : p)))
      return { success: true, data: data[0] }
    } catch (err) {
      console.error('updatePartido:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const deletePartido = async (id) => {
    try {
      setLoading(true)
      const { error } = await supabase.from('partidos').delete().eq('id', id)
      if (error) throw error
      setPartidos(prev => prev.filter(p => p.id !== id))
      return { success: true }
    } catch (err) {
      console.error('deletePartido:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  // ---------- Calificaciones ----------
  const fetchCalificacionesByPartido = async (partidoId) => {
    const { data, error } = await supabase
      .from('calificaciones_arbitros')
      .select('*')
      .eq('partido_id', partidoId)
    if (error) throw error
    return data || []
  }

  const upsertCalificacion = async ({ partido_id, arbitro_id, rol_posicion, calificacion, comentario }) => {
    const { data, error } = await supabase
      .from('calificaciones_arbitros')
      .upsert({ partido_id, arbitro_id, rol_posicion, calificacion, comentario }, { onConflict: 'partido_id,arbitro_id,rol_posicion' })
      .select('*')
    if (error) throw error
    return data?.[0]
  }

  useEffect(() => {
    fetchPartidos()
  }, [])

  return {
    partidos,
    loading,
    error,
    createPartido,
    updatePartido,
    deletePartido,
    refreshPartidos: fetchPartidos,
    fetchCalificacionesByPartido,
    upsertCalificacion
  }
}
