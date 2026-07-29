import ImagenProducto from './ImagenProducto.jsx'
import { EtiquetaAgotado, EtiquetaDescuento, EtiquetaTienda } from './Etiquetas.jsx'
import { porcentajeDescuento, usd } from '../lib/formato.js'

export default function TarjetaResultado({ producto, tienda, esMasBarato }) {
  const descuento = porcentajeDescuento(producto)

  return (
    <li>
      <a
        href={producto.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`group flex h-full flex-col overflow-hidden rounded-xl border bg-white transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-slate-900 ${
          esMasBarato
            ? 'border-emerald-500 ring-1 ring-emerald-500'
            : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
        }`}
      >
        <div className="relative">
          <ImagenProducto producto={producto} className="aspect-square w-full" />
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {esMasBarato && (
              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                Más barato
              </span>
            )}
            {descuento > 0 && <EtiquetaDescuento porcentaje={descuento} />}
            {!producto.disponible && <EtiquetaAgotado />}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <EtiquetaTienda tienda={tienda} />

          <h3 className="line-clamp-3 text-sm leading-snug font-semibold text-slate-900 dark:text-slate-100">
            {producto.nombre}
          </h3>

          {producto.marca && (
            <p className="text-[11px] tracking-wide text-slate-400 uppercase dark:text-slate-500">
              {producto.marca}
            </p>
          )}

          <div className="mt-auto pt-2">
            <p className="flex flex-wrap items-baseline gap-2">
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {usd(producto.precio)}
              </span>
              {producto.precioLista && (
                <span className="text-xs text-slate-400 line-through dark:text-slate-500">
                  {usd(producto.precioLista)}
                </span>
              )}
            </p>
            <p className="pt-1 text-xs text-sky-700 group-hover:underline dark:text-sky-400">
              Ver en {tienda?.nombre ?? 'la tienda'} →
            </p>
          </div>
        </div>
      </a>
    </li>
  )
}
