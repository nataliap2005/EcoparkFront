import { Navigate } from "react-router-dom";
import { obtenerUsuarioSesion, obtenerIdRol } from "./sesion";
import AccessDenied from "../components/common/AccessDenied";

/**
 * Ruta protegida.
 *
 * - Si NO hay sesión iniciada en este navegador -> redirige a /login,
 *   sin importar de dónde venga el enlace (copiado, compartido, historial, etc.).
 * - Si hay sesión pero el rol no está en `allowedRoles` -> en vez de
 *   redirigir en silencio (lo que antes se sentía como una pantalla en
 *   blanco), se muestra una página de "No tienes acceso" con un enlace
 *   directo al panel que sí le corresponde a ese rol.
 *
 * Como esto se evalúa en cada render (incluyendo cuando el usuario navega
 * con el botón "atrás" del navegador después de cerrar sesión), un logout
 * que borra localStorage automáticamente bloquea el regreso a pantallas
 * internas.
 *
 * Uso:
 *   <Route path="/panel-admin" element={
 *     <PrivateRoute allowedRoles={[2, 3]}><PanelAdministrador /></PrivateRoute>
 *   } />
 */
function PrivateRoute({ children, allowedRoles }) {
  const usuario = obtenerUsuarioSesion();

  // 1. No hay sesión en este navegador -> al login, siempre.
  if (!usuario) {
    return <Navigate to="/" replace />;
  }

  const idRol = obtenerIdRol(usuario);

  // 2. Hay sesión, pero el rol no tiene permiso para esta ruta.
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(Number(idRol))) {
    return <AccessDenied idRol={idRol} />;
  }

  return children;
}

export default PrivateRoute;
