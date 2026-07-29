/**
 * Cliente HTTP para consultar las APIs de catálogo de las tiendas.
 *
 * Dos reglas de convivencia, porque estamos pegándole a servidores ajenos:
 *  - Nos identificamos con un User-Agent honesto en vez de imitar un navegador.
 *  - Serializamos las peticiones por host con una espera mínima entre ellas,
 *    así una búsqueda a 6 tiendas nunca se convierte en una ráfaga.
 */

const USER_AGENT =
  'ComparaSV/1.0 (herramienta personal de comparacion de precios; uso no comercial)'

const ESPERA_MINIMA_MS = 350
const TIMEOUT_POR_DEFECTO_MS = 12_000

/** Próximo instante en que cada host puede recibir una petición. */
const turnoPorHost = new Map()

async function esperarTurno(host) {
  const ahora = Date.now()
  const turno = Math.max(ahora, turnoPorHost.get(host) ?? 0)
  turnoPorHost.set(host, turno + ESPERA_MINIMA_MS)
  const espera = turno - ahora
  if (espera > 0) await new Promise((r) => setTimeout(r, espera))
}

export async function obtenerJson(url, { timeoutMs = TIMEOUT_POR_DEFECTO_MS } = {}) {
  const { host } = new URL(url)
  await esperarTurno(host)

  const control = new AbortController()
  const cronometro = setTimeout(() => control.abort(), timeoutMs)

  try {
    const respuesta = await fetch(url, {
      signal: control.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
        'Accept-Language': 'es-SV,es;q=0.9',
      },
    })

    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`)

    const tipo = respuesta.headers.get('content-type') ?? ''
    if (!tipo.includes('json')) {
      // Varias tiendas responden HTML de error con código 200.
      throw new Error(`respuesta no JSON (${tipo.split(';')[0] || 'sin tipo'})`)
    }

    return await respuesta.json()
  } catch (error) {
    if (error.name === 'AbortError') throw new Error(`tiempo agotado (${timeoutMs} ms)`)
    throw error
  } finally {
    clearTimeout(cronometro)
  }
}
