import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CLAVE_INACTIVO, useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../routes/menu.js';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [numero, setNumero] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(() => {
    try {
      if (sessionStorage.getItem(CLAVE_INACTIVO)) {
        sessionStorage.removeItem(CLAVE_INACTIVO);
        return 'Tu sesión se cerró por inactividad. Inicia sesión de nuevo.';
      }
    } catch { /* sin almacenamiento */ }
    return '';
  });
  const [cargando, setCargando] = useState(false);

  if (user) return <Navigate to={homeFor(user.rol)} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const u = await login(numero, password);
      navigate(location.state?.from?.pathname ?? homeFor(u.rol), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={enviar}>
        <h2>Iniciar sesión a sistema de control de etiquetas</h2>
        <div className="login-body">
          <label className="field">
            <span>Usuario</span>
            <input
              name="usuario"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Número de empleado, p. ej. 1001…"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="off"
              autoFocus
              required
            />
          </label>
          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña…"
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="alert err" role="alert">{error}</p>}
        </div>
        <div className="login-foot">
          <button className="btn" disabled={cargando}>{cargando ? 'Entrando…' : 'Iniciar sesión'}</button>
        </div>
      </form>
    </div>
  );
}
