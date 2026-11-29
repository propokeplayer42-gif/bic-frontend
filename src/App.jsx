import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute, { homeFor } from './routes/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import GenerarEtiqueta from './pages/GenerarEtiqueta.jsx';
import Reimpresiones from './pages/Reimpresiones.jsx';
import Pedidos from './pages/Pedidos.jsx';
import Empleados from './pages/Empleados.jsx';
import Etiquetas from './pages/Etiquetas.jsx';
import NotFound from './pages/NotFound.jsx';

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
        {/* Operador */}
        <Route
          path="/generar"
          element={
            <ProtectedRoute roles={['Operador']}>
              <GenerarEtiqueta />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reimpresiones"
          element={
            <ProtectedRoute roles={['Operador']}>
              <Reimpresiones />
            </ProtectedRoute>
          }
        />
        {/* Administrador */}
        <Route
          path="/pedidos"
          element={
            <ProtectedRoute roles={['Administrador']}>
              <Pedidos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/empleados"
          element={
            <ProtectedRoute roles={['Administrador']}>
              <Empleados />
            </ProtectedRoute>
          }
        />
        <Route
          path="/etiquetas"
          element={
            <ProtectedRoute roles={['Administrador']}>
              <Etiquetas />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
