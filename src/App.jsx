import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import PanelFiltros from './components/PanelFiltros.jsx'
import GridResultados from './components/GridResultados.jsx'
import EstadoTiendas from './components/EstadoTiendas.jsx'
import { useBusqueda } from './hooks/useBusqueda.js'
import { FILTROS_INICIALES, useResultados } from './hooks/useResultados.js'
import { obtenerTiendas } from './api.js'
import { horaCorta, usd } from './lib/formato.js'

const SUGERENCIAS = [
  'pañales',
  'leche en polvo',
  'licuadora',
  'arroz',
  'shampoo',
  'tenis',
  'cuna',
  'televisor',
]

export default function App() {
  const { cargando, error, datos, consulta, ejecutar } = useBusqueda()
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [tiendas, setTiendas] = useState([])
  const [errorTiendas, setErrorTiendas] = useState(null)
  const [panelMovilAbierto, setPanelMovilAbierto] = useState(false)

  useEffect(() => {
    obtenerTiendas()
      .then(setTiendas)
      .catch(() => setErrorTiendas('No se pudo contactar el backend. ¿Está corriendo en el puerto 3001?'))
  }, [])

  const tiendasPorId = useMemo(
    () => Object.fromEntries(tiendas.map((t) => [t.id, t])),
    [tiendas],
  )

  const { productos, conteoPorTienda, idMasBarato } = useResultados(datos, filtros)

  const buscar = (texto) => {
    setPanelMovilAbierto(false)
    ejecutar(texto, { limite: 16 })
  }

  const panel = (
    <PanelFiltros
      filtros={filtros}
      setFiltros={setFiltros}
      tiendas={tiendas}
      conteoPorTienda={conteoPorTienda}
      onLimpiar={() => setFiltros(FILTROS_INICIALES)}
    />
  )

  const rangoPrecios =
    productos.length > 1
      ? `${usd(Math.min(...productos.map((p) => p.precio)))} – ${usd(Math.max(...productos.map((p) => p.precio)))}`
      : null

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header
        consultaInicial={consulta}
        onBuscar={buscar}
        cargando={cargando}
        onAbrirFiltros={() => setPanelMovilAbierto(true)}
      />

      <div className="mx-auto max-w-7xl px-4 py-6">
        {errorTiendas && (
          <p className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            {errorTiendas}
          </p>
        )}

        {/* Pantalla inicial: sin búsqueda todavía */}
        {!datos && !cargando && !error && (
          <div className="py-10 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Compara precios reales en tiendas de El Salvador
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 dark:text-slate-400">
              Una búsqueda consulta {tiendas.length || 6} tiendas a la vez y ordena todo por
              precio. Los datos vienen de los catálogos en vivo de cada tienda.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {SUGERENCIAS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => buscar(s)}
                  className="cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-500"
                >
                  {s}
                </button>
              ))}
            </div>
            {tiendas.length > 0 && (
              <ul className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                {tiendas.map((t) => (
                  <li key={t.id} className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ background: t.color }}
                    />
                    {t.nombre}
                    <span className="text-slate-400 dark:text-slate-600">· {t.rubro}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
            {error}
          </p>
        )}

        {datos && (
          <div className="flex gap-6">
            <aside className="hidden w-56 shrink-0 lg:block">
              <div className="sticky top-20">{panel}</div>
            </aside>

            <main className="min-w-0 flex-1">
              <div className="mb-4 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-white">{productos.length}</strong>{' '}
                    {productos.length === 1 ? 'resultado' : 'resultados'} para{' '}
                    <strong className="text-slate-900 dark:text-white">“{datos.consulta}”</strong>
                    {rangoPrecios && <span className="text-slate-400"> · {rangoPrecios}</span>}
                  </p>
                  <p className="text-xs text-slate-400">
                    consultado {horaCorta(datos.consultadoEn)}
                  </p>
                </div>

                <EstadoTiendas tiendas={datos.tiendas} consulta={datos.consulta} />
              </div>

              {cargando ? (
                <p className="py-16 text-center text-sm text-slate-500">Consultando tiendas…</p>
              ) : productos.length ? (
                <GridResultados
                  productos={productos}
                  tiendasPorId={tiendasPorId}
                  idMasBarato={idMasBarato}
                />
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Ningún resultado pasa los filtros
                  </p>
                  <button
                    type="button"
                    onClick={() => setFiltros(FILTROS_INICIALES)}
                    className="mt-3 cursor-pointer rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}
            </main>
          </div>
        )}
      </div>

      {panelMovilAbierto && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
          onClick={() => setPanelMovilAbierto(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtros"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[85%] max-w-xs overflow-y-auto bg-white p-4 dark:bg-slate-900"
          >
            {panel}
            <button
              type="button"
              onClick={() => setPanelMovilAbierto(false)}
              className="mt-4 w-full cursor-pointer rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
            >
              Ver {productos.length} {productos.length === 1 ? 'resultado' : 'resultados'}
            </button>
          </div>
        </div>
      )}

      <footer className="border-t border-slate-200 px-4 py-6 text-center text-xs text-slate-400 dark:border-slate-800">
        Compara SV · Precios tomados de los catálogos públicos de cada tienda. Verifica siempre
        en el sitio de la tienda antes de comprar.
      </footer>
    </div>
  )
}
