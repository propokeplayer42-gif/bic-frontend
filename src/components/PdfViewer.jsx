import { useEffect, useState } from 'react';
import { labelPdfUrl } from '../services/pdf.js';

/** Muestra la etiqueta como PDF dentro de la página. */
export default function PdfViewer({ label, height = 380 }) {
  const [url, setUrl] = useState(null);
  const key = JSON.stringify(label);

  useEffect(() => {
    const u = labelPdfUrl(label);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return url ? <iframe className="pdf-frame" title="Etiqueta PDF" src={url} style={{ height }} /> : null;
}
