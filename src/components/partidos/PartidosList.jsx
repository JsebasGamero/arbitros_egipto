import React, { useState } from 'react'
import { Edit2, Trash2, Search, Users, Calendar, Clock } from 'lucide-react'
import { useArbitros } from '../../hooks/useArbitros'

const PartidosList = ({ partidos, onEdit, onDelete, loading }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const { arbitros } = useArbitros()

    const filteredPartidos = partidos.filter(partido => {
        const searchLower = searchTerm.toLowerCase()
        return (
            partido.equipo_local.toLowerCase().includes(searchLower) ||
            partido.equipo_visitante.toLowerCase().includes(searchLower)
        )
    })

    const getArbitroNombre = (arbitroId) => {
        if (!arbitroId) return 'Sin asignar'
        const arbitro = arbitros.find(a => a.id === arbitroId)
        return arbitro ? arbitro.nombre_completo : 'Sin asignar'
    }

    const formatearFecha = (fecha) => {
        if (!fecha) return 'Sin fecha'
        return new Date(fecha).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    const formatearHora = (hora) => {
        console.log('🕐 Formateando hora:', hora, typeof hora)

        if (!hora) return ''

        // PostgreSQL TIME devuelve formato HH:MM:SS, tomar solo HH:MM
        if (typeof hora === 'string' && hora.includes(':')) {
            return hora.substring(0, 5) // Tomar los primeros 5 caracteres (HH:MM)
        }

        return hora
    }

    const getEstadoPartido = (fecha) => {
        if (!fecha) return { estado: 'sin-fecha', texto: 'Sin fecha', color: 'bg-gray-100 text-gray-700' }

        const fechaPartido = new Date(fecha)
        const hoy = new Date()
        hoy.setHours(0, 0, 0, 0)
        fechaPartido.setHours(0, 0, 0, 0)

        if (fechaPartido < hoy) {
            return { estado: 'pasado', texto: 'Finalizado', color: 'bg-gray-100 text-gray-600' }
        } else if (fechaPartido.getTime() === hoy.getTime()) {
            return { estado: 'hoy', texto: 'Hoy', color: 'bg-green-100 text-green-800' }
        } else {
            return { estado: 'futuro', texto: 'Programado', color: 'bg-blue-100 text-blue-800' }
        }
    }

    if (loading) {
        return (
            <div className="card">
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-32 bg-gray-200 rounded"></div>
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
                    Partidos Asignados ({filteredPartidos.length})
                </h2>

                <div className="relative w-full sm:w-auto">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por equipos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
                    />
                </div>
            </div>

            {filteredPartidos.length === 0 ? (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Users className="w-6 h-6 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">
                        {searchTerm ? 'No se encontraron partidos' : 'No hay partidos asignados'}
                    </h3>
                    <p className="text-gray-500">
                        {searchTerm
                            ? 'Intenta con diferentes términos de búsqueda'
                            : 'Asigna el primer partido usando el formulario de arriba'
                        }
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredPartidos.map((partido) => {
                        const estadoPartido = getEstadoPartido(partido.fecha_partido)

                        return (
                            <div key={partido.id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        {/* Cabecera del partido */}
                                        <div className="flex flex-wrap items-center gap-3 mb-4">
                                            <h3 className="text-xl font-bold text-gray-900">
                                                {partido.equipo_local} vs {partido.equipo_visitante}
                                            </h3>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${estadoPartido.color}`}>
                                                {estadoPartido.texto}
                                            </span>
                                        </div>

                                        {/* Información de fecha y hora */}
                                        <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-gray-600">
                                            <div className="flex items-center space-x-1">
                                                <Calendar className="w-4 h-4" />
                                                <span>{formatearFecha(partido.fecha_partido)}</span>
                                            </div>
                                            {partido.hora_partido && (
                                                <div className="flex items-center space-x-1">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="font-medium text-blue-600">{formatearHora(partido.hora_partido)}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Información de árbitros */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                                            <div>
                                                <span className="font-medium text-gray-700">Árbitro Central:</span>
                                                <br />
                                                <span className="text-gray-900 font-medium">{getArbitroNombre(partido.arbitro_central)}</span>
                                            </div>

                                            <div>
                                                <span className="font-medium text-gray-700">Asistente 1:</span>
                                                <br />
                                                <span className="text-gray-600">{getArbitroNombre(partido.asistente_1)}</span>
                                            </div>

                                            <div>
                                                <span className="font-medium text-gray-700">Asistente 2:</span>
                                                <br />
                                                <span className="text-gray-600">{getArbitroNombre(partido.asistente_2)}</span>
                                            </div>

                                            <div>
                                                <span className="font-medium text-gray-700">Cuarto Árbitro:</span>
                                                <br />
                                                <span className="text-gray-600">{getArbitroNombre(partido.cuarto_arbitro)}</span>
                                            </div>

                                            <div>
                                                <span className="font-medium text-gray-700">VAR:</span>
                                                <br />
                                                <span className="text-gray-600">{getArbitroNombre(partido.var_arbitro)}</span>
                                            </div>

                                            <div>
                                                <span className="font-medium text-gray-700">AVAR 1:</span>
                                                <br />
                                                <span className="text-gray-600">{getArbitroNombre(partido.avar_1)}</span>
                                            </div>

                                            <div>
                                                <span className="font-medium text-gray-700">AVAR 2:</span>
                                                <br />
                                                <span className="text-gray-600">{getArbitroNombre(partido.avar_2)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex space-x-2 ml-4">
                                        <button
                                            onClick={() => onEdit(partido)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Editar partido"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(partido)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Eliminar partido"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default PartidosList
