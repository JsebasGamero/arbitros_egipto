import { ROLES_ARBITROS } from '../constants/roles'

const hasAny = (rolesArbitro, candidatos) =>
  Array.isArray(rolesArbitro) && rolesArbitro.some(r => candidatos.includes(r))

export const puedeOcuparRolFIFA = (rolesArbitro) => {
  const permitidos = [
    ROLES_ARBITROS.ARBITRO_FIFA,
    ROLES_ARBITROS.ASISTENTE_FIFA,
    ROLES_ARBITROS.VAR,
    ROLES_ARBITROS.VAR_FIFA
  ]
  return hasAny(rolesArbitro, permitidos)
}

export const filtrarArbitrosPorRol = (arbitros, posicion) => {
  switch (posicion) {
    case 'arbitro_central':
    case 'cuarto_arbitro':
      return arbitros.filter(a => hasAny(a.roles, [
        ROLES_ARBITROS.ARBITRO_CENTRAL_PRIMERA_A,
        ROLES_ARBITROS.ARBITRO_FIFA
      ]))
    case 'asistente_1':
    case 'asistente_2':
      return arbitros.filter(a => hasAny(a.roles, [
        ROLES_ARBITROS.ASISTENTE_NORMAL,
        ROLES_ARBITROS.ASISTENTE_FIFA
      ]))
    case 'var_arbitro':
    case 'avar_1':
    case 'avar_2':
      return arbitros.filter(a => hasAny(a.roles, [
        ROLES_ARBITROS.ARBITRO_FIFA,
        ROLES_ARBITROS.ASISTENTE_FIFA,
        ROLES_ARBITROS.VAR,
        ROLES_ARBITROS.VAR_FIFA
      ]))
    default:
      return arbitros
  }
}

export const validarAsignacionPartido = (arbitros, asignaciones) => {
  const errores = []

  // Validar que VAR/AVAR/Cuarto sean FIFA/VAR
  const rolesFIFARequeridos = ['cuarto_arbitro', 'var_arbitro', 'avar_1', 'avar_2']
  rolesFIFARequeridos.forEach(rol => {
    const id = asignaciones[rol]
    if (id) {
      const a = arbitros.find(x => x.id === id)
      if (a && !puedeOcuparRolFIFA(a.roles)) {
        errores.push(`${a.nombre_completo} no puede ocupar el rol de ${getRolLabel(rol)} porque no tiene acreditación FIFA/VAR`)
      }
    }
  })

  // No repetir árbitro en varias posiciones
  const activos = Object.values(asignaciones).filter(Boolean)
  const duplicados = activos.filter((id, i) => activos.indexOf(id) !== i)
  if (duplicados.length > 0) {
    const nombres = [...new Set(duplicados)].map(id => arbitros.find(a => a.id === id)?.nombre_completo).filter(Boolean)
    errores.push(`Árbitros repetidos en múltiples posiciones: ${nombres.join(', ')}`)
  }

  return errores
}

const getRolLabel = (rol) => {
  const labels = {
    arbitro_central: 'Árbitro Central',
    asistente_1: 'Asistente 1',
    asistente_2: 'Asistente 2',
    cuarto_arbitro: 'Cuarto Árbitro',
    var_arbitro: 'VAR',
    avar_1: 'AVAR 1',
    avar_2: 'AVAR 2'
  }
  return labels[rol] || rol
}
