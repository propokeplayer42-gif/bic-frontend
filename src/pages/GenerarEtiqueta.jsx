import { useMemo, useState } from 'react';
import Page from '../components/Page.jsx';
import PdfViewer from '../components/PdfViewer.jsx';
import PedidoSelector from '../components/PedidoSelector.jsx';
import { useData } from '../context/DataContext.jsx';
import { labelPdfUrl, printPdfUrl } from '../services/pdf.js';

/** RF-04 a RF-08: seleccionar, generar caja/piezas en automático, vista previa PDF, guardar e imprimir. */
export default function GenerarEtiqueta() {
  const { pedidosView, siguiente, addEtiqueta, cargando } = useData();
  const [pedidoId, setPedidoId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [msg, setMsg] = useState(null);

  const disponibles = pedidosView.filter((p) => p.estatus !== 'Terminado');
  const pedido = pedidosView.find((p) => p.id === pedidoId);
  const sig = pedidoId ? siguiente(pedidoId) : null;

  const borrador = useMemo(
    () =>
      pedido && sig
        ? { caja: sig.caja, piezas: sig.piezas, producto: pedido.producto, cliente: pedido.cliente, pedido: pedido.numero }
        : null,
    [pedido, sig?.caja, sig?.piezas] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const guardarEImprimir = async () => {
    setGuardando(true);
    try {
      const nueva = await addEtiqueta(pedidoId);
      printPdfUrl(labelPdfUrl(nueva));
      const terminado = pedido.cajasGeneradas + 1 >= pedido.totalCajas;
      setMsg({ ok: `Etiqueta de la caja ${nueva.caja} guardada e impresa.${terminado ? ' ¡Pedido terminado!' : ''}` });
      if (terminado) {
        setPedidoId(null);
        setResetKey((k) => k + 1);
      }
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
          <PedidoSelector key={resetKey} lines={disponibles} value={pedidoId} onChange={(id) => { setPedidoId(id); setMsg(null); }} />
          <label className="field">
            <span>Caja</span>
            <input value={sig?.caja ?? ''} readOnly placeholder="Automático" />
          </label>
          <label className="field">
            <span>Piezas</span>
            <input value={sig?.piezas ?? ''} readOnly placeholder="Automático" />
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
          {msg?.ok && <p className="alert ok">{msg.ok}</p>}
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
