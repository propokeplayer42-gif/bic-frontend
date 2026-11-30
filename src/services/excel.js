import * as XLSX from 'xlsx';
import { fmtFecha } from '../utils/format.js';

/** Encabezado de Excel sin acentos, en minúsculas y con "_" en vez de espacios. */
const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

const pick = (obj, ...keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== '') return obj[k];
  return '';
};

/**
 * RF-12: lee un .xlsx / .xls / .csv y devuelve las filas de pedidos tal como vienen.
 * Solo reconoce los encabezados; limpiar y validar los valores lo hace el backend.
 */
export async function leerPedidosArchivo(file) {
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const hoja = wb.Sheets[wb.SheetNames[0]];
  const crudo = XLSX.utils.sheet_to_json(hoja, { defval: '' });

  return crudo.map((fila) => {
    const n = {};
    Object.keys(fila).forEach((k) => (n[norm(k)] = fila[k]));
    return {
      numero: pick(n, 'pedido', 'numero_de_pedido', 'numero_pedido', 'no_pedido'),
      cliente: pick(n, 'cliente'),
      producto: pick(n, 'producto', 'color'),
      cantidad: pick(n, 'cantidad'),
      piezasPorCaja: pick(n, 'piezas_por_caja', 'piezas_caja', 'piezas'),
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
