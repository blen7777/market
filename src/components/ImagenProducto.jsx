import { useState } from 'react'

/**
 * Foto real del producto, tomada del catálogo de la tienda.
 *
 * Algunas tiendas bloquean el enlace directo a sus imágenes o devuelven rutas
 * muertas, así que cualquier fallo de carga cae a un marcador neutro en vez de
 * dejar el hueco roto.
 */
export default function ImagenProducto({ producto, className = '' }) {
  const [fallo, setFalló] = useState(false)

  if (!producto.imagen || fallo) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-3xl text-slate-300 dark:bg-slate-800 dark:text-slate-600 ${className}`}
        aria-hidden="true"
      >
        🛍
      </div>
    )
  }

  return (
    <img
      src={producto.imagen}
      alt={producto.nombre}
      loading="lazy"
      onError={() => setFalló(true)}
      className={`bg-white object-contain ${className}`}
    />
  )
}
