import { adaptadorVtex } from './vtex.js'
import { adaptadorShopify } from './shopify.js'
import { adaptadorWoocommerce } from './woocommerce.js'

/**
 * Registro de tiendas. Agregar una tienda es una línea si ya corre sobre una
 * plataforma soportada; si no, hace falta un adaptador nuevo en esta carpeta.
 *
 * Verificado el 2026-07-29: las cuatro plataformas responden con precios reales
 * y ninguna de estas rutas está desautorizada en el robots.txt de su sitio.
 */
export const TIENDAS = [
  adaptadorVtex({
    id: 'siman',
    nombre: 'Siman',
    host: 'sv.siman.com',
    color: '#475569',
    rubro: 'Departamental',
  }),
  adaptadorVtex({
    id: 'walmart',
    nombre: 'Walmart',
    host: 'www.walmart.com.sv',
    color: '#1d4ed8',
    rubro: 'Supermercado',
  }),
  adaptadorVtex({
    id: 'maxidespensa',
    nombre: 'Maxi Despensa',
    host: 'www.maxidespensa.com.sv',
    color: '#c2410c',
    rubro: 'Supermercado',
  }),
  adaptadorVtex({
    id: 'dondonjuan',
    nombre: 'Despensa de Don Juan',
    host: 'www.ladespensadedonjuan.com.sv',
    color: '#15803d',
    rubro: 'Supermercado',
  }),
  adaptadorShopify({
    id: 'bebemundo',
    nombre: 'Bebemundo',
    host: 'bebemundo.com.sv',
    color: '#0284c7',
    rubro: 'Bebé',
  }),
  adaptadorWoocommerce({
    id: 'bebelandia',
    nombre: 'Bebélandia',
    host: 'bebelandiasv.com',
    color: '#e11d48',
    rubro: 'Bebé',
  }),
]

/** Lo que expone la API al cliente: sin las funciones del adaptador. */
export const TIENDAS_PUBLICAS = TIENDAS.map(({ id, nombre, color, rubro, plataforma, host }) => ({
  id,
  nombre,
  color,
  rubro,
  plataforma,
  host,
}))
