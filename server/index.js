import express from 'express'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { buscar } from './buscar.js'
import { TIENDAS_PUBLICAS } from './adaptadores/index.js'
import { cantidadEntradas } from './cache.js'

const app = express()
const PUERTO = Number(process.env.PORT) || 3001

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')

app.get('/api/tiendas', (_peticion, respuesta) => {
  respuesta.json({ tiendas: TIENDAS_PUBLICAS })
})

app.get('/api/estado', (_peticion, respuesta) => {
  respuesta.json({ ok: true, tiendas: TIENDAS_PUBLICAS.length, cache: cantidadEntradas() })
})

app.get('/api/buscar', async (peticion, respuesta) => {
  const consulta = String(peticion.query.q ?? '').trim()

  if (consulta.length < 2) {
    return respuesta.status(400).json({ error: 'La consulta debe tener al menos 2 caracteres.' })
  }

  const tiendas = peticion.query.tiendas
    ? String(peticion.query.tiendas).split(',').filter(Boolean)
    : []

  // Tope de 40: es el máximo que aceptan las APIs sin paginar y evita que una
  // consulta muy amplia dispare peticiones enormes a las tiendas.
  const limite = Math.min(Math.max(Number(peticion.query.limite) || 12, 1), 40)

  try {
    respuesta.json(await buscar(consulta, { tiendas, limite }))
  } catch (error) {
    respuesta.status(500).json({ error: error.message })
  }
})

// En producción el mismo proceso sirve la interfaz compilada.
const dist = join(raiz, 'dist')
if (existsSync(dist)) {
  app.use(express.static(dist))
  app.get(/^(?!\/api\/).*/, (_peticion, respuesta) => respuesta.sendFile(join(dist, 'index.html')))
}

app.listen(PUERTO, () => {
  console.log(`API de ComparaSV en http://localhost:${PUERTO}`)
  console.log(`Tiendas registradas: ${TIENDAS_PUBLICAS.map((t) => t.nombre).join(', ')}`)
})
