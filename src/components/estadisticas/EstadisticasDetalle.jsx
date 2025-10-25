import React from 'react'
import { Calendar, Users, Trophy, Clock, TrendingUp } from 'lucide-react'

const colorPill = (calificacion) => {
  if (!calificacion) return 'bg-gray-100 text-gray-700 border-gray-300'
  switch (calificacion) {
    case 'verde': return 'bg-green-100 text-green-800 border-green-300'
    case 'amarillo': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    case 'rojo': return 'bg-red-100 text-red-800 border-red-300'
    default: return 'bg-gray-100 text-gray-700 border-gray-300'
  }
}

const rolLabel = (rol) => {
  const map = {
    arbitro_central: 'Árbitro Central',
    asistente_1: 'Asistente 1',
    asistente_2: 'Asistente 2',
    cuarto_arbitro: 'Cuarto Árbitro',
    var_arbitro: 'VAR',
    avar_1: 'AVAR 1',
    avar_2: 'AVAR 2'
  }
  return map[rol] || rol
}

const EstadisticasDetalle = ({ estadisticas, loading }) => {
  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!estadisticas) {
    return (
      <div className="text-center py-12 text-gray-500">
        <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-medium text-gray-700 mb-2">Sin Estadísticas</h3>
        <p>Selecciona un árbitro para ver sus estadísticas detalladas</p>
      </div>
    )
  }

  const { arbitro, totalPartidos, equipos, conteoPorRol, rolesPorPartido } = estadisticas

  // Calcular rol más frecuente (conservado)
  const rolMasFrecuente = Object.entries(conteoPorRol)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="space-y-6">
      {/* Resumen General (conservado) */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Trophy className="w-5 h-5 text-yellow-600" />
          <h2 className="text-lg font-semibold text-gray-800">Resumen de {arbitro.nombre_completo}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600">{totalPartidos}</div>
            <div className="text-sm font-medium text-blue-800">Partidos Totales</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-600">{equipos.length}</div>
            <div className="text-sm font-medium text-green-800">Equipos Diferentes</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-lg font-bold text-purple-600">
              {rolMasFrecuente ? rolLabel(rolMasFrecuente[0]) : 'N/A'}
            </div>
            <div className="text-sm font-medium text-purple-800">Rol Principal</div>
            <div className="text-xs text-purple-600">
              {rolMasFrecuente ? `${rolMasFrecuente[1]} veces` : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Distribución por Roles (conservado) */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Users className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-800">Distribución por Roles</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(conteoPorRol)
            .filter(([_, count]) => count > 0)
            .map(([rol, count]) => (
              <div key={rol} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">{rolLabel(rol)}</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                  {count}
                </span>
              </div>
            ))}
        </div>
      </div>

      {/* Lista de Equipos (modificada: muestra conteo) */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Users className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-800">Equipos en los que ha Arbitrado</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {equipos.map((e, index) => (
            <div key={index} className="p-2 bg-gray-50 rounded text-sm text-center font-medium text-gray-700">
              {e.nombre} <span className="text-gray-500">(x{e.veces})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Historial de Partidos con Jornada y Calificación (conservado) */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-6">
          <Calendar className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-800">Historial de Partidos</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Fecha</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Jornada</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Partido</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Hora</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Rol</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Calificación</th>
              </tr>
            </thead>
            <tbody>
              {rolesPorPartido.map((item, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {item.fecha ? new Date(item.fecha).toLocaleDateString('es-ES') : '—'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{item.jornada ?? '—'}</td>
                  <td className="py-3 px-4 font-medium text-gray-900">{item.partido}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {item.hora ? String(item.hora).slice(0,5) : '—'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">{rolLabel(item.rol)}</td>
                  <td className="py-3 px-4 text-sm">
                    <span className={`inline-block px-2 py-1 rounded-full border ${colorPill(item.calificacion)}`}>
                      {item.calificacion ? item.calificacion.toUpperCase() : 'Sin calificar'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default EstadisticasDetalle
