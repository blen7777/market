import { obtenerJson } from '../lib/http.js'

/**
 * Adaptador para tiendas sobre Shopify (Bebemundo).
 *
 * Usa /search/suggest.json, el endpoint público que alimenta el autocompletado
 * de la propia tienda. Devuelve menos campos que la Storefront API pero no
 * necesita credenciales.
 *
 * Nota: sólo leemos catálogo. El robots.txt de estas tiendas prohíbe
 * expresamente automatizar carrito, pago o checkout, y esta herramienta
 * no lo hace: cada resultado enlaza a la tienda para que compres ahí.
 */
export function adaptadorShopify(tienda) {
  return {
    ...tienda,
    plataforma: 'shopify',

    async buscar(consulta, limite) {
      const url =
        `https://${tienda.host}/search/suggest.json` +
        `?q=${encodeURIComponent(consulta)}` +
        `&resources%5Btype%5D=product&resources%5Blimit%5D=${limite}`

      const datos = await obtenerJson(url)
      const productos = datos?.resources?.results?.products ?? []

      return productos.flatMap((producto) => {
        const precio = Number(producto.price)
        if (!Number.isFinite(precio) || precio <= 0) return []

        const lista = Number(producto.compare_at_price_max)

        return [
          {
            id: `${tienda.id}-${producto.id}`,
            tiendaId: tienda.id,
            nombre: producto.title,
            marca: producto.vendor || null,
            precio,
            precioLista: Number.isFinite(lista) && lista > precio ? lista : null,
            disponible: producto.available !== false,
            imagen: producto.image ?? producto.featured_image?.url ?? null,
            // suggest.json agrega parámetros de rastreo (_pos, _psq) que no aportan.
            url: new URL(producto.url.split('?')[0], `https://${tienda.host}`).href,
            gtin: null,
          },
        ]
      })
    },
  }
}
