import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute, { homeFor } from './routes/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';

// Cada pantalla se descarga solo cuando se abre: el login carga rápido y
// jsPDF / SheetJS (las librerías pesadas) no se bajan hasta que hacen falta.
const GenerarEtiqueta = lazy(() => import('./pages/GenerarEtiqueta.jsx'));
const Reimpresiones = lazy(() => import('./pages/Reimpresiones.jsx'));
const Pedidos = lazy(() => import('./pages/Pedidos.jsx'));
const Empleados = lazy(() => import('./pages/Empleados.jsx'));
const Etiquetas = lazy(() => import('./pages/Etiquetas.jsx'));

/** Rutas de cada rol (RF-02, RNF-02). */
const RUTAS = [
  { path: '/generar', rol: 'Operador', Page: GenerarEtiqueta },
  { path: '/reimpresiones', rol: 'Operador', Page: Reimpresiones },
  { path: '/pedidos', rol: 'Administrador', Page: Pedidos },
  { path: '/empleados', rol: 'Administrador', Page: Empleados },
  { path: '/etiquetas', rol: 'Administrador', Page: Etiquetas },
];

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.rol) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RootRedirect />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {RUTAS.map(({ path, rol, Page }) => (
          <Route
            key={path}
            path={path}
            element={
              <ProtectedRoute roles={[rol]}>
                <Suspense fallback={<p className="muted">Cargando…</p>}>
                  <Page />
                </Suspense>
              </ProtectedRoute>
            }
          />
        ))}
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
