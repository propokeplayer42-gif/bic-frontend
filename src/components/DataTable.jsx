import { useMemo, useState } from 'react';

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

/**
 * RF-20: filtrar por columna + operador + valor, ordenar por columna y paginar.
 * columns: [{ key, label, accessor?(row), text?(row), render?(row) }]
 */
export default function DataTable({ columns, rows, rowKey = 'id', actions, pageSize = 10, empty = 'Sin registros' }) {
  const [fCol, setFCol] = useState(columns[0].key);
  const [fOp, setFOp] = useState('contiene');
  const [fVal, setFVal] = useState('');
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);

  const get = (r, c) => (c.accessor ? c.accessor(r) : r[c.key]);
  const text = (r, c) => (c.text ? c.text(r) : String(get(r, c) ?? ''));

  const processed = useMemo(() => {
    let out = rows;
    const col = columns.find((c) => c.key === fCol);
    if (col && fVal.trim() !== '') out = out.filter((r) => OPERADORES[fOp](text(r, col), fVal.trim()));
    if (sort) {
      const c = columns.find((x) => x.key === sort.key);
      out = [...out].sort((a, b) => {
        const r = cmp(get(a, c) ?? '', get(b, c) ?? '');
        return sort.dir === 'asc' ? r : -r;
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, fCol, fOp, fVal, sort]);

  const pages = Math.max(1, Math.ceil(processed.length / pageSize));
  const current = Math.min(page, pages);
  const visible = processed.slice((current - 1) * pageSize, current * pageSize);

  const toggleSort = (key) => {
    setSort((s) => {
      if (!s || s.key !== key) return { key, dir: 'asc' };
      if (s.dir === 'asc') return { key, dir: 'desc' };
      return null;
    });
  };

  return (
    <div className="table-wrap">
      <div className="filters">
        <span className="muted">Filtrar:</span>
        <select value={fCol} onChange={(e) => { setFCol(e.target.value); setPage(1); }}>
          {columns.map((c) => (
            <option key={c.key} value={c.key}>{c.label}</option>
          ))}
        </select>
        <select value={fOp} onChange={(e) => { setFOp(e.target.value); setPage(1); }}>
          {Object.keys(OPERADORES).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <input
          placeholder="Valor…"
          value={fVal}
          onChange={(e) => { setFVal(e.target.value); setPage(1); }}
        />
        {fVal && (
          <button className="btn small ghost" onClick={() => setFVal('')}>Limpiar</button>
        )}
      </div>

      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="sortable" onClick={() => toggleSort(c.key)}>
                {c.label}
                {sort?.key === c.key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
            {actions && <th>Acciones</th>}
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
              {actions && <td className="actions">{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pager">
        <span className="muted">{processed.length} registros · Página {current} de {pages}</span>
        <div>
          <button className="btn small ghost" disabled={current === 1} onClick={() => setPage(current - 1)}>‹ Anterior</button>
          <button className="btn small ghost" disabled={current === pages} onClick={() => setPage(current + 1)}>Siguiente ›</button>
        </div>
      </div>
    </div>
  );
}
