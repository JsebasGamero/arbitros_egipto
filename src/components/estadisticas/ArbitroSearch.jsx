import React, { useState } from 'react'
import { useArbitros } from '../../hooks/useArbitros'
import { Search, User } from 'lucide-react'
import { ROLES_LABELS } from '../../constants/roles'

const ArbitroSearch = ({ onArbitroSelect, selectedArbitro }) => {
    const { arbitros, loading } = useArbitros()
    const [searchTerm, setSearchTerm] = useState('')
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)

    const filteredArbitros = arbitros.filter(arbitro =>
        arbitro.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleSelectArbitro = (arbitro) => {
        onArbitroSelect(arbitro)
        setSearchTerm(arbitro.nombre_completo)
        setIsDropdownOpen(false)
    }

    const handleClear = () => {
        setSearchTerm('')
        onArbitroSelect(null)
        setIsDropdownOpen(false)
    }

    return (
        <div className="card">
            <div className="flex items-center space-x-2 mb-4">
                <User className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-800">Buscar Árbitro</h2>
            </div>

            <div className="relative">
                <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar árbitro por nombre..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value)
                            setIsDropdownOpen(true)
                        }}
                        onFocus={() => setIsDropdownOpen(true)}
                        className="input-field pl-10"
                        disabled={loading}
                    />
                    {selectedArbitro && (
                        <button
                            onClick={handleClear}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {isDropdownOpen && searchTerm && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                        <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                            {filteredArbitros.length > 0 ? (
                                filteredArbitros.map((arbitro) => (
                                    <button
                                        key={arbitro.id}
                                        onClick={() => handleSelectArbitro(arbitro)}
                                        className="w-full px-4 py-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none border-b border-gray-100 last:border-b-0"
                                    >
                                        <div className="font-medium text-gray-900">{arbitro.nombre_completo}</div>
                                        <div className="text-sm text-gray-500">{ROLES_LABELS[arbitro.rol]}</div>
                                    </button>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-gray-500 text-center">
                                    No se encontraron árbitros
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {selectedArbitro && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-blue-600" />
                        <div>
                            <div className="font-medium text-blue-900">{selectedArbitro.nombre_completo}</div>
                            <div className="text-sm text-blue-700">{ROLES_LABELS[selectedArbitro.rol]}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ArbitroSearch
