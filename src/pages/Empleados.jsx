import { useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import { DeleteIcon, EditIcon, IconButton } from '../components/Icons.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Modal from '../components/Modal.jsx';
import Page from '../components/Page.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';

// Deben coincidir con TURNOS y ROLES de bic-backend (src/services/empleados.js), que valida los valores.
const TURNOS = ['Matutino', 'Vespertino', 'Nocturno'];
const ROLES = ['Operador', 'Administrador'];

const VACIO = { numero: '', nombre: '', apellido: '', turno: 'Matutino', rol: 'Operador', password: '' };

/** RF-16: alta, edición y baja de empleados. La contraseña y el rol no se muestran en la lista. */
export default function Empleados() {
  const { user } = useAuth();
  const { empleados, addEmpleado, updateEmpleado, deleteEmpleado } = useData();
  const [form, setForm] = useState(null); // null = cerrado
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState('');
  const [porEliminar, setPorEliminar] = useState(null);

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
              onClick={() => setPorEliminar(e)}
            >
              <DeleteIcon />
            </IconButton>
            <IconButton title="Editar" tone="blue" onClick={() => abrirEditar(e)}><EditIcon /></IconButton>
          </>
        )}
      />

      {porEliminar && (
        <ConfirmDialog
          title="Eliminar empleado"
          message={`¿Eliminar a ${porEliminar.nombre} ${porEliminar.apellido} (No. ${porEliminar.numero})? Ya no podrá iniciar sesión.`}
          onConfirm={() => deleteEmpleado(porEliminar.numero)}
          onClose={() => setPorEliminar(null)}
        />
      )}

      {form && (
        <Modal title={editando ? 'Editar empleado' : 'Agregar empleado'} onClose={() => setForm(null)}>
          <form onSubmit={guardar}>
            <label className="field">
              <span>Número de empleado</span>
              <input name="numero" value={form.numero} onChange={cambiar('numero')} disabled={editando} autoComplete="off" spellCheck={false} required />
            </label>
            <div className="grid-2">
              <label className="field">
                <span>Nombre</span>
                <input name="nombre" value={form.nombre} onChange={cambiar('nombre')} autoComplete="off" required />
              </label>
              <label className="field">
                <span>Apellido</span>
                <input name="apellido" value={form.apellido} onChange={cambiar('apellido')} autoComplete="off" required />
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
              <input type="password" name="password" autoComplete="new-password" value={form.password} onChange={cambiar('password')} required={!editando} minLength={6} />
            </label>
            {error && <p className="alert err" role="alert">{error}</p>}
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
