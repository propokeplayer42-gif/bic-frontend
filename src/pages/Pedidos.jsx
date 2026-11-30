import { useRef, useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import { DeleteIcon, IconButton } from '../components/Icons.jsx';
import Page from '../components/Page.jsx';
import { useData } from '../context/DataContext.jsx';
import { descargarPlantillaPedidos, leerPedidosArchivo } from '../services/excel.js';
import { fmtFecha } from '../utils/format.js';

const claseEstatus = { 'No iniciado': '', Progreso: 'amber', Terminado: 'green' };

const columns = [
  { key: 'numero', label: 'Pedido' },
  { key: 'cantidad', label: 'cantidad / producto', text: (r) => `${r.cantidad} ${r.producto}` },
  { key: 'cliente', label: 'cliente' },
  { key: 'fecha', label: 'fecha', text: (r) => fmtFecha(r.fecha) },
  { key: 'cajas', label: 'cajas', accessor: (r) => r.cajasGeneradas, text: (r) => `${r.cajasGeneradas} de ${r.totalCajas}` },
  {
    key: 'avance',
    label: 'avance',
    render: (r) => (
      <div className="mini-progress">
        <div className="bar"><div style={{ width: `${r.avance}%` }} /></div>
        <span>{r.avance}%</span>
      </div>
    ),
  },
  { key: 'estatus', label: 'estatus', render: (r) => <span className={`chip ${claseEstatus[r.estatus]}`}>{r.estatus}</span> },
];

/** RF-12 a RF-15, RF-22 */
export default function Pedidos() {
  const { pedidosView, importPedidos, deletePedido } = useData();
  const inputRef = useRef(null);
  const [resultado, setResultado] = useState(null);

  const importar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ''; // permite volver a elegir el mismo archivo
    try {
      const filas = await leerPedidosArchivo(file);
      setResultado(await importPedidos(filas));
    } catch (err) {
      setResultado({ agregados: 0, omitidos: 0, errores: [err.message || 'No se pudo leer el archivo. Usa un Excel (.xlsx) o CSV válido.'] });
    }
  };

  const eliminar = async (p) => {
    if (!window.confirm(`¿Eliminar el pedido ${p.numero} (${p.cliente} · ${p.producto})?`)) return;
    try {
      await deletePedido(p.id);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Page
      title="Pedidos"
      actions={
        <>
          <button className="btn ghost" onClick={descargarPlantillaPedidos}>Descargar plantilla</button>
          <button className="btn" onClick={() => inputRef.current.click()}>Importar pedidos</button>
          <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={importar} />
        </>
      }
    >
      {resultado && (
        <div className={`alert ${resultado.errores.length ? 'err' : 'ok'}`}>
          <strong>
            Importación: {resultado.agregados} pedido(s) agregado(s)
            {resultado.omitidos ? `, ${resultado.omitidos} omitido(s) por duplicado` : ''}.
          </strong>
          {resultado.errores.length > 0 && (
            <ul>{resultado.errores.slice(0, 8).map((m) => <li key={m}>{m}</li>)}</ul>
          )}
          <button className="icon-btn" onClick={() => setResultado(null)} aria-label="Cerrar">✕</button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={pedidosView}
        empty="Aún no hay pedidos. Importa un archivo Excel o CSV."
        actions={(p) => (
          <IconButton
            title={p.estatus === 'No iniciado' ? 'Eliminar' : 'Solo se eliminan pedidos no iniciados'}
            tone="red"
            disabled={p.estatus !== 'No iniciado'}
            onClick={() => eliminar(p)}
          >
            <DeleteIcon />
          </IconButton>
        )}
      />

      <p className="muted small-text">
        Columnas del archivo: pedido, cliente, producto, cantidad y piezas_por_caja (opcional, 50 por defecto).
        Los clientes y productos nuevos se dan de alta desde este archivo.
      </p>
    </Page>
  );
}
