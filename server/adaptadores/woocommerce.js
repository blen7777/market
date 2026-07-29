import { obtenerJson } from '../lib/http.js'

/**
 * Adaptador para tiendas sobre WooCommerce (Bebélandia).
 *
 * Usa la Store API pública: /wp-json/wc/store/products
 */

/** Woo entrega los precios en la unidad mínima: "17999" con minor_unit 2 = $179.99 */
function aDolares(valor, unidadMinima) {
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return NaN
  return numero / 10 ** (unidadMinima ?? 2)
}

export function adaptadorWoocommerce(tienda) {
  return {
    ...tienda,
    plataforma: 'woocommerce',

    async buscar(consulta, limite) {
      const url =
        `https://${tienda.host}/wp-json/wc/store/products` +
        `?search=${encodeURIComponent(consulta)}&per_page=${limite}`

      const datos = await obtenerJson(url)
      if (!Array.isArray(datos)) return []

      const productos = datos.flatMap((producto) => {
        const minima = producto.prices?.currency_minor_unit
        const precio = aDolares(producto.prices?.price, minima)
        if (!Number.isFinite(precio) || precio <= 0) return []

        const regular = aDolares(producto.prices?.regular_price, minima)

        return [
          {
            id: `${tienda.id}-${producto.id}`,
            tiendaId: tienda.id,
            nombre: producto.name,
            marca: null,
            precio,
            precioLista: Number.isFinite(regular) && regular > precio ? regular : null,
            disponible: producto.is_in_stock !== false,
            imagen: producto.images?.[0]?.src ?? null,
            url: producto.permalink,
            gtin: null,
          },
        ]
      })

      // Esta tienda publica cada variante como producto suelto con el mismo
      // nombre, así que un resultado saldría repetido. Dejamos la más barata.
      const porNombre = new Map()
      for (const producto of productos) {
        const clave = producto.nombre.trim().toLowerCase()
        const previo = porNombre.get(clave)
        if (!previo || producto.precio < previo.precio) porNombre.set(clave, producto)
      }

      return [...porNombre.values()]
    },
  }
}
