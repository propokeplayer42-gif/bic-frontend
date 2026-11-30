import { useRef, useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../context/DataContext.jsx';
import { descargarPlantillaPedidos, leerPedidosArchivo } from '../services/excel.js';
import { capitalizar, fmtFecha } from '../utils/format.js';

const claseEstatus = { 'No iniciado': 'gray', Progreso: 'amber', Terminado: 'green' };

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

  const columns = [
    { key: 'numero', label: 'Pedido' },
    { key: 'cliente', label: 'Cliente' },
    { key: 'producto', label: 'Producto', render: (r) => capitalizar(r.producto) },
    { key: 'cantidad', label: 'Cantidad' },
    { key: 'piezasPorCaja', label: 'Piezas/caja' },
    { key: 'totalCajas', label: 'Cajas necesarias' },
    { key: 'cajasGeneradas', label: 'Cajas generadas' },
    { key: 'fecha', label: 'Fecha', text: (r) => fmtFecha(r.fecha) },
    {
      key: 'avance',
      label: 'Avance',
      render: (r) => (
        <div className="mini-progress">
          <div className="bar"><div style={{ width: `${r.avance}%` }} /></div>
          <span>{r.avance}%</span>
        </div>
      ),
    },
    {
      key: 'estatus',
      label: 'Estatus',
      render: (r) => <span className={`badge ${claseEstatus[r.estatus]}`}>{r.estatus}</span>,
    },
  ];

  return (
    <>
      <div className="row between">
        <h2>Pedidos</h2>
        <div className="row">
          <button className="btn ghost" onClick={descargarPlantillaPedidos}>Descargar plantilla</button>
          <button className="btn" onClick={() => inputRef.current.click()}>Importar Excel / CSV</button>
          <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={importar} />
        </div>
      </div>

      {resultado && (
        <div className={`alert ${resultado.errores.length ? 'err' : 'ok'}`}>
          <strong>
            Importación: {resultado.agregados} pedido(s) agregado(s)
            {resultado.omitidos ? `, ${resultado.omitidos} omitido(s) por duplicado` : ''}.
          </strong>
          {resultado.errores.length > 0 && (
            <ul>{resultado.errores.slice(0, 8).map((m) => <li key={m}>{m}</li>)}</ul>
          )}
          <button className="icon-btn" onClick={() => setResultado(null)}>✕</button>
        </div>
      )}

      <p className="muted small-text">
        Columnas esperadas: pedido, cliente, producto, cantidad y piezas_por_caja (opcional, por defecto 50).
        Los clientes y productos nuevos se dan de alta desde este archivo.
      </p>

      <DataTable
        columns={columns}
        rows={pedidosView}
        empty="Aún no hay pedidos. Importa un archivo."
        actions={(p) => (
          <button
            className="btn small danger"
            disabled={p.estatus !== 'No iniciado'}
            title={p.estatus !== 'No iniciado' ? 'Solo se eliminan pedidos no iniciados' : ''}
            onClick={() => eliminar(p)}
          >
            Eliminar
          </button>
        )}
      />
    </>
  );
}
