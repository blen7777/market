# Compara SV

Comparador de precios de **cualquier producto** entre tiendas de El Salvador, con
datos tomados en vivo de los catálogos de cada tienda.

## Correr

```bash
npm install
npm run dev       # API en :3001 + interfaz en :5173 (o el siguiente libre)
npm start         # compila y sirve todo desde :3001
```

## Por qué hay backend

El navegador no puede consultar otras tiendas: CORS lo bloquea. El backend hace
las consultas, normaliza las respuestas de cada plataforma a una sola forma y
cachea. La interfaz React sólo habla con `/api`.

```
Navegador ──► /api/buscar ──► adaptadores ──► APIs de catálogo de cada tienda
                                  │
                              caché 10 min
```

## Tiendas

| Tienda | Plataforma | Rubro |
|---|---|---|
| Siman | VTEX | Departamental |
| Walmart | VTEX | Supermercado |
| Maxi Despensa | VTEX | Supermercado |
| Despensa de Don Juan | VTEX | Supermercado |
| Bebemundo | Shopify | Bebé |
| Bebélandia | WooCommerce | Bebé |

Todas usan la API pública de catálogo que su propio storefront consume. Ninguna
de esas rutas está desautorizada en el `robots.txt` de su sitio (verificado el
2026-07-29).

Descartadas por ahora: **La Curacao** (Magento con GraphQL deshabilitado, 403),
**SuperSelectos** (API interna no documentada), **Vidrí** (sin API detectable),
**Freund** (Algolia; requiere extraer las claves del bundle).

## Agregar una tienda

Si corre sobre VTEX, Shopify o WooCommerce es una línea en
`server/adaptadores/index.js`:

```js
adaptadorVtex({ id: 'nueva', nombre: 'Nueva', host: 'www.nueva.com.sv', color: '#333', rubro: 'Hogar' })
```

Para detectar la plataforma de un sitio:

```bash
curl -s https://tienda.com.sv/ | grep -o -iE 'vtexassets|cdn\.shopify|woocommerce|Magento' | sort -u
```

Si es otra plataforma, hace falta un adaptador nuevo que exporte
`buscar(consulta, limite)` devolviendo la forma normalizada:

```js
{ id, tiendaId, nombre, marca, precio, precioLista, disponible, imagen, url, gtin }
```

## Decisiones que conviene conocer

**Consulta de respaldo.** Los buscadores de las tiendas tratan varios términos
como AND estricto: `pañales huggies` devuelve 0 en Siman aunque `huggies`
devuelva 4. Cuando una tienda responde vacío, el backend reintenta con la
palabra más distintiva y **lo reporta** en la barra de estado como `≈pañales`.
En una prueba real subió de 12 a 25 resultados.

**Una tienda caída no tumba la búsqueda.** Cada adaptador se consulta en
paralelo y los errores viajan como dato, no como excepción. La barra de estado
muestra por tienda cuántos resultados dio, si falló y si vino de caché — nunca
se presentan resultados parciales como si fueran completos.

**Cortesía con los servidores ajenos.** `server/lib/http.js` se identifica con
un User-Agent honesto, serializa las peticiones por host con 350 ms entre cada
una, corta a los 12 s y cachea 10 minutos (los errores, 1 minuto). Una búsqueda
repetida no vuelve a molestar a la tienda.

**Sólo lectura de catálogo.** No hay carrito, pago ni checkout automatizado: cada
resultado enlaza a la tienda. Varias de estas tiendas lo prohíben expresamente
en su `robots.txt` y no hay razón para acercarse a eso.

**Los filtros no vuelven a consultar la red.** El backend trae los resultados y
el filtrado y ordenamiento pasan en el cliente (`useResultados`). La red sólo se
toca al cambiar el término de búsqueda.

## Límites actuales

- Sin agrupar el mismo producto entre tiendas. Sólo Walmart publica GTIN
  (`productReference: "GTIN-..."`), así que emparejar por código de barras
  cubriría una parte; por nombre sería adivinar. Hoy es una lista plana
  ordenada por precio con la tienda visible en cada tarjeta.
- Ordenar por menor precio en una búsqueda amplia sube los accesorios primero
  (buscar `licuadora` empieza por cuchillas y jarras). Para eso está el filtro
  de precio mínimo.
- La caché es en memoria: se vacía al reiniciar el servidor.
- Sin histórico de precios. Requeriría persistencia y consultas programadas.

## Estructura

```
server/
  index.js                API Express: /api/buscar, /api/tiendas, /api/estado
  buscar.js               Orquesta las tiendas en paralelo + consulta de respaldo
  cache.js                Caché en memoria con TTL
  lib/http.js             fetch con timeout, User-Agent y cortesía por host
  adaptadores/
    index.js              Registro de tiendas
    vtex.js               Siman, Walmart, Maxi Despensa, Don Juan
    shopify.js            Bebemundo
    woocommerce.js        Bebélandia
src/
  api.js                  Cliente del backend
  hooks/useBusqueda.js    Estado de la búsqueda, cancela la petición anterior
  hooks/useResultados.js  Filtrado y ordenamiento en el cliente
  components/             Header, PanelFiltros, GridResultados, TarjetaResultado,
                          EstadoTiendas, ImagenProducto, Etiquetas
```

## Aviso

Los precios se leen de catálogos públicos y pueden estar desactualizados o
diferir del precio en tienda física. Verifica en el sitio de la tienda antes de
comprar. Herramienta de uso personal, sin fines comerciales.
