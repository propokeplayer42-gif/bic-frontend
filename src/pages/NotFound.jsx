import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Página no encontrada</h2>
        <div className="login-foot">
          <Link className="btn" to="/">Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}
