import * as XLSX from 'xlsx';
import { fmtFecha, norm } from '../utils/format.js';
import { PIEZAS_POR_CAJA_DEFAULT } from './constants.js';

const pick = (obj, ...keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== '') return obj[k];
  return '';
};

/** RF-12: lee un .xlsx / .xls / .csv y devuelve filas normalizadas de pedidos. */
export async function leerPedidosArchivo(file) {
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const hoja = wb.Sheets[wb.SheetNames[0]];
  const crudo = XLSX.utils.sheet_to_json(hoja, { defval: '' });

  return crudo.map((fila) => {
    const n = {};
    Object.keys(fila).forEach((k) => (n[norm(k)] = fila[k]));
    const ppc = pick(n, 'piezas_por_caja', 'piezas_caja', 'piezas');
    return {
      numero: String(pick(n, 'pedido', 'numero_de_pedido', 'numero_pedido', 'no_pedido')).trim(),
      cliente: String(pick(n, 'cliente')).trim(),
      producto: String(pick(n, 'producto', 'color')).trim().toLowerCase(),
      cantidad: Number(pick(n, 'cantidad')),
      piezasPorCaja: ppc === '' ? PIEZAS_POR_CAJA_DEFAULT : Number(ppc),
    };
  });
}

export function descargarPlantillaPedidos() {
  const ws = XLSX.utils.aoa_to_sheet([
    ['pedido', 'cliente', 'producto', 'cantidad', 'piezas_por_caja'],
    ['1', 'Cliente 1', 'azul', 1000, 50],
    ['2', 'Cliente 2', 'negra', 300, 100],
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pedidos');
  XLSX.writeFile(wb, 'plantilla-pedidos.xlsx');
}

const filaEtiqueta = (e) => ({
  'ID etiqueta': e.id,
  Pedido: e.pedido,
  Cliente: e.cliente,
  Producto: e.producto,
  Caja: e.caja,
  Piezas: e.piezas,
  Fecha: fmtFecha(e.fecha),
  Operador: e.operador,
});

/** RF-19 */
export function exportarEtiquetas(etiquetas) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(etiquetas.map(filaEtiqueta)), 'Etiquetas');
  XLSX.writeFile(wb, 'etiquetas.xlsx');
}

/** RF-11: etiquetas del operador en su turno + avance (%) de los pedidos trabajados. */
export function exportarReporteTurno({ user, etiquetas, pedidos }) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(etiquetas.map(filaEtiqueta)), 'Etiquetas del turno');

  const ids = new Set(etiquetas.map((e) => e.pedidoId));
  const avance = pedidos
    .filter((p) => ids.has(p.id))
    .map((p) => ({
      Pedido: p.numero,
      Cliente: p.cliente,
      Producto: p.producto,
      'Cajas generadas': p.cajasGeneradas,
      'Cajas totales': p.totalCajas,
      'Avance (%)': p.avance,
      Estatus: p.estatus,
    }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(avance), 'Avance de pedidos');
  XLSX.writeFile(wb, `reporte-turno-${user.numero}.xlsx`);
}
