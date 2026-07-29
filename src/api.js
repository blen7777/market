/** Cliente del backend. Vite redirige /api a localhost:3001 en desarrollo. */

export async function obtenerTiendas() {
  const respuesta = await fetch('/api/tiendas')
  if (!respuesta.ok) throw new Error('No se pudo cargar la lista de tiendas')
  const { tiendas } = await respuesta.json()
  return tiendas
}

export async function buscarProductos(consulta, { limite = 16, signal } = {}) {
  const parametros = new URLSearchParams({ q: consulta, limite: String(limite) })
  const respuesta = await fetch(`/api/buscar?${parametros}`, { signal })

  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    throw new Error(datos?.error ?? `Error ${respuesta.status} al buscar`)
  }

  return datos
}
