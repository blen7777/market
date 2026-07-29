import { useCallback, useRef, useState } from 'react'
import { buscarProductos } from '../api.js'

/**
 * Estado de una búsqueda contra el backend.
 *
 * Cancela la petición anterior al lanzar una nueva: si escribes rápido y
 * disparas dos búsquedas, la respuesta lenta de la primera no debe sobrescribir
 * los resultados de la segunda.
 */
export function useBusqueda() {
  const [estado, setEstado] = useState({
    cargando: false,
    error: null,
    datos: null,
    consulta: '',
  })

  const peticionActiva = useRef(null)

  const ejecutar = useCallback(async (consulta, opciones = {}) => {
    const limpia = consulta.trim()
    if (limpia.length < 2) return

    peticionActiva.current?.abort()
    const control = new AbortController()
    peticionActiva.current = control

    setEstado((previo) => ({ ...previo, cargando: true, error: null, consulta: limpia }))

    try {
      const datos = await buscarProductos(limpia, { ...opciones, signal: control.signal })
      setEstado({ cargando: false, error: null, datos, consulta: limpia })
    } catch (error) {
      if (error.name === 'AbortError') return
      setEstado((previo) => ({ ...previo, cargando: false, error: error.message }))
    }
  }, [])

  return { ...estado, ejecutar }
}
