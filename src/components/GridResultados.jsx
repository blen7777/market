import TarjetaResultado from './TarjetaResultado.jsx'

export default function GridResultados({ productos, tiendasPorId, idMasBarato }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {productos.map((p) => (
        <TarjetaResultado
          key={p.id}
          producto={p}
          tienda={tiendasPorId[p.tiendaId]}
          esMasBarato={p.id === idMasBarato}
        />
      ))}
    </ul>
  )
}
