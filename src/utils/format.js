const FECHA = new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' });

/** Fecha y hora local, p. ej. "30/11/26, 14:05". */
export const fmtFecha = (iso) => (iso ? FECHA.format(new Date(iso)) : '');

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
