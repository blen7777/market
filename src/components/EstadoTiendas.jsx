/**
 * Estado de cada tienda en la última búsqueda.
 *
 * No es adorno: si una tienda fallo o tuvo que usar un término de respaldo,
 * tienes que saberlo, porque cambia qué tan completa es la comparación que
 * estás viendo.
 */
export default function EstadoTiendas({ tiendas, consulta }) {
  return (
    <ul className="flex flex-wrap gap-2 text-xs">
      {tiendas.map((t) => {
        const conRespaldo = t.consultaUsada && t.consultaUsada !== consulta
        const fallo = t.estado === 'error'

        return (
          <li
            key={t.id}
            title={
              fallo
                ? `Error: ${t.error}`
                : conRespaldo
                  ? `Sin resultados para "${consulta}"; se buscó "${t.consultaUsada}"`
                  : `${t.ms} ms${t.cache ? ' (desde caché)' : ''}`
            }
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              fallo
                ? 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
                : t.cantidad === 0
                  ? 'border-slate-200 text-slate-400 dark:border-slate-700 dark:text-slate-500'
                  : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <span className="font-semibold">{t.nombre}</span>
            <span>{fallo ? 'sin respuesta' : t.cantidad}</span>
            {conRespaldo && (
              <span
                className="font-semibold text-amber-700 dark:text-amber-400"
                aria-label={`término de respaldo: ${t.consultaUsada}`}
              >
                ≈{t.consultaUsada}
              </span>
            )}
            {t.cache && !fallo && (
              <span className="text-slate-400" title="Servido desde caché">
                ⌚
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
