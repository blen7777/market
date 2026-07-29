import { ORDENES } from '../hooks/useResultados.js'

function Seccion({ titulo, children }) {
  return (
    <fieldset className="border-t border-slate-200 py-3 dark:border-slate-700">
      <legend className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
        {titulo}
      </legend>
      {children}
    </fieldset>
  )
}

const claseCasilla = 'size-4 cursor-pointer rounded accent-sky-600'
const claseNumero =
  'w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white'

export default function PanelFiltros({ filtros, setFiltros, tiendas, conteoPorTienda, onLimpiar }) {
  const alternarTienda = (id) =>
    setFiltros((f) => ({
      ...f,
      tiendas: f.tiendas.includes(id)
        ? f.tiendas.filter((t) => t !== id)
        : [...f.tiendas, id],
    }))

  const activos =
    filtros.tiendas.length +
    (filtros.precioMin ? 1 : 0) +
    (filtros.precioMax ? 1 : 0) +
    (filtros.soloDisponibles ? 1 : 0) +
    (filtros.soloDescuento ? 1 : 0)

  return (
    <div>
      <div className="flex items-center justify-between pb-2">
        <h2 className="font-bold text-slate-900 dark:text-white">Filtros</h2>
        {activos > 0 && (
          <button
            type="button"
            onClick={onLimpiar}
            className="cursor-pointer text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
          >
            Limpiar
          </button>
        )}
      </div>

      <Seccion titulo="Ordenar por">
        <select
          value={filtros.orden}
          onChange={(e) => setFiltros((f) => ({ ...f, orden: e.target.value }))}
          className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-medium text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
        >
          {ORDENES.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nombre}
            </option>
          ))}
        </select>
      </Seccion>

      <Seccion titulo="Precio (USD)">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="mín"
            value={filtros.precioMin}
            onChange={(e) => setFiltros((f) => ({ ...f, precioMin: e.target.value }))}
            aria-label="Precio mínimo"
            className={claseNumero}
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="máx"
            value={filtros.precioMax}
            onChange={(e) => setFiltros((f) => ({ ...f, precioMax: e.target.value }))}
            aria-label="Precio máximo"
            className={claseNumero}
          />
        </div>
      </Seccion>

      <Seccion titulo="Tienda">
        <div className="space-y-1.5">
          {tiendas.map((t) => {
            const cantidad = conteoPorTienda[t.id] ?? 0
            return (
              <label
                key={t.id}
                className={`flex cursor-pointer items-center gap-2 text-sm ${
                  cantidad === 0
                    ? 'text-slate-400 dark:text-slate-500'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={filtros.tiendas.includes(t.id)}
                  onChange={() => alternarTienda(t.id)}
                  className={claseCasilla}
                />
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: t.color }}
                />
                <span className="flex-1 truncate">{t.nombre}</span>
                <span className="text-xs text-slate-400">{cantidad}</span>
              </label>
            )
          })}
        </div>
      </Seccion>

      <Seccion titulo="Disponibilidad">
        <div className="space-y-1.5">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filtros.soloDisponibles}
              onChange={() =>
                setFiltros((f) => ({ ...f, soloDisponibles: !f.soloDisponibles }))
              }
              className={claseCasilla}
            />
            Sólo con existencias
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filtros.soloDescuento}
              onChange={() => setFiltros((f) => ({ ...f, soloDescuento: !f.soloDescuento }))}
              className={claseCasilla}
            />
            Sólo con descuento
          </label>
        </div>
      </Seccion>
    </div>
  )
}
