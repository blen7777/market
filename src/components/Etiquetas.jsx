/** Nombre de tienda con su color, para reconocerla de un vistazo. */
export function EtiquetaTienda({ tienda, className = '' }) {
  if (!tienda) return null

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-bold ${className}`}
      style={{ color: tienda.color }}
    >
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ background: tienda.color }}
      />
      {tienda.nombre}
    </span>
  )
}

export function EtiquetaDescuento({ porcentaje }) {
  return (
    <span className="inline-flex items-center rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
      -{porcentaje}%
    </span>
  )
}

export function EtiquetaAgotado() {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
      Agotado
    </span>
  )
}
