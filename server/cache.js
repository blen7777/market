/**
 * Caché en memoria por (tienda, consulta).
 *
 * Cumple dos funciones: acelera las búsquedas repetidas y, sobre todo, evita
 * volver a molestar a la tienda cuando repites la misma consulta. Al reiniciar
 * el servidor se vacía, que para una herramienta personal está bien.
 */

const TTL_EXITO_MS = 10 * 60 * 1000
/** Los fallos se recuerdan poco: lo justo para no reintentar en ráfaga. */
const TTL_ERROR_MS = 60 * 1000

const entradas = new Map()

export function leer(clave) {
  const entrada = entradas.get(clave)
  if (!entrada) return null

  if (Date.now() > entrada.expira) {
    entradas.delete(clave)
    return null
  }

  return entrada.valor
}

export function guardar(clave, valor, { esError = false } = {}) {
  entradas.set(clave, {
    valor,
    expira: Date.now() + (esError ? TTL_ERROR_MS : TTL_EXITO_MS),
  })
}

export const cantidadEntradas = () => entradas.size
