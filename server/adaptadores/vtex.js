import { obtenerJson } from '../lib/http.js'

/**
 * Adaptador para tiendas sobre VTEX (Siman, Walmart SV, Maxi Despensa,
 * La Despensa de Don Juan).
 *
 * Usa la API pública de catálogo que la propia tienda consume desde su
 * storefront: /api/catalog_system/pub/products/search
 */

/**
 * En VTEX un producto agrupa varios SKUs y cada SKU varios vendedores.
 * Nos interesa la oferta más barata que además tenga existencias.
 */
function mejorOferta(producto) {
  const candidatas = (producto.items ?? []).flatMap((item) =>
    (item.sellers ?? [])
      .map((vendedor) => ({ item, oferta: vendedor.commertialOffer }))
      .filter((c) => c.oferta && c.oferta.Price > 0),
  )

  if (!candidatas.length) return null

  const conStock = candidatas.filter((c) => c.oferta.AvailableQuantity > 0)
  const elegibles = conStock.length ? conStock : candidatas

  return elegibles.reduce((a, b) => (b.oferta.Price < a.oferta.Price ? b : a))
}

/** Walmart publica el código de barras como "GTIN-0081537307022". */
function extraerGtin(referencia) {
  return typeof referencia === 'string' && referencia.startsWith('GTIN-')
    ? referencia.slice(5)
    : null
}

export function adaptadorVtex(tienda) {
  return {
    ...tienda,
    plataforma: 'vtex',

    async buscar(consulta, limite) {
      const url =
        `https://${tienda.host}/api/catalog_system/pub/products/search` +
        `?ft=${encodeURIComponent(consulta)}&_from=0&_to=${limite - 1}`

      const datos = await obtenerJson(url)
      if (!Array.isArray(datos)) return []

      return datos.flatMap((producto) => {
        const mejor = mejorOferta(producto)
        if (!mejor) return []

        const { oferta, item } = mejor
        return [
          {
            id: `${tienda.id}-${producto.productId}`,
            tiendaId: tienda.id,
            nombre: producto.productName,
            marca: producto.brand || null,
            precio: oferta.Price,
            precioLista: oferta.ListPrice > oferta.Price ? oferta.ListPrice : null,
            disponible: oferta.AvailableQuantity > 0,
            imagen: item.images?.[0]?.imageUrl ?? null,
            url: `https://${tienda.host}/${producto.linkText}/p`,
            gtin: extraerGtin(producto.productReference),
          },
        ]
      })
    },
  }
}
