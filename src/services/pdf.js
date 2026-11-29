import { jsPDF } from 'jspdf';
import { capitalizar, fmtFecha } from '../utils/format.js';

/** RF-06 / RNF-03: etiqueta en PDF "Etiqueta de producción – Lapiceras BIG" (150 x 100 mm). */
export function buildLabelPdf(l) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [150, 100] });

  doc.setLineWidth(0.8);
  doc.rect(4, 4, 142, 92);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Etiqueta de producción – Lapiceras BIG', 75, 15, { align: 'center' });
  doc.line(4, 20, 146, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('CAJA', 14, 29);
  doc.text('PIEZAS', 85, 29);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(46);
  doc.text(String(l.caja ?? '-'), 14, 52);
  doc.text(String(l.piezas ?? '-'), 85, 52);
  doc.line(4, 58, 146, 58);

  const fila = (etiqueta, valor, y) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(etiqueta, 14, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(String(valor ?? '-'), 46, y);
  };
  fila('PRODUCTO', capitalizar(l.producto), 67);
  fila('CLIENTE', l.cliente, 76);
  fila('PEDIDO', l.pedido, 85);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`ID ${l.id ?? '—'}  ·  ${fmtFecha(l.fecha || new Date().toISOString())}`, 142, 92, { align: 'right' });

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
