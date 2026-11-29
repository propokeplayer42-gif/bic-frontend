import LabelsTable from '../components/LabelsTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { exportarReporteTurno } from '../services/excel.js';
import { enTurno } from '../utils/format.js';

/** RF-09, RF-10, RF-11 */
export default function Reimpresiones() {
  const { user } = useAuth();
  const { etiquetasView, pedidosView } = useData();

  const descargarReporte = () => {
    const delTurno = etiquetasView.filter((e) => enTurno(e, user));
    exportarReporteTurno({ user, etiquetas: delTurno, pedidos: pedidosView });
  };

  return (
    <>
      <div className="row between">
        <h2>Reimpresiones</h2>
        <button className="btn" onClick={descargarReporte}>Descargar reporte del turno</button>
      </div>
      <LabelsTable allowDelete printLabel="Reimprimir" />
    </>
  );
}
