import { useState } from 'react'

export default function Header({ consultaInicial, onBuscar, cargando, onAbrirFiltros }) {
  const [texto, setTexto] = useState(consultaInicial ?? '')

  const enviar = (e) => {
    e.preventDefault()
    onBuscar(texto)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <span className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          <span aria-hidden="true">🏷️</span>
          <span className="hidden sm:inline">
            Compara <span className="text-sky-600 dark:text-sky-400">SV</span>
          </span>
        </span>

        <form onSubmit={enviar} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <input
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Buscar cualquier producto: pañales, licuadora, arroz, tenis..."
              aria-label="Buscar productos"
              autoFocus
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={cargando || texto.trim().length < 2}
            className="shrink-0 cursor-pointer rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cargando ? 'Buscando…' : 'Buscar'}
          </button>
        </form>

        <button
          type="button"
          onClick={onAbrirFiltros}
          className="shrink-0 cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Filtros
        </button>
      </div>
    </header>
  )
}
