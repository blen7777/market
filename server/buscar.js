import { TIENDAS } from './adaptadores/index.js'
import { guardar, leer } from './cache.js'

/** Palabras demasiado genéricas para servir como término de respaldo. */
const PALABRAS_VACIAS = new Set([
  'de', 'del', 'al', 'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
  'para', 'con', 'sin', 'por', 'y', 'o', 'en', 'a',
])

/**
 * Los buscadores de las tiendas tratan varios términos como AND estricto:
 * "pañales huggies" devuelve cero en Siman aunque "huggies" devuelva cuatro.
 * Cuando eso pasa reintentamos con la palabra más distintiva —normalmente la
 * marca o el sustantivo— que es la más larga que no sea palabra vacía.
 */
function consultaDeRespaldo(consulta) {
  const palabras = consulta
    .split(/\s+/)
    .filter((p) => p.length > 2 && !PALABRAS_VACIAS.has(p.toLowerCase()))

  if (palabras.length < 2) return null

  return palabras.reduce((a, b) => (b.length > a.length ? b : a))
}

/**
 * Consulta una tienda y nunca lanza: si falla, devuelve el error como dato.
 *
 * Es deliberado. Con 6 tiendas en paralelo, que una se caiga no puede tumbar
 * la búsqueda entera, y el cliente tiene que poder mostrar "Siman no respondió"
 * en vez de presentar resultados incompletos como si fueran todos.
 */
async function buscarEnTienda(tienda, consulta, limite) {
  const clave = `${tienda.id}|${limite}|${consulta.toLowerCase()}`

  const cacheada = leer(clave)
  if (cacheada) return { ...cacheada, cache: true }

  const inicio = Date.now()

  try {
    let productos = await tienda.buscar(consulta, limite)
    let consultaUsada = consulta

    if (!productos.length) {
      const respaldo = consultaDeRespaldo(consulta)
      if (respaldo) {
        productos = await tienda.buscar(respaldo, limite)
        // Sólo lo declaramos si el respaldo realmente aportó algo.
        if (productos.length) consultaUsada = respaldo
      }
    }

    const resultado = {
      estado: 'ok',
      productos,
      ms: Date.now() - inicio,
      error: null,
      consultaUsada,
    }
    guardar(clave, resultado)
    return { ...resultado, cache: false }
  } catch (error) {
    const resultado = {
      estado: 'error',
      productos: [],
      ms: Date.now() - inicio,
      error: error.message,
      consultaUsada: consulta,
    }
    guardar(clave, resultado, { esError: true })
    return { ...resultado, cache: false }
  }
}

export async function buscar(consulta, { tiendas = [], limite = 12 } = {}) {
  const seleccionadas = tiendas.length
    ? TIENDAS.filter((t) => tiendas.includes(t.id))
    : TIENDAS

  const respuestas = await Promise.all(
    seleccionadas.map((t) => buscarEnTienda(t, consulta, limite)),
  )

  const productos = respuestas
    .flatMap((r) => r.productos)
    .sort((a, b) => a.precio - b.precio)

  const estadoTiendas = seleccionadas.map((tienda, i) => ({
    id: tienda.id,
    nombre: tienda.nombre,
    estado: respuestas[i].estado,
    cantidad: respuestas[i].productos.length,
    ms: respuestas[i].ms,
    cache: respuestas[i].cache,
    error: respuestas[i].error,
    // Distinto de la consulta original cuando hizo falta el respaldo.
    consultaUsada: respuestas[i].consultaUsada,
  }))

  return {
    consulta,
    total: productos.length,
    consultadoEn: new Date().toISOString(),
    productos,
    tiendas: estadoTiendas,
  }
}
