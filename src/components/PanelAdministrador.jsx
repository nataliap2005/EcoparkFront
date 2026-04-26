import { useState, useEffect } from "react";
import { listarUsuarios, actualizarUsuario, eliminarUsuario } from "../services/usuarioService";
import "../styles/panelAdmin.css";
import { useNavigate } from "react-router-dom";

const ROLES = {
  1: { label: "Cliente", color: "#4caf50", bg: "#e8f5e9" },
  2: { label: "Administrador", color: "#1565c0", bg: "#e3f2fd" },
  3: { label: "Colaborador", color: "#e65100", bg: "#fff3e0" },
};

function PanelAdministrador() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [modalUsuario, setModalUsuario] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      const data = await listarUsuarios();
      setUsuarios(data);
    } catch (error) {
      console.error("Error al cargar usuarios:", error);
    } finally {
      setCargando(false);
    }
  };

  const abrirModal = (usuario) => {
    setModalUsuario({ ...usuario });
  };

  const cerrarModal = () => {
    setModalUsuario(null);
  };

  const navigate = useNavigate();

  const handleLogout = () => {
  localStorage.removeItem("usuario"); // borra sesión
  navigate("/"); // vuelve al login
  };

  const handleModalChange = (e) => {
    const { name, value, type, checked } = e.target;
    setModalUsuario({
      ...modalUsuario,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const guardarCambios = async () => {
    try {
      setGuardando(true);
      await actualizarUsuario(modalUsuario.id, modalUsuario);
      setUsuarios((prev) =>
        prev.map((u) => (u.id === modalUsuario.id ? modalUsuario : u))
      );
      cerrarModal();
    } catch (error) {
      alert("Error al actualizar usuario");
      console.error(error);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    try {
      await eliminarUsuario(confirmEliminar.id);
      setUsuarios((prev) => prev.filter((u) => u.id !== confirmEliminar.id));
      setConfirmEliminar(null);
    } catch (error) {
      alert("Error al eliminar usuario");
      console.error(error);
    }
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideBusqueda =
      u.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email?.toLowerCase().includes(busqueda.toLowerCase());
    const coincideRol =
      filtroRol === "todos" || String(u.rol) === filtroRol;
    return coincideBusqueda && coincideRol;
  });

  const stats = {
    total: usuarios.length,
    clientes: usuarios.filter((u) => u.rol === 1 || u.rol === "1").length,
    admins: usuarios.filter((u) => u.rol === 2 || u.rol === "2").length,
    colaboradores: usuarios.filter((u) => u.rol === 3 || u.rol === "3").length,
  };

  return (
    <div className="pa-root">
      {/* Sidebar */}
      <aside className="pa-sidebar">
        <div className="pa-sidebar-logo">
          <div className="pa-logo-mark">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 3C6 3 3 6 3 10C7 10 10 8 10 8C10 8 13 10 17 10C17 6 14 3 10 3Z" fill="white" opacity="0.9"/>
              <path d="M10 8C10 8 7 10 3 10C3 13.5 5 16 8 17L10 13L12 17C15 16 17 13.5 17 10C13 10 10 8 10 8Z" fill="white" opacity="0.6"/>
            </svg>
          </div>
          <span className="pa-logo-text">EcoPark</span>
        </div>

        <nav className="pa-nav">
          <div className="pa-nav-label">Gestión</div>
          <a className="pa-nav-item pa-nav-active" href="#">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="6" cy="4" r="2.5" stroke="currentColor" strokeWidth="1.3"/>
              <circle cx="11" cy="6" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M1 13c0-2.761 2.239-4 5-4s5 1.239 5 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              <path d="M11 10c1.657 0 3 .895 3 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            Usuarios
          </a>
          <a className="pa-nav-item" href="#">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3"/>
            </svg>
            Parqueaderos
          </a>
          <a className="pa-nav-item" href="#">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M1 6h14" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="3" y="8.5" width="3" height="1.5" rx="0.5" fill="currentColor"/>
            </svg>
            Pagos
          </a>
          <a className="pa-nav-item" href="#">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              <circle cx="8" cy="8" r="4" stroke="currentColor" strokeWidth="1.3"/>
            </svg>
            Configuración
          </a>
            <a
    className="pa-nav-item"
    href="#"
    onClick={(e) => {
        e.preventDefault(); //evita recarga
        handleLogout();
    }}
    >
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M6 2H3.5A1.5 1.5 0 002 3.5v9A1.5 1.5 0 003.5 14H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        <path d="M10 11l3-3-3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M13 8H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
    Cerrar sesión
    </a>
        </nav>

        <div className="pa-sidebar-footer">
          <div className="pa-admin-avatar">A</div>
          <div>
            <div className="pa-admin-name">Administrador</div>
            <div className="pa-admin-role">Super Admin</div>
          </div>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="pa-main">
        {/* Topbar */}
        <div className="pa-topbar">
          <div>
            <h1 className="pa-page-title">Gestión de Usuarios</h1>
            <p className="pa-page-sub">Administra roles y datos de los usuarios registrados</p>
          </div>
          <button className="pa-refresh-btn" onClick={cargarUsuarios}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M13 7.5A5.5 5.5 0 112.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M2 1.5v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Actualizar
          </button>
        </div>

        {/* Tarjetas de estadísticas */}
        <div className="pa-stats-grid">
          <div className="pa-stat-card">
            <div className="pa-stat-icon" style={{ background: "#e8f5e9" }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6" r="3" stroke="#2e7d32" strokeWidth="1.5"/>
                <path d="M2 16c0-3.314 3.134-5 7-5s7 1.686 7 5" stroke="#2e7d32" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="pa-stat-num">{stats.total}</div>
              <div className="pa-stat-lbl">Total usuarios</div>
            </div>
          </div>
          <div className="pa-stat-card">
            <div className="pa-stat-icon" style={{ background: "#e8f5e9" }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6" r="3" stroke="#4caf50" strokeWidth="1.5"/>
                <path d="M2 16c0-3.314 3.134-5 7-5s7 1.686 7 5" stroke="#4caf50" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="pa-stat-num">{stats.clientes}</div>
              <div className="pa-stat-lbl">Clientes</div>
            </div>
          </div>
          <div className="pa-stat-card">
            <div className="pa-stat-icon" style={{ background: "#e3f2fd" }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6" r="3" stroke="#1565c0" strokeWidth="1.5"/>
                <path d="M2 16c0-3.314 3.134-5 7-5s7 1.686 7 5" stroke="#1565c0" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="pa-stat-num">{stats.admins}</div>
              <div className="pa-stat-lbl">Administradores</div>
            </div>
          </div>
          <div className="pa-stat-card">
            <div className="pa-stat-icon" style={{ background: "#fff3e0" }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6" r="3" stroke="#e65100" strokeWidth="1.5"/>
                <path d="M2 16c0-3.314 3.134-5 7-5s7 1.686 7 5" stroke="#e65100" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="pa-stat-num">{stats.colaboradores}</div>
              <div className="pa-stat-lbl">Colaboradores</div>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="pa-filters">
          <div className="pa-search-wrap">
            <svg className="pa-search-icon" width="15" height="15" viewBox="0 0 15 15" fill="none">
              <circle cx="6.5" cy="6.5" r="4.5" stroke="#9eb89f" strokeWidth="1.3"/>
              <path d="M10 10l3 3" stroke="#9eb89f" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <input
              className="pa-search"
              type="text"
              placeholder="Buscar por nombre o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="pa-rol-filters">
            {["todos", "1", "2", "3"].map((r) => (
              <button
                key={r}
                className={`pa-filter-btn ${filtroRol === r ? "pa-filter-active" : ""}`}
                onClick={() => setFiltroRol(r)}
              >
                {r === "todos" ? "Todos" : ROLES[r]?.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabla */}
        <div className="pa-table-wrap">
          {cargando ? (
            <div className="pa-loading">
              <div className="pa-spinner"></div>
              <span>Cargando usuarios...</span>
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div className="pa-empty">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="15" r="7" stroke="#d6e8d7" strokeWidth="2"/>
                <path d="M6 36c0-7.732 6.268-12 14-12s14 4.268 14 12" stroke="#d6e8d7" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <p>No se encontraron usuarios</p>
            </div>
          ) : (
            <table className="pa-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Celular</th>
                  <th>Método de pago</th>
                  <th>Discapacidad</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="pa-user-cell">
                        <div className="pa-user-avatar">
                          {u.nombre?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <div className="pa-user-name">{u.nombre}</div>
                          <div className="pa-user-email">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="pa-td-secondary">{u.celular || "—"}</td>
                    <td className="pa-td-secondary">{u.metodoPago || "—"}</td>
                    <td>
                      <span className={`pa-badge ${u.discapacidad ? "pa-badge-si" : "pa-badge-no"}`}>
                        {u.discapacidad ? "Sí" : "No"}
                      </span>
                    </td>
                    <td>
                      {ROLES[u.rol] ? (
                        <span
                          className="pa-rol-badge"
                          style={{
                            color: ROLES[u.rol].color,
                            background: ROLES[u.rol].bg,
                          }}
                        >
                          {ROLES[u.rol].label}
                        </span>
                      ) : (
                        <span className="pa-td-secondary">Sin rol</span>
                      )}
                    </td>
                    <td>
                      <div className="pa-actions">
                        <button
                          className="pa-action-btn pa-edit-btn"
                          onClick={() => abrirModal(u)}
                          title="Editar usuario"
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                          </svg>
                          Editar
                        </button>
                        <button
                          className="pa-action-btn pa-delete-btn"
                          onClick={() => setConfirmEliminar(u)}
                          title="Eliminar usuario"
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M2 3.5h10M5.5 3.5V2.5h3v1M5.5 6v4M8.5 6v4M3 3.5l.7 8h6.6l.7-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="pa-table-footer">
          Mostrando {usuariosFiltrados.length} de {usuarios.length} usuarios
        </div>
      </main>

      {/* Modal editar usuario */}
      {modalUsuario && (
        <div className="pa-modal-backdrop" onClick={cerrarModal}>
          <div className="pa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pa-modal-header">
              <div>
                <h2 className="pa-modal-title">Editar usuario</h2>
                <p className="pa-modal-sub">Modifica los datos del usuario</p>
              </div>
              <button className="pa-modal-close" onClick={cerrarModal}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            <div className="pa-modal-body">
              <div className="pa-modal-field">
                <label className="pa-modal-label">Nombre completo</label>
                <input
                  className="pa-modal-input"
                  type="text"
                  name="nombre"
                  value={modalUsuario.nombre || ""}
                  onChange={handleModalChange}
                />
              </div>
              <div className="pa-modal-field">
                <label className="pa-modal-label">Correo electrónico</label>
                <input
                  className="pa-modal-input"
                  type="email"
                  name="email"
                  value={modalUsuario.email || ""}
                  onChange={handleModalChange}
                />
              </div>
              <div className="pa-modal-row">
                <div className="pa-modal-field">
                  <label className="pa-modal-label">Celular</label>
                  <input
                    className="pa-modal-input"
                    type="text"
                    name="celular"
                    value={modalUsuario.celular || ""}
                    onChange={handleModalChange}
                  />
                </div>
                <div className="pa-modal-field">
                  <label className="pa-modal-label">Método de pago</label>
                  <input
                    className="pa-modal-input"
                    type="text"
                    name="metodoPago"
                    value={modalUsuario.metodoPago || ""}
                    onChange={handleModalChange}
                  />
                </div>
              </div>

              {/* Rol — sección destacada */}
              <div className="pa-modal-field">
                <label className="pa-modal-label">Rol del usuario</label>
                <div className="pa-rol-selector">
                  {Object.entries(ROLES).map(([key, rol]) => (
                    <label
                      key={key}
                      className={`pa-rol-option ${String(modalUsuario.rol) === key ? "pa-rol-selected" : ""}`}
                      style={
                        String(modalUsuario.rol) === key
                          ? { borderColor: rol.color, background: rol.bg }
                          : {}
                      }
                    >
                      <input
                        type="radio"
                        name="rol"
                        value={key}
                        checked={String(modalUsuario.rol) === key}
                        onChange={handleModalChange}
                        style={{ display: "none" }}
                      />
                      <span
                        className="pa-rol-dot"
                        style={
                          String(modalUsuario.rol) === key
                            ? { background: rol.color }
                            : {}
                        }
                      ></span>
                      <span
                        className="pa-rol-option-label"
                        style={
                          String(modalUsuario.rol) === key
                            ? { color: rol.color }
                            : {}
                        }
                      >
                        {rol.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pa-modal-checkbox">
                <label className="rp-checkbox-label">
                  <input
                    type="checkbox"
                    name="discapacidad"
                    checked={modalUsuario.discapacidad || false}
                    onChange={handleModalChange}
                    className="rp-checkbox-input"
                  />
                  <span className="rp-checkbox-custom">
                    {modalUsuario.discapacidad && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M1.5 5l2.5 2.5L8.5 2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </span>
                  <span className="rp-checkbox-text">Tiene alguna discapacidad</span>
                </label>
              </div>
            </div>

            <div className="pa-modal-footer">
              <button className="pa-cancel-btn" onClick={cerrarModal}>
                Cancelar
              </button>
              <button className="pa-save-btn" onClick={guardarCambios} disabled={guardando}>
                {guardando ? "Guardando..." : "Guardar cambios"}
                {!guardando && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7h10M8 3l4 4-4 4" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmar eliminar */}
      {confirmEliminar && (
        <div className="pa-modal-backdrop" onClick={() => setConfirmEliminar(null)}>
          <div className="pa-modal pa-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="pa-modal-header">
              <h2 className="pa-modal-title">Eliminar usuario</h2>
              <button className="pa-modal-close" onClick={() => setConfirmEliminar(null)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <div className="pa-modal-body">
              <p className="pa-confirm-text">
                ¿Estás seguro de que deseas eliminar a <strong>{confirmEliminar.nombre}</strong>?
                Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="pa-modal-footer">
              <button className="pa-cancel-btn" onClick={() => setConfirmEliminar(null)}>
                Cancelar
              </button>
              <button className="pa-delete-confirm-btn" onClick={confirmarEliminar}>
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PanelAdministrador;