import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useEstadisticas = (arbitroId = null) => {
  const [estadisticas, setEstadisticas] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchEstadisticas = async (selectedArbitroId) => {
    if (!selectedArbitroId) {
      setEstadisticas(null)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Obtener información del árbitro
      const { data: arbitro, error: arbitroError } = await supabase
        .from('arbitros')
        .select('*')
        .eq('id', selectedArbitroId)
        .single()

      if (arbitroError) throw arbitroError

      // Obtener todos los partidos donde participó este árbitro
      const { data: partidos, error: partidosError } = await supabase
        .from('partidos')
        .select('*')
        .or(`arbitro_central.eq.${selectedArbitroId},asistente_1.eq.${selectedArbitroId},asistente_2.eq.${selectedArbitroId},cuarto_arbitro.eq.${selectedArbitroId},var_arbitro.eq.${selectedArbitroId},avar_1.eq.${selectedArbitroId},avar_2.eq.${selectedArbitroId}`)
        .order('fecha_partido', { ascending: false })

      if (partidosError) throw partidosError

      // Calificaciones de este árbitro en todos los partidos
      const { data: califs, error: califsError } = await supabase
        .from('calificaciones_arbitros')
        .select('*')
        .eq('arbitro_id', selectedArbitroId)

      if (califsError) throw califsError

      const stats = procesarEstadisticas(arbitro, partidos || [], califs || [])
      setEstadisticas(stats)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching estadísticas:', err)
    } finally {
      setLoading(false)
    }
  }

  const procesarEstadisticas = (arbitro, partidos, califs) => {
    // Conteo de equipos en lugar de Set
    const equiposCount = {} // { nombreEquipo: veces }
    const rolesPorPartido = []
    const conteoPorRol = {
      arbitro_central: 0,
      asistente_1: 0,
      asistente_2: 0,
      cuarto_arbitro: 0,
      var_arbitro: 0,
      avar_1: 0,
      avar_2: 0
    }

    // Mapa de calificaciones: "partidoId:rol" -> calificación/comentario
    const califMap = {}
    califs.forEach(c => {
      califMap[`${c.partido_id}:${c.rol_posicion}`] = {
        calificacion: c.calificacion || null,
        comentario: c.comentario || null
      }
    })

    partidos.forEach(partido => {
      // Contar equipos (local y visitante)
      if (partido.equipo_local) {
        equiposCount[partido.equipo_local] = (equiposCount[partido.equipo_local] || 0) + 1
      }
      if (partido.equipo_visitante) {
        equiposCount[partido.equipo_visitante] = (equiposCount[partido.equipo_visitante] || 0) + 1
      }

      // Determinar rol en este partido
      let rolesEnPartido = []

      Object.keys(conteoPorRol).forEach(rol => {
        if (partido[rol] === arbitro.id) {
          conteoPorRol[rol]++
          rolesEnPartido.push(rol)
        }
      })

      // Si no aparece en ningún rol, omitir
      if (rolesEnPartido.length === 0) {
        return
      }

      // Generar una fila por cada rol desempeñado en el partido
      rolesEnPartido.forEach(rol => {
        const key = `${partido.id}:${rol}`
        const calif = califMap[key] || { calificacion: null, comentario: null }
        rolesPorPartido.push({
          partido: `${partido.equipo_local} vs ${partido.equipo_visitante}`,
          fecha: partido.fecha_partido,
          hora: partido.hora_partido,
          jornada: partido.jornada ?? null,
          rol,
          calificacion: calif.calificacion,
          comentario: calif.comentario
        })
      })
    })

    // Convertir conteo a arreglo ordenado alfabéticamente
    const equiposConteo = Object.entries(equiposCount)
      .map(([nombre, veces]) => ({ nombre, veces }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

    return {
      arbitro,
      totalPartidos: partidos.length,
      equipos: equiposConteo,           // ahora es [{ nombre, veces }]
      conteoPorRol,
      rolesPorPartido,                  // mantiene jornada y calificación
      partidosRecientes: partidos.slice(0, 10)
    }
  }

  const getEstadisticasGenerales = async () => {
    try {
      setLoading(true)

      // Estadísticas generales de todos los árbitros
      const { data: arbitros, error: arbitrosError } = await supabase
        .from('arbitros')
        .select('*')
        .order('nombre_completo')

      if (arbitrosError) throw arbitrosError

      const { data: partidos, error: partidosError } = await supabase
        .from('partidos')
        .select('*')

      if (partidosError) throw partidosError

      const resumenGeneral = {
        totalArbitros: arbitros.length,
        totalPartidos: partidos.length,
        arbitrosPorRol: {},
        partidosPorMes: {}
      }

      // Nota: si migraste a roles múltiples, esta parte puede requerir adaptación.
      // Se deja como la tenías, usando arbitro.rol si existiera.
      arbitros.forEach(arbitro => {
        resumenGeneral.arbitrosPorRol[arbitro.rol] =
          (resumenGeneral.arbitrosPorRol[arbitro.rol] || 0) + 1
      })

      partidos.forEach(partido => {
        if (partido.fecha_partido) {
          const mes = new Date(partido.fecha_partido).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long'
          })
          resumenGeneral.partidosPorMes[mes] =
            (resumenGeneral.partidosPorMes[mes] || 0) + 1
        }
      })

      return resumenGeneral
    } catch (err) {
      console.error('Error getting estadísticas generales:', err)
      return null
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (arbitroId) {
      fetchEstadisticas(arbitroId)
    }
  }, [arbitroId])

  return {
    estadisticas,
    loading,
    error,
    fetchEstadisticas,
    getEstadisticasGenerales
  }
}
