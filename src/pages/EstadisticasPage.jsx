import React, { useState } from 'react'
import { useEstadisticas } from '../hooks/useEstadisticas'
import ArbitroSearch from '../components/estadisticas/ArbitroSearch'
import EstadisticasDetalle from '../components/estadisticas/EstadisticasDetalle'
import { BarChart3 } from 'lucide-react'

const EstadisticasPage = () => {
    const [selectedArbitro, setSelectedArbitro] = useState(null)
    const { estadisticas, loading, fetchEstadisticas } = useEstadisticas()

    const handleArbitroSelect = (arbitro) => {
        setSelectedArbitro(arbitro)
        if (arbitro) {
            fetchEstadisticas(arbitro.id)
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center space-x-3">
                <BarChart3 className="w-8 h-8 text-blue-600" />
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Estadísticas de Árbitros</h1>
                    <p className="text-gray-600 mt-1">Analiza el desempeño y participación de los árbitros</p>
                </div>
            </div>

            <ArbitroSearch
                onArbitroSelect={handleArbitroSelect}
                selectedArbitro={selectedArbitro}
            />

            <EstadisticasDetalle
                estadisticas={estadisticas}
                loading={loading}
            />
        </div>
    )
}

export default EstadisticasPage
