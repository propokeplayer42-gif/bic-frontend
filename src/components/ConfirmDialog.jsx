import { useState } from 'react';
import Modal from './Modal.jsx';

/**
 * Confirmación para acciones destructivas. Ejecuta `onConfirm` (async) y, si el servidor
 * rechaza la acción, muestra el error dentro del mismo diálogo en vez de un alert().
 */
export default function ConfirmDialog({ title, message, confirmLabel = 'Eliminar', onConfirm, onClose }) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const confirmar = async () => {
    setEnviando(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p>{message}</p>
      {error && <p className="alert err" role="alert">{error}</p>}
      <div className="row end">
        <button type="button" className="btn ghost" onClick={onClose}>Cancelar</button>
        <button type="button" className="btn danger" onClick={confirmar} disabled={enviando} autoFocus>
          {enviando ? 'Eliminando…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
