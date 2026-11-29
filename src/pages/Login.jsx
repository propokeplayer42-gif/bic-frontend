import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { homeFor } from '../routes/ProtectedRoute.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [numero, setNumero] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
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
      <div className="topbar">Empresa BIC control de etiquetas</div>
      <form className="login-card" onSubmit={enviar}>
        <h2>Iniciar sesión</h2>
        <label className="field">
          <span>Número de empleado</span>
          <input value={numero} onChange={(e) => setNumero(e.target.value)} autoFocus required />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="alert err">{error}</p>}
        <button className="btn full" disabled={cargando}>{cargando ? 'Entrando…' : 'Entrar'}</button>
        <p className="muted small-text">
          Usuarios iniciales — Administrador: 1000 / admin123 · Operador: 1001 / oper123
        </p>
      </form>
    </div>
  );
}
