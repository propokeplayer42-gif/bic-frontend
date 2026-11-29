import { useState } from 'react';

/**
 * RF-04 / RF-08: cliente -> pedido -> producto en cascada.
 * `lines` son las líneas de pedido disponibles; `value` es el id de la línea elegida.
 * Usa `key` desde el padre para reiniciarlo.
 */
export default function PedidoSelector({ lines, value, onChange }) {
  const actual = lines.find((l) => l.id === value);
  const [cliente, setCliente] = useState(actual?.cliente ?? '');
  const [numero, setNumero] = useState(actual?.numero ?? '');

  const clientes = [...new Set(lines.map((l) => l.cliente))].sort();
  const numeros = [...new Set(lines.filter((l) => l.cliente === cliente).map((l) => l.numero))];
  const productos = lines.filter((l) => l.cliente === cliente && l.numero === numero);

  return (
    <>
      <label className="field">
        <span>Cliente</span>
        <select
          value={cliente}
          onChange={(e) => {
            setCliente(e.target.value);
            setNumero('');
            onChange(null);
          }}
        >
          <option value="">Selecciona un cliente…</option>
          {clientes.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Pedido</span>
        <select
          value={numero}
          disabled={!cliente}
          onChange={(e) => {
            setNumero(e.target.value);
            onChange(null);
          }}
        >
          <option value="">Selecciona un pedido…</option>
          {numeros.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Producto</span>
        <select value={value ?? ''} disabled={!numero} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Selecciona un producto…</option>
          {productos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.producto}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
