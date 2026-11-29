import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export const homeFor = (rol) => (rol === 'Administrador' ? '/pedidos' : '/generar');

/** RNF-02: solo usuarios autenticados; cada rol ve únicamente sus módulos. */
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.rol)) return <Navigate to={homeFor(user.rol)} replace />;
  return children;
}
