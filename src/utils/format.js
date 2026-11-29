const p2 = (n) => String(n).padStart(2, '0');

export const fmtFecha = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

/** Normaliza encabezados de Excel: sin acentos, minúsculas, espacios -> "_" */
export const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

export const capitalizar = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');

/** Una etiqueta "está en el turno" del operador si es suya y se generó en las últimas 12 horas. */
export const HORAS_TURNO = 12;
export const enTurno = (etiqueta, user) =>
  etiqueta.empleado === user.numero &&
  Date.now() - new Date(etiqueta.fecha).getTime() < HORAS_TURNO * 3600 * 1000;
