import { useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import { DeleteIcon, EditIcon, IconButton } from '../components/Icons.jsx';
import Modal from '../components/Modal.jsx';
import Page from '../components/Page.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { ROLES, TURNOS } from '../services/constants.js';

const VACIO = { numero: '', nombre: '', apellido: '', turno: 'Matutino', rol: 'Operador', password: '' };

/** RF-16: alta, edición y baja de empleados. La contraseña y el rol no se muestran en la lista. */
export default function Empleados() {
  const { user } = useAuth();
  const { empleados, addEmpleado, updateEmpleado, deleteEmpleado } = useData();
  const [form, setForm] = useState(null); // null = cerrado
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState('');

  const abrirNuevo = () => { setForm(VACIO); setEditando(false); setError(''); };
  const abrirEditar = (e) => { setForm({ ...e, password: '' }); setEditando(true); setError(''); };
  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    try {
      const datos = { ...form, numero: form.numero.trim(), nombre: form.nombre.trim(), apellido: form.apellido.trim() };
      if (editando) await updateEmpleado(datos.numero, datos);
      else await addEmpleado(datos);
      setForm(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const eliminar = async (emp) => {
    if (!window.confirm(`¿Eliminar a ${emp.nombre} ${emp.apellido}?`)) return;
    try {
      await deleteEmpleado(emp.numero);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Page title="Empleados" actions={<button className="btn" onClick={abrirNuevo}>Agregar empleado</button>}>

      <DataTable
        rowKey="numero"
        rows={empleados}
        columns={[
          { key: 'numero', label: 'num. empleado' },
          { key: 'nombre', label: 'nombre' },
          { key: 'apellido', label: 'apellido' },
          { key: 'turno', label: 'turno', render: (e) => <span className="chip">{e.turno}</span> },
        ]}
        actions={(e) => (
          <>
            <IconButton
              title={e.numero === user.numero ? 'No puedes eliminar tu propio usuario' : 'Eliminar'}
              tone="red"
              disabled={e.numero === user.numero}
              onClick={() => eliminar(e)}
            >
              <DeleteIcon />
            </IconButton>
            <IconButton title="Editar" tone="blue" onClick={() => abrirEditar(e)}><EditIcon /></IconButton>
          </>
        )}
      />

      {form && (
        <Modal title={editando ? 'Editar empleado' : 'Agregar empleado'} onClose={() => setForm(null)}>
          <form onSubmit={guardar}>
            <label className="field">
              <span>Número de empleado</span>
              <input value={form.numero} onChange={cambiar('numero')} disabled={editando} required />
            </label>
            <div className="grid-2">
              <label className="field">
                <span>Nombre</span>
                <input value={form.nombre} onChange={cambiar('nombre')} required />
              </label>
              <label className="field">
                <span>Apellido</span>
                <input value={form.apellido} onChange={cambiar('apellido')} required />
              </label>
            </div>
            <div className="grid-2">
              <label className="field">
                <span>Turno</span>
                <select value={form.turno} onChange={cambiar('turno')}>
                  {TURNOS.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Rol</span>
                <select value={form.rol} onChange={cambiar('rol')}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Contraseña{editando && ' (déjala vacía para no cambiarla)'}</span>
              <input type="password" value={form.password} onChange={cambiar('password')} required={!editando} minLength={6} />
            </label>
            {error && <p className="alert err">{error}</p>}
            <div className="row end">
              <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancelar</button>
              <button className="btn">Guardar</button>
            </div>
          </form>
        </Modal>
      )}
    </Page>
  );
}
