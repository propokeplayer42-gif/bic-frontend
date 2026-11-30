import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import { MENU, homeFor } from './routes/menu.js';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';

// Cada pantalla se descarga solo cuando se abre: el login carga rápido y
// jsPDF / SheetJS (las librerías pesadas) no se bajan hasta que hacen falta.
const GenerarEtiqueta = lazy(() => import('./pages/GenerarEtiqueta.jsx'));
const Reimpresiones = lazy(() => import('./pages/Reimpresiones.jsx'));
const Pedidos = lazy(() => import('./pages/Pedidos.jsx'));
const Empleados = lazy(() => import('./pages/Empleados.jsx'));
const Etiquetas = lazy(() => import('./pages/Etiquetas.jsx'));

const PAGINAS = {
  '/generar': GenerarEtiqueta,
  '/reimpresiones': Reimpresiones,
  '/pedidos': Pedidos,
  '/empleados': Empleados,
  '/etiquetas': Etiquetas,
};

/** Rutas protegidas de cada rol, tomadas del menú (RF-02, RNF-02). */
const RUTAS = Object.entries(MENU).flatMap(([rol, items]) =>
  items.map(({ path }) => ({ path, rol, Page: PAGINAS[path] }))
);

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
