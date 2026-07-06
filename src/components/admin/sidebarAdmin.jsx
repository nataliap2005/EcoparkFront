import { useNavigate, useLocation } from "react-router-dom";
import "../../styles/sidebarAdmin.css";

const ROLES_LABEL = {
  1: "Cliente",
  2: "Administrador",
  3: "Colaborador",
};

// Items visibles solo para el Administrador
const NAV_ITEMS_ADMIN_ONLY = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Usuarios", href: "/panel-admin" },
];

// Items visibles para Administrador y Colaborador
const NAV_ITEMS_OPERACION = [
  { label: "Parqueaderos", href: "/parqueadero-admin" },
  { label: "Tarifas", href: "/tarifas" },
  { label: "Horarios", href: "/horarios" },
  { label: "Ingresos y salidas", href: "/ingresos-salidas" },
];

// Solo Administrador
const NAV_ITEMS_REPORTES = [
  { label: "Reportes", href: "/reportes" },
];

function SidebarAdmin() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const nombre = usuario?.nombre || "Usuario";
  const inicial = nombre.charAt(0).toUpperCase();

  const idRol = Number(usuario?.rol?.idRol ?? usuario?.rol ?? 0);
  const rolLabel = ROLES_LABEL[idRol] || "Sin rol";

  const esAdmin = idRol === 2;
  const esColaborador = idRol === 3;

  const NAV_ITEMS = [
    ...(esAdmin ? NAV_ITEMS_ADMIN_ONLY : []),
    ...NAV_ITEMS_OPERACION,
    ...(esAdmin ? NAV_ITEMS_REPORTES : []),
  ];

  const handleNavigate = (href) => {
    navigate(href);
  };

  const handleLogout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    navigate("/", { replace: true });
  };

  return (
    <aside className="sb-sidebar">
      {/* Logo */}
      <div className="sb-logo">
        <div className="sb-logo-mark">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 3C6 3 3 6 3 10C7 10 10 8 10 8C10 8 13 10 17 10C17 6 14 3 10 3Z"
              fill="white"
              opacity="0.9"
            />
            <path
              d="M10 8C10 8 7 10 3 10C3 13.5 5 16 8 17L10 13L12 17C15 16 17 13.5 17 10C13 10 10 8 10 8Z"
              fill="white"
              opacity="0.6"
            />
          </svg>
        </div>
        <span className="sb-logo-text">EcoPark</span>
      </div>

      {/* Navegación */}
      <nav className="sb-nav">
        <div className="sb-nav-label">Gestión</div>

        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.href;

          return (
            <button
              key={item.href}
              type="button"
              onClick={() => handleNavigate(item.href)}
              className={`sb-nav-item ${active ? "sb-nav-active" : ""}`}
            >
              {item.label}
            </button>
          );
        })}

        <button
          type="button"
          className="sb-nav-item sb-nav-logout"
          onClick={handleLogout}
        >
          Cerrar sesión
        </button>
      </nav>

      {/* Footer usuario */}
      <div className="sb-footer">
        <div className="sb-avatar">{inicial}</div>
        <div className="sb-user-info">
          <div className="sb-user-name" title={nombre}>
            {nombre}
          </div>
          <div className="sb-user-role">{rolLabel}</div>
        </div>
      </div>
    </aside>
  );
}

export default SidebarAdmin;