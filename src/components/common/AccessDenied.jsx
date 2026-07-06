import { Link } from "react-router-dom";
import "../../styles/accessDenied.css";

const HOME_POR_ROL = {
  1: { ruta: "/home-cliente", label: "Ir a mi panel de cliente" },
  2: { ruta: "/dashboard", label: "Ir a mi panel de administrador" },
  3: { ruta: "/parqueadero-admin", label: "Ir a mi panel de colaborador" },
};

/**
 * Página mostrada cuando un usuario con sesión iniciada intenta entrar a una
 * ruta que no le corresponde según su rol (por ejemplo, un cliente que pega
 * en su navegador un enlace del panel de administrador).
 */
function AccessDenied({ idRol }) {
  const destino = HOME_POR_ROL[Number(idRol)];

  return (
    <div className="ad-root">
      <div className="ad-card">
        <div className="ad-icon-wrap">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="17" stroke="#e53935" strokeWidth="1.6" opacity="0.25" />
            <path d="M12 12l12 12M24 12L12 24" stroke="#e53935" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <h1>No tienes acceso a esta página</h1>
        <p>
          Tu cuenta no cuenta con los permisos necesarios para ver este
          contenido. Si crees que esto es un error, comunícate con un
          administrador.
        </p>

        <div className="ad-actions">
          {destino && (
            <Link to={destino.ruta} className="ad-btn-primary">
              {destino.label}
            </Link>
          )}
          <Link to="/" className="ad-btn-secondary">
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AccessDenied;
