import { useRef, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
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
  const [porEliminar, setPorEliminar] = useState(null);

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
        <div className={`alert ${resultado.errores.length ? 'err' : 'ok'}`} role="status">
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
            onClick={() => setPorEliminar(p)}
          >
            <DeleteIcon />
          </IconButton>
        )}
      />

      {porEliminar && (
        <ConfirmDialog
          title="Eliminar pedido"
          message={`¿Eliminar el pedido ${porEliminar.numero} (${porEliminar.cliente} · ${porEliminar.producto})?`}
          onConfirm={() => deletePedido(porEliminar.id)}
          onClose={() => setPorEliminar(null)}
        />
      )}

      <p className="muted small-text">
        Columnas del archivo: id_pedido, id_cliente, cliente, producto y cantidad. Opcional: piezas_por_caja (50 por defecto).
        Los clientes y productos nuevos se dan de alta desde este archivo.
      </p>
    </Page>
  );
}
