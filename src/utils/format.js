const FECHA = new Intl.DateTimeFormat('es-MX', { dateStyle: 'short', timeStyle: 'short' });

/** Fecha y hora local, p. ej. "30/11/26, 14:05". */
export const fmtFecha = (iso) => (iso ? FECHA.format(new Date(iso)) : '');

export const capitalizar = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');
