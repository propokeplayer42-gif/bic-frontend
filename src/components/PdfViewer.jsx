import { useEffect, useState } from 'react';
import { labelPdfUrl } from '../services/pdf.js';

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
