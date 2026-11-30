import LabelsTable from '../components/LabelsTable.jsx';
import Page from '../components/Page.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { exportarReporteTurno } from '../services/excel.js';

/** RF-09, RF-10, RF-11 */
export default function Reimpresiones() {
  const { user } = useAuth();
  const { etiquetasView, pedidosView } = useData();

  const descargarReporte = () =>
    exportarReporteTurno({ user, etiquetas: etiquetasView.filter((e) => e.delTurno), pedidos: pedidosView });

  return (
    <Page title="Etiquetas" actions={<button className="btn" onClick={descargarReporte}>Descargar reporte del turno</button>}>
      <LabelsTable />
    </Page>
  );
}
