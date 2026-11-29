import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';

const MENU = {
  Operador: [
    { to: '/generar', label: 'Generar etiqueta' },
    { to: '/reimpresiones', label: 'Reimpresiones' },
  ],
  Administrador: [
    { to: '/pedidos', label: 'Pedidos' },
    { to: '/empleados', label: 'Empleados' },
    { to: '/etiquetas', label: 'Etiquetas' },
  ],
};

/** Encabezado azul + menú lateral según el rol (RF-02, RF-03). */
export default function Layout() {
  const { user, logout } = useAuth();
  const { loadError, refresh } = useData();
  const navigate = useNavigate();

  const salir = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <header className="topbar">Empresa BIC control de etiquetas</header>
      <div className="body">
        <aside className="sidebar">
          <div className="user-box">
            <strong>{user.nombre} {user.apellido}</strong>
            <span>Usuario {user.rol}</span>
          </div>
          <nav>
            {MENU[user.rol].map((m) => (
              <NavLink key={m.to} to={m.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {m.label}
              </NavLink>
            ))}
          </nav>
          <button className="btn ghost logout" onClick={salir}>Cerrar sesión</button>
        </aside>
        <main className="content">
          {loadError && (
            <div className="alert err row between">
              <span>{loadError}</span>
              <button className="btn small ghost" onClick={() => refresh()}>Reintentar</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
