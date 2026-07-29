const FORMATO_USD = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' })

export const usd = (n) => FORMATO_USD.format(n)

export const porcentajeDescuento = (producto) =>
  producto.precioLista && producto.precioLista > producto.precio
    ? Math.round((1 - producto.precio / producto.precioLista) * 100)
    : 0

export const horaCorta = (iso) =>
  new Date(iso).toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' })
