import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { MENU } from '../routes/menu.js';
import { MenuIcon, UserIcon } from './Icons.jsx';

/** RF-02, RF-03 */
export default function Layout() {
  const { user, logout } = useAuth();
  const { loadError, refresh } = useData();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(true);

  const salir = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="topbar">
        <button
          type="button"
          className="topbar-menu"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label={menuAbierto ? 'Ocultar el menú' : 'Mostrar el menú'}
          aria-expanded={menuAbierto}
          aria-controls="menu-lateral"
        >
          <MenuIcon />
        </button>
        <h1>Empresa BIC control de etiquetas</h1>
        <button type="button" className="topbar-logout" onClick={salir}>Cerrar sesión</button>
      </header>

      <div className="body">
        {menuAbierto && (
          <aside className="sidebar" id="menu-lateral">
            <div className="user-box">
              <span className="user-icon"><UserIcon /></span>
              <div>
                <strong>{user.nombre} {user.apellido}</strong>
                <span>Usuario {user.rol}</span>
              </div>
            </div>
            <nav>
              {MENU[user.rol].map((m) => (
                <NavLink key={m.path} to={m.path}>{m.label}</NavLink>
              ))}
            </nav>
            <button className="sidebar-logout" onClick={salir}>Cerrar sesión</button>
          </aside>
        )}

        <main className="content" id="contenido" tabIndex={-1}>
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
