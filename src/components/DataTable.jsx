import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from './Icons.jsx';

const cmp = (a, b) => {
  const na = Number(a);
  const nb = Number(b);
  if (a !== '' && b !== '' && !isNaN(na) && !isNaN(nb)) return na - nb;
  return String(a).localeCompare(String(b), 'es', { numeric: true });
};

const OPERADORES = {
  contiene: (a, b) => a.toLowerCase().includes(b.toLowerCase()),
  'es igual a': (a, b) => a.toLowerCase() === b.toLowerCase(),
  'empieza con': (a, b) => a.toLowerCase().startsWith(b.toLowerCase()),
  'mayor que': (a, b) => cmp(a, b) > 0,
  'menor que': (a, b) => cmp(a, b) < 0,
};

const TAMANOS = [5, 10, 25];

/**
 * RF-20: filtrar por columna + operador + valor, ordenar por columna y paginar.
 * columns: [{ key, label, accessor?(row), text?(row), render?(row) }]
 *  - accessor: valor para ordenar · text: texto para filtrar · render: lo que se pinta
 */
export default function DataTable({ columns, rows, rowKey = 'id', actions, pageSize = 10, empty = 'Sin registros' }) {
  const [filtro, setFiltro] = useState({ col: columns[0].key, op: 'contiene', val: '' });
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSize);

  const get = (r, c) => (c.accessor ? c.accessor(r) : r[c.key]);
  const text = (r, c) => (c.text ? c.text(r) : String(get(r, c) ?? ''));

  const processed = useMemo(() => {
    let out = rows;
    const col = columns.find((c) => c.key === filtro.col);
    const val = filtro.val.trim();
    if (col && val) out = out.filter((r) => OPERADORES[filtro.op](text(r, col), val));
    if (sort) {
      const c = columns.find((x) => x.key === sort.key);
      const dir = sort.dir === 'asc' ? 1 : -1;
      out = [...out].sort((a, b) => dir * cmp(get(a, c) ?? '', get(b, c) ?? ''));
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, filtro, sort]);

  const total = processed.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(page, pages);
  const desde = (current - 1) * size;
  const visible = processed.slice(desde, desde + size);

  const cambiarFiltro = (campo) => (e) => {
    setFiltro((f) => ({ ...f, [campo]: e.target.value }));
    setPage(1);
  };

  // asc -> desc -> sin orden
  const toggleSort = (key) =>
    setSort((s) => (!s || s.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null));

  const flecha = (key) => (sort?.key === key ? (sort.dir === 'asc' ? '↑' : '↓') : '↑');

  return (
    <div className="table-wrap">
      <div className="filters">
        <label className="outlined">
          <span>Columna</span>
          <select value={filtro.col} onChange={cambiarFiltro('col')}>
            {columns.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </label>
        <label className="outlined">
          <span>Operador</span>
          <select value={filtro.op} onChange={cambiarFiltro('op')}>
            {Object.keys(OPERADORES).map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="outlined">
          <span>Valor</span>
          <input
            type="search"
            name="filtro"
            placeholder="Escribe para filtrar…"
            autoComplete="off"
            spellCheck={false}
            value={filtro.val}
            onChange={cambiarFiltro('val')}
          />
        </label>
      </div>

      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className={sort?.key === c.key ? 'sorted' : ''}
                aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <button type="button" className="sort-btn" onClick={() => toggleSort(c.key)}>
                  <span className="sort-arrow" aria-hidden="true">{flecha(c.key)}</span>
                  {c.label}
                </button>
              </th>
            ))}
            {actions && <th>acción</th>}
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 && (
            <tr>
              <td colSpan={columns.length + (actions ? 1 : 0)} className="empty">{empty}</td>
            </tr>
          )}
          {visible.map((r) => (
            <tr key={r[rowKey]}>
              {columns.map((c) => (
                <td key={c.key}>{c.render ? c.render(r) : text(r, c)}</td>
              ))}
              {actions && <td><div className="actions">{actions(r)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pager">
        <label>
          Filas por página:
          <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}>
            {TAMANOS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <span aria-live="polite">{total === 0 ? '0 de 0' : `${desde + 1}–${Math.min(desde + size, total)} de ${total}`}</span>
        <button className="pager-btn" disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Página anterior">
          <ChevronLeft />
        </button>
        <button className="pager-btn" disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Página siguiente">
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
