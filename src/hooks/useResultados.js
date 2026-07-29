import { useMemo } from 'react'
import { porcentajeDescuento } from '../lib/formato.js'

export const FILTROS_INICIALES = {
  tiendas: [],
  precioMin: '',
  precioMax: '',
  soloDisponibles: true,
  soloDescuento: false,
  orden: 'precio-asc',
}

export const ORDENES = [
  { id: 'precio-asc', nombre: 'Menor precio' },
  { id: 'precio-desc', nombre: 'Mayor precio' },
  { id: 'descuento-desc', nombre: 'Mayor descuento' },
  { id: 'nombre', nombre: 'Nombre (A-Z)' },
]

const ORDENADORES = {
  'precio-asc': (a, b) => a.precio - b.precio,
  'precio-desc': (a, b) => b.precio - a.precio,
  'descuento-desc': (a, b) => porcentajeDescuento(b) - porcentajeDescuento(a),
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
}

/**
 * Filtra y ordena en el cliente los resultados que ya trajo el backend.
 *
 * Se hace acá a propósito: cambiar un filtro no debe volver a consultar a las
 * seis tiendas. La red sólo se toca cuando cambia el término de búsqueda.
 */
export function useResultados(datos, filtros) {
  return useMemo(() => {
    const productos = datos?.productos ?? []

    // El conteo por tienda se calcula antes de aplicar el filtro de tienda,
    // para que las casillas sigan mostrando cuántos resultados hay en cada una.
    const base = productos.filter((p) => {
      if (filtros.soloDisponibles && !p.disponible) return false
      if (filtros.soloDescuento && porcentajeDescuento(p) === 0) return false

      const min = Number.parseFloat(filtros.precioMin)
      if (Number.isFinite(min) && p.precio < min) return false

      const max = Number.parseFloat(filtros.precioMax)
      if (Number.isFinite(max) && p.precio > max) return false

      return true
    })

    const conteoPorTienda = base.reduce((acumulado, p) => {
      acumulado[p.tiendaId] = (acumulado[p.tiendaId] ?? 0) + 1
      return acumulado
    }, {})

    const visibles = filtros.tiendas.length
      ? base.filter((p) => filtros.tiendas.includes(p.tiendaId))
      : base

    const ordenados = [...visibles].sort(ORDENADORES[filtros.orden] ?? ORDENADORES['precio-asc'])

    // El más barato de la selección visible, para destacarlo en la rejilla.
    const idMasBarato = visibles.length
      ? visibles.reduce((a, b) => (b.precio < a.precio ? b : a)).id
      : null

    return { productos: ordenados, conteoPorTienda, idMasBarato }
  }, [datos, filtros])
}
