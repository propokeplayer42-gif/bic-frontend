import { useState } from 'react';
import DataTable from './DataTable.jsx';
import { DeleteIcon, EditIcon, IconButton, PrintIcon, ViewIcon } from './Icons.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import Modal from './Modal.jsx';
import PdfViewer from './PdfViewer.jsx';
import PedidoSelector from './PedidoSelector.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { downloadLabelPdf, labelPdfUrl, printPdfUrl } from '../services/pdf.js';
import { capitalizar, enTurno, fmtFecha } from '../utils/format.js';

/**
 * Tabla de etiquetas compartida por Reimpresiones (operador) y Etiquetas (admin).
 * RF-09/10/17/18: listar, imprimir/reimprimir, ver, editar y (solo operador) eliminar.
 */
export default function LabelsTable({ allowDelete = false, printLabel = 'Imprimir' }) {
  const { user } = useAuth();
  const { etiquetasView, pedidosView, updateEtiqueta, deleteEtiqueta, registrarReimpresion } = useData();
  const [ver, setVer] = useState(null);
  const [editar, setEditar] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);

  const columns = [
    { key: 'id', label: 'ID etiqueta' },
    { key: 'pedido', label: 'Pedido' },
    { key: 'cliente', label: 'Cliente' },
    { key: 'producto', label: 'Producto', render: (r) => capitalizar(r.producto) },
    { key: 'caja', label: 'Caja' },
    { key: 'piezas', label: 'Piezas' },
    { key: 'fecha', label: 'Fecha', text: (r) => fmtFecha(r.fecha) },
    { key: 'operador', label: 'Operador' },
  ];

  const imprimir = (e) => {
    printPdfUrl(labelPdfUrl(e));
    registrarReimpresion(e.id).catch(() => {}); // RF-21: queda en la bitácora
  };

  return (
    <>
      <DataTable
        columns={columns}
        rows={etiquetasView}
        empty="Aún no hay etiquetas generadas"
        actions={(e) => (
          <>
            <IconButton title={printLabel} onClick={() => imprimir(e)}><PrintIcon /></IconButton>
            <IconButton title="Editar" tone="blue" onClick={() => setEditar(e)}><EditIcon /></IconButton>
            <IconButton title="Ver" onClick={() => setVer(e)}><ViewIcon /></IconButton>
            {allowDelete && enTurno(e, user) && (
              <IconButton title="Eliminar" tone="red" onClick={() => setPorEliminar(e)}><DeleteIcon /></IconButton>
            )}
          </>
        )}
      />

      {ver && (
        <Modal title={`Etiqueta ${ver.id}`} onClose={() => setVer(null)} wide>
          <PdfViewer label={ver} />
          <div className="row end">
            <button className="btn ghost" onClick={() => downloadLabelPdf(ver)}>Descargar PDF</button>
            <button className="btn" onClick={() => imprimir(ver)}>{printLabel}</button>
          </div>
        </Modal>
      )}

      {porEliminar && (
        <ConfirmDialog
          title="Eliminar etiqueta"
          message={`¿Eliminar la etiqueta ${porEliminar.id} (pedido ${porEliminar.pedido}, caja ${porEliminar.caja})? Quedará registrado en el historial.`}
          onConfirm={() => deleteEtiqueta(porEliminar.id)}
          onClose={() => setPorEliminar(null)}
        />
      )}

      {editar && (
        <EditarModal
          etiqueta={editar}
          lines={pedidosView.filter((p) => p.estatus !== 'Terminado' || p.id === editar.pedidoId)}
          onClose={() => setEditar(null)}
          onSave={(pedidoId) => updateEtiqueta(editar.id, pedidoId)}
        />
      )}
    </>
  );
}

function EditarModal({ etiqueta, lines, onClose, onSave }) {
  const [pedidoId, setPedidoId] = useState(etiqueta.pedidoId);
  const [error, setError] = useState('');

  const guardar = async () => {
    if (!pedidoId) return setError('Selecciona cliente, pedido y producto.');
    try {
      await onSave(pedidoId);
      onClose();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Modal title={`Editar etiqueta ${etiqueta.id}`} onClose={onClose}>
      <PedidoSelector lines={lines} value={pedidoId} onChange={setPedidoId} />
      <p className="muted small-text">
        Si cambias el pedido o el producto, la caja y las piezas se vuelven a asignar en automático.
      </p>
      {error && <p className="alert err" role="alert">{error}</p>}
      <div className="row end">
        <button className="btn ghost" onClick={onClose}>Cancelar</button>
        <button className="btn" onClick={guardar}>Guardar cambios</button>
      </div>
    </Modal>
  );
}
