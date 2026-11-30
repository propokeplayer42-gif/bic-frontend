import { useEffect, useState } from 'react';
import Page from '../components/Page.jsx';
import PdfViewer from '../components/PdfViewer.jsx';
import PedidoSelector from '../components/PedidoSelector.jsx';
import { useData } from '../context/DataContext.jsx';
import { labelPdfUrl, printPdfUrl } from '../services/pdf.js';

/** RF-04 a RF-08: seleccionar, generar caja/piezas en automático, vista previa PDF, guardar e imprimir. */
export default function GenerarEtiqueta() {
  const { pedidosView, addEtiqueta, cargando } = useData();
  const [pedidoId, setPedidoId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [msg, setMsg] = useState(null);
  const [terminado, setTerminado] = useState(false);

  const disponibles = pedidosView.filter((p) => p.estatus !== 'Terminado');
  const pedido = disponibles.find((p) => p.id === pedidoId);

  // Cuando el pedido elegido se termina (con esta etiqueta o la de otro operador), se limpia la selección.
  useEffect(() => {
    if (pedidoId === null || pedido) return;
    setPedidoId(null);
    setResetKey((k) => k + 1);
    setTerminado(true);
  }, [pedidoId, pedido]);

  const borrador = pedido && {
    caja: pedido.siguienteCaja,
    piezas: pedido.siguientePiezas,
    producto: pedido.producto,
    cliente: pedido.cliente,
    pedido: pedido.numero,
  };

  const guardarEImprimir = async () => {
    setGuardando(true);
    try {
      const nueva = await addEtiqueta(pedidoId);
      printPdfUrl(labelPdfUrl(nueva));
      setMsg({ ok: `Etiqueta de la caja ${nueva.caja} guardada e impresa.` });
    } catch (e) {
      setMsg({ err: e.message });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Page title="Generar etiquetas">
      <div className="generar">
        <h3>Genera etiqueta</h3>
        <p className="muted">Llena los datos de la etiqueta</p>

        <div className="form-lines">
          <PedidoSelector key={resetKey} lines={disponibles} value={pedidoId} onChange={(id) => { setPedidoId(id); setMsg(null); setTerminado(false); }} />
          <label className="field">
            <span>Caja</span>
            <input value={pedido?.siguienteCaja ?? ''} readOnly placeholder="Automático" />
          </label>
          <label className="field">
            <span>Piezas</span>
            <input value={pedido?.siguientePiezas ?? ''} readOnly placeholder="Automático" />
          </label>
        </div>

        {pedido && (
          <div className="progress-box">
            <div className="row between small-text">
              <span>Avance del pedido</span>
              <span>{pedido.cajasGeneradas} de {pedido.totalCajas} cajas · {pedido.avance}%</span>
            </div>
            <div className="bar"><div style={{ width: `${pedido.avance}%` }} /></div>
          </div>
        )}

        {borrador ? (
          <PdfViewer label={borrador} height={360} />
        ) : (
          <div className="placeholder">Selecciona cliente, pedido y producto para ver la etiqueta</div>
        )}

        <div aria-live="polite">
          {(msg?.ok || terminado) && <p className="alert ok">{[msg?.ok, terminado && '¡Pedido terminado!'].filter(Boolean).join(' ')}</p>}
          {msg?.err && <p className="alert err">{msg.err}</p>}
        </div>
        {!cargando && disponibles.length === 0 && (
          <p className="alert err">No hay pedidos pendientes. Pide al administrador que importe pedidos.</p>
        )}

        <div className="center">
          <button className="btn" disabled={!borrador || guardando} onClick={guardarEImprimir}>
            {guardando ? 'Guardando…' : 'Guardar e imprimir'}
          </button>
        </div>
      </div>
    </Page>
  );
}
