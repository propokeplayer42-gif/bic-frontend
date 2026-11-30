import { useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import LabelsTable from '../components/LabelsTable.jsx';
import Modal from '../components/Modal.jsx';
import Page from '../components/Page.jsx';
import { useData } from '../context/DataContext.jsx';
import { exportarEtiquetas } from '../services/excel.js';
import { fmtFecha } from '../utils/format.js';

/** RF-17, RF-18, RF-19, RF-21 */
export default function Etiquetas() {
  const { etiquetasView, auditoria } = useData();
  const [historial, setHistorial] = useState(false);

  return (
    <Page
      title="Etiquetas"
      actions={
        <>
          <button className="btn ghost" onClick={() => setHistorial(true)}>Historial de cambios</button>
          <button className="btn" onClick={() => exportarEtiquetas(etiquetasView)}>Descargar Excel</button>
        </>
      }
    >
      <LabelsTable />

      {historial && (
        <Modal title="Historial de cambios en etiquetas" onClose={() => setHistorial(false)} wide>
          <DataTable
            rows={auditoria}
            pageSize={5}
            empty="Sin movimientos registrados"
            columns={[
              { key: 'fecha', label: 'Cuándo', text: (r) => fmtFecha(r.fecha) },
              { key: 'accion', label: 'Acción' },
              { key: 'etiquetaId', label: 'Etiqueta' },
              { key: 'nombre', label: 'Quién' },
              { key: 'empleado', label: 'No. empleado' },
            ]}
          />
        </Modal>
      )}
    </Page>
  );
}
