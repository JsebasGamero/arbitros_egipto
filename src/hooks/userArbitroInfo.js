import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useArbitroInfo = (arbitroIds) => {
  const [arbitrosInfo, setArbitrosInfo] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchArbitrosInfo = async () => {
      if (!arbitroIds || arbitroIds.length === 0) return

      try {
        setLoading(true)
        
        const { data, error } = await supabase
          .from('arbitros')
          .select('id, nombre_completo, rol')
          .in('id', arbitroIds)
        
        if (error) throw error
        
        const arbitrosMap = {}
        data.forEach(arbitro => {
          arbitrosMap[arbitro.id] = arbitro
        })
        
        setArbitrosInfo(arbitrosMap)
      } catch (err) {
        console.error('Error fetching árbitros info:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchArbitrosInfo()
  }, [arbitroIds])

  return { arbitrosInfo, loading }
}
