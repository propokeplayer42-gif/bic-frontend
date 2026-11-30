import { jsPDF } from 'jspdf';
import { capitalizar, fmtFecha } from '../utils/format.js';

const AZUL = [25, 118, 210];
const TINTA = [26, 35, 80];

/** Dos plumas estilizadas, como el dibujo del encabezado en el Figma. */
function dibujarPlumas(doc, x, y) {
  doc.setDrawColor(...AZUL);
  doc.setLineCap('round');
  for (const dx of [0, 7]) {
    doc.setLineWidth(2.2);
    doc.line(x + dx, y + 14, x + dx + 22, y);
    doc.setLineWidth(0.6);
    doc.line(x + dx + 22, y, x + dx + 25, y - 2); // punta
  }
}

/** RF-06 / RNF-03: etiqueta en PDF "Etiqueta de producción – Lapiceras BIG" (100 x 150 mm, vertical). */
export function buildLabelPdf(l) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [100, 150] });

  // Marco azul
  doc.setDrawColor(...AZUL);
  doc.setLineWidth(1);
  doc.roundedRect(4, 4, 92, 142, 3, 3);

  // Encabezado
  doc.setTextColor(...TINTA);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Etiqueta de producción', 10, 18);
  doc.setTextColor(...AZUL);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setCharSpace(1);
  doc.text('LAPICERAS BIG', 10, 25);
  doc.setCharSpace(0);
  doc.setFillColor(...AZUL);
  doc.rect(10, 28, 14, 1.2, 'F');
  dibujarPlumas(doc, 62, 12);

  // Datos
  const filas = [
    ['Caja:', l.caja],
    ['Piezas:', l.piezas],
    ['Producto:', capitalizar(l.producto)],
    ['Cliente:', l.cliente],
    ['Pedido:', l.pedido],
  ];
  doc.setDrawColor(210, 214, 220);
  doc.setLineWidth(0.3);
  filas.forEach(([etiqueta, valor], i) => {
    const y = 48 + i * 17;
    doc.setTextColor(...TINTA);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(etiqueta, 10, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(i < 2 ? 20 : 14); // caja y piezas, más grandes para leerse de lejos
    doc.text(String(valor ?? '-'), 40, y);
    doc.line(10, y + 5, 90, y + 5);
  });

  doc.setTextColor(120);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(`ID ${l.id ?? '—'}  ·  ${fmtFecha(l.fecha || new Date().toISOString())}`, 90, 140, { align: 'right' });

  return doc;
}

export const labelPdfUrl = (l) => URL.createObjectURL(buildLabelPdf(l).output('blob'));

export const downloadLabelPdf = (l) => buildLabelPdf(l).save(`etiqueta-${l.id ?? 'nueva'}.pdf`);

/** Abre el diálogo de impresión del navegador con el PDF. */
export function printPdfUrl(url) {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  frame.src = url;
  frame.onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => {
      document.body.removeChild(frame);
      URL.revokeObjectURL(url);
    }, 60000);
  };
  document.body.appendChild(frame);
}
