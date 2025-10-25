import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useArbitros = () => {
  const [arbitros, setArbitros] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const normalize = (rows) => {
    return (rows || []).map(a => ({
      id: a.id,
      nombre_completo: a.nombre_completo,
      created_at: a.created_at,
      updated_at: a.updated_at,
      roles: (a.roles || []).map(r => r.rol_id) // array de strings
    }))
  }

  const fetchArbitros = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('arbitros')
        .select(`
          id, nombre_completo, created_at, updated_at,
          roles:arbitros_roles(rol_id)
        `)
        .order('nombre_completo', { ascending: true })

      if (error) throw error
      setArbitros(normalize(data))
    } catch (err) {
      setError(err.message)
      console.error('fetchArbitros:', err)
    } finally {
      setLoading(false)
    }
  }

  const createArbitro = async ({ nombre_completo, roles }) => {
    try {
      setLoading(true)

      const { data: inserted, error: e1 } = await supabase
        .from('arbitros')
        .insert([{ nombre_completo: nombre_completo.trim() }])
        .select('id, nombre_completo, created_at, updated_at')
        .single()
      if (e1) throw e1

      const rolesArray = Array.isArray(roles) ? roles.slice(0, 2) : []
      if (rolesArray.length > 0) {
        const rows = rolesArray.map(rol_id => ({ arbitro_id: inserted.id, rol_id }))
        const { error: e2 } = await supabase.from('arbitros_roles').insert(rows)
        if (e2) throw e2
      }

      await fetchArbitros()
      return { success: true, data: inserted }
    } catch (err) {
      console.error('createArbitro:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const updateArbitro = async (id, { nombre_completo, roles }) => {
    try {
      setLoading(true)

      if (nombre_completo !== undefined) {
        const { error: e1 } = await supabase
          .from('arbitros')
          .update({ nombre_completo: nombre_completo.trim() })
          .eq('id', id)
        if (e1) throw e1
      }

      if (roles !== undefined) {
        const { error: e2 } = await supabase
          .from('arbitros_roles')
          .delete()
          .eq('arbitro_id', id)
        if (e2) throw e2

        const rolesArray = Array.isArray(roles) ? roles.slice(0, 2) : []
        if (rolesArray.length > 0) {
          const rows = rolesArray.map(rol_id => ({ arbitro_id: id, rol_id }))
          const { error: e3 } = await supabase.from('arbitros_roles').insert(rows)
          if (e3) throw e3
        }
      }

      await fetchArbitros()
      return { success: true }
    } catch (err) {
      console.error('updateArbitro:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const deleteArbitro = async (id) => {
    try {
      setLoading(true)
      const { error } = await supabase.from('arbitros').delete().eq('id', id)
      if (error) throw error
      setArbitros(prev => prev.filter(a => a.id !== id))
      return { success: true }
    } catch (err) {
      console.error('deleteArbitro:', err)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchArbitros()
  }, [])

  return {
    arbitros,
    loading,
    error,
    createArbitro,
    updateArbitro,
    deleteArbitro,
    refreshArbitros: fetchArbitros
  }
}
