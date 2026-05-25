import { useState, useEffect } from "react";
import {
  listarUsuarios,
  actualizarUsuario,
  eliminarUsuario,
} from "../../services/usuarioService";
import "../../styles/panelAdmin.css";
import { useNavigate } from "react-router-dom";
import SidebarAdmin from "./SidebarAdmin";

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
  const [paginaActual, setPaginaActual] = useState(1);
  const [passwordRegenerado, setPasswordRegenerado] = useState(false);

  const usuariosPorPagina = 10;
  const navigate = useNavigate();

  // Obtener usuario actual desde localStorage
  const usuarioActual = JSON.parse(localStorage.getItem("usuario") || "{}");
  const idActual = usuarioActual?.idUsuario;

  useEffect(() => {
    cargarUsuarios();
  }, []);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtroRol]);

  const obtenerIdRol = (usuario) => {
    return usuario.rol?.idRol || usuario.rol || null;
  };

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

  const handleModalChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "rol") {
      setModalUsuario({
        ...modalUsuario,
        rol: {
          idRol: Number(value),
          nombre: ROLES[value]?.label.toLowerCase(),
        },
      });
      return;
    }

    setModalUsuario({
      ...modalUsuario,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const guardarCambios = async () => {
    try {
      setGuardando(true);
      const id = modalUsuario.idUsuario || modalUsuario.id;
      await actualizarUsuario(id, modalUsuario);
      setUsuarios((prev) =>
        prev.map((u) => ((u.idUsuario || u.id) === id ? modalUsuario : u))
      );
      cerrarModal();
    } catch (error) {
      alert("Error al actualizar usuario");
      console.error(error);
    } finally {
      setGuardando(false);
    }
  };

  const regenerarContrasena = async (usuario) => {
    const id = usuario.idUsuario || usuario.id;
    const payload = { ...usuario, contrasena: "Contrasena@123" };
    try {
      await actualizarUsuario(id, payload);
      setUsuarios((prev) =>
        prev.map((u) => ((u.idUsuario || u.id) === id ? payload : u))
      );
      // Si el modal está abierto para este mismo usuario, actualizarlo también
      if (modalUsuario && (modalUsuario.idUsuario || modalUsuario.id) === id) {
        setModalUsuario(payload);
      }
      alert(`Contraseña de ${usuario.nombre} restablecida a: Contrasena@123`);
    } catch (error) {
      alert("Error al regenerar contraseña");
      console.error(error);
    }
  };

  const regenerarContrasenaModal = () => {
    setModalUsuario((prev) => ({ ...prev, contrasena: "Contrasena@123" }));
    setPasswordRegenerado(true);
    setTimeout(() => setPasswordRegenerado(false), 3000);
  };

  const confirmarEliminar = async () => {
    const id = confirmEliminar.idUsuario;
    try {
      await eliminarUsuario(id);
      setConfirmEliminar(null);
      // Recargar desde el backend para tener IDs siempre frescos
      await cargarUsuarios();
    } catch (error) {
      const msg = error?.message || "";
      if (msg.includes("404")) {
        alert(`El usuario con ID ${id} no existe en el servidor. Actualizando lista...`);
        setConfirmEliminar(null);
        await cargarUsuarios();
      } else {
        alert("Error al eliminar usuario: " + msg);
      }
      console.error(error);
    }
  };

  // Verifica si se puede eliminar a un usuario
  const puedeEliminar = (usuario) => {
    const idUsuario = usuario.idUsuario;
    const esElMismoUsuario = String(idUsuario) === String(idActual);

    if (!esElMismoUsuario) return { permitido: true };

    const idRol = Number(obtenerIdRol(usuario));
    if (idRol === 2) {
      const otrosAdmins = usuarios.filter((u) => {
        return Number(obtenerIdRol(u)) === 2 && String(u.idUsuario) !== String(idActual);
      });
      if (otrosAdmins.length === 0) {
        return {
          permitido: false,
          razon: "No puedes eliminarte porque eres el único administrador",
        };
      }
    }

    return { permitido: true };
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideBusqueda =
      u.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email?.toLowerCase().includes(busqueda.toLowerCase());

    const idRol = obtenerIdRol(u);
    const coincideRol =
      filtroRol === "todos" || String(idRol) === filtroRol;

    return coincideBusqueda && coincideRol;
  });

  const totalPaginas = Math.ceil(usuariosFiltrados.length / usuariosPorPagina);
  const indiceInicial = (paginaActual - 1) * usuariosPorPagina;
  const indiceFinal = indiceInicial + usuariosPorPagina;
  const usuariosPaginados = usuariosFiltrados.slice(indiceInicial, indiceFinal);

  const stats = {
    total: usuarios.length,
    clientes: usuarios.filter((u) => obtenerIdRol(u) === 1).length,
    admins: usuarios.filter((u) => obtenerIdRol(u) === 2).length,
    colaboradores: usuarios.filter((u) => obtenerIdRol(u) === 3).length,
  };

  return (
    <div className="pa-root">
      <SidebarAdmin />

      <main className="pa-main">
        {/* Topbar */}
        <div className="pa-topbar">
          <div>
            <h1 className="pa-page-title">Gestión de Usuarios</h1>
            <p className="pa-page-sub">
              Administra roles y datos de los usuarios registrados
            </p>
          </div>
          <button className="pa-refresh-btn" onClick={cargarUsuarios}>
            Actualizar
          </button>
        </div>

        {/* Stats */}
        <div className="pa-stats-grid">
          <div className="pa-stat-card">
            <div>
              <div className="pa-stat-num">{stats.total}</div>
              <div className="pa-stat-lbl">Total usuarios</div>
            </div>
          </div>
          <div className="pa-stat-card">
            <div>
              <div className="pa-stat-num">{stats.clientes}</div>
              <div className="pa-stat-lbl">Clientes</div>
            </div>
          </div>
          <div className="pa-stat-card">
            <div>
              <div className="pa-stat-num">{stats.admins}</div>
              <div className="pa-stat-lbl">Administradores</div>
            </div>
          </div>
          <div className="pa-stat-card">
            <div>
              <div className="pa-stat-num">{stats.colaboradores}</div>
              <div className="pa-stat-lbl">Colaboradores</div>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="pa-filters">
          <div className="pa-search-wrap">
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

        {/* Tabla — ocupa el espacio restante con scroll interno */}
        <div className="pa-table-wrap">
          {cargando ? (
            <div className="pa-loading">
              <div className="pa-spinner"></div>
              <span>Cargando usuarios...</span>
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div className="pa-empty">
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
                {usuariosPaginados.map((u) => {
                  const idRol = obtenerIdRol(u);
                  const { permitido, razon } = puedeEliminar(u);

                  return (
                    <tr key={u.idUsuario || u.id}>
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
                        {ROLES[idRol] ? (
                          <span
                            className="pa-rol-badge"
                            style={{ color: ROLES[idRol].color, background: ROLES[idRol].bg }}
                          >
                            {ROLES[idRol].label}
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
                          >
                            Editar
                          </button>
                          <button
                            className="pa-action-btn pa-regen-btn"
                            onClick={() => regenerarContrasena(u)}
                            title="Restablecer contraseña a Contrasena@123"
                          >
                            🔑 Contraseña
                          </button>
                          <button
                            className="pa-action-btn pa-delete-btn"
                            onClick={() => permitido && setConfirmEliminar(u)}
                            disabled={!permitido}
                            title={!permitido ? razon : ""}
                            style={!permitido ? { opacity: 0.4, cursor: "not-allowed" } : {}}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer con paginación — siempre visible */}
        <div className="pa-table-footer">
          <span>
            Mostrando {indiceInicial + 1}–{Math.min(indiceFinal, usuariosFiltrados.length)} de{" "}
            {usuariosFiltrados.length} usuarios
          </span>
          <div className="pa-pagination">
            <button
              className="pa-page-btn"
              disabled={paginaActual === 1}
              onClick={() => setPaginaActual(paginaActual - 1)}
            >
              ←
            </button>
            <span className="pa-page-info">
              Página {paginaActual} de {totalPaginas || 1}
            </span>
            <button
              className="pa-page-btn"
              disabled={paginaActual === totalPaginas || totalPaginas === 0}
              onClick={() => setPaginaActual(paginaActual + 1)}
            >
              →
            </button>
          </div>
        </div>
      </main>

      {/* Modal editar */}
      {modalUsuario && (
        <div className="pa-modal-backdrop" onClick={cerrarModal}>
          <div className="pa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pa-modal-header">
              <div>
                <h2 className="pa-modal-title">Editar usuario</h2>
                <p className="pa-modal-sub">Modifica los datos del usuario</p>
              </div>
              <button className="pa-modal-close" onClick={cerrarModal}>✕</button>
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

              <div className="pa-modal-field">
                <label className="pa-modal-label">Rol del usuario</label>
                <div className="pa-rol-selector">
                  {Object.entries(ROLES).map(([key, rol]) => (
                    <label
                      key={key}
                      className={`pa-rol-option ${
                        String(obtenerIdRol(modalUsuario)) === key ? "pa-rol-selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="rol"
                        value={key}
                        checked={String(obtenerIdRol(modalUsuario)) === key}
                        onChange={handleModalChange}
                        style={{ display: "none" }}
                      />
                      <span className="pa-rol-option-label">{rol.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pa-modal-checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="discapacidad"
                    checked={modalUsuario.discapacidad || false}
                    onChange={handleModalChange}
                  />
                  {" "}Tiene alguna discapacidad
                </label>
              </div>
            </div>

            <div className="pa-modal-footer pa-modal-footer-split">
              <button
                className="pa-regen-modal-btn"
                type="button"
                onClick={regenerarContrasenaModal}
                title="Establece la contraseña a Contrasena@123"
              >
                🔑 Regenerar contraseña
              </button>
              {passwordRegenerado && (
                <span className="pa-regen-ok">✓ Contraseña restablecida</span>
              )}
              <div className="pa-modal-footer-right">
                <button className="pa-cancel-btn" onClick={cerrarModal}>Cancelar</button>
                <button
                  className="pa-save-btn"
                  onClick={guardarCambios}
                  disabled={guardando}
                >
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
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
              <button className="pa-modal-close" onClick={() => setConfirmEliminar(null)}>✕</button>
            </div>
            <div className="pa-modal-body">
              <p className="pa-confirm-text">
                ¿Estás seguro de que deseas eliminar a{" "}
                <strong>{confirmEliminar.nombre}</strong>? Esta acción no se puede deshacer.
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