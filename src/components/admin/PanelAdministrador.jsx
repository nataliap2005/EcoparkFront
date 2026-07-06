import { useState, useEffect } from "react";
import {
  listarUsuarios,
  actualizarUsuario,
  eliminarUsuario,
} from "../../services/usuarioService";
import { listarParqueaderos } from "../../services/parqueaderoService";
import "../../styles/panelAdmin.css";
import { useNavigate } from "react-router-dom";
import SidebarAdmin from "./SidebarAdmin";
import { useToast } from "../../context/ToastContext";

const ROLES = {
  1: { label: "Cliente", color: "#4caf50", bg: "#e8f5e9" },
  2: { label: "Administrador", color: "#1565c0", bg: "#e3f2fd" },
  3: { label: "Colaborador", color: "#e65100", bg: "#fff3e0" },
};

// Compatibilidad: si el usuario viene con el formato antiguo de un solo
// parqueadero (`parqueaderoAsignado`), lo convertimos al nuevo formato de
// arreglo (`parqueaderosAsignados`) para que el resto del componente
// trabaje siempre con una lista.
function normalizarParqueaderosAsignados(usuario) {
  if (Array.isArray(usuario?.parqueaderosAsignados)) {
    return usuario.parqueaderosAsignados.filter(Boolean);
  }
  if (usuario?.parqueaderoAsignado) {
    return [usuario.parqueaderoAsignado];
  }
  return [];
}

function PanelAdministrador() {
  const toast = useToast();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("todos");
  const [modalUsuario, setModalUsuario] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [passwordRegenerado, setPasswordRegenerado] = useState(false);
  const [parqueaderosDisponibles, setParqueaderosDisponibles] = useState([]);

  const usuariosPorPagina = 10;
  const navigate = useNavigate();

  // Obtener usuario actual desde localStorage
  const usuarioActual = JSON.parse(localStorage.getItem("usuario") || "{}");
  const idActual = usuarioActual?.idUsuario;

  useEffect(() => {
    cargarUsuarios();
    listarParqueaderos()
      .then((data) => setParqueaderosDisponibles(Array.isArray(data) ? data : []))
      .catch((e) => console.error("Error al cargar parqueaderos:", e));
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
    setModalUsuario({
      ...usuario,
      parqueaderosAsignados: normalizarParqueaderosAsignados(usuario),
    });
  };

  const cerrarModal = () => {
    setModalUsuario(null);
  };

  const handleModalChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "rol") {
      const nuevoIdRol = Number(value);
      setModalUsuario({
        ...modalUsuario,
        rol: {
          idRol: nuevoIdRol,
          nombre: ROLES[value]?.label.toLowerCase(),
        },
        // Si deja de ser colaborador, se limpian los parqueaderos asignados
        parqueaderosAsignados:
          nuevoIdRol === 3 ? modalUsuario.parqueaderosAsignados || [] : [],
      });
      return;
    }

    setModalUsuario({
      ...modalUsuario,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // ── Manejo de la lista dinámica de parqueaderos asignados ──

  // Agrega un nuevo selector vacío (el "+" del formulario)
  const agregarParqueaderoSlot = () => {
    const actuales = modalUsuario.parqueaderosAsignados || [];
    setModalUsuario({
      ...modalUsuario,
      parqueaderosAsignados: [...actuales, { idParqueadero: "" }],
    });
  };

  // Cambia el parqueadero elegido en un selector específico
  const actualizarParqueaderoSlot = (index, value) => {
    const actuales = [...(modalUsuario.parqueaderosAsignados || [])];
    actuales[index] = value ? { idParqueadero: Number(value) } : { idParqueadero: "" };
    setModalUsuario({ ...modalUsuario, parqueaderosAsignados: actuales });
  };

  // Quita un selector de la lista
  const quitarParqueaderoSlot = (index) => {
    const actuales = [...(modalUsuario.parqueaderosAsignados || [])];
    actuales.splice(index, 1);
    setModalUsuario({ ...modalUsuario, parqueaderosAsignados: actuales });
  };

  const guardarCambios = async () => {
    try {
      setGuardando(true);
      const id = modalUsuario.idUsuario || modalUsuario.id;
      // Se descartan los selectores vacíos (sin parqueadero elegido) antes de guardar
      const payload = {
        ...modalUsuario,
        parqueaderosAsignados: (modalUsuario.parqueaderosAsignados || []).filter(
          (p) => p?.idParqueadero
        ),
      };
      await actualizarUsuario(id, payload);
      setUsuarios((prev) =>
        prev.map((u) => ((u.idUsuario || u.id) === id ? payload : u))
      );
      cerrarModal();
    } catch (error) {
      toast.error(error.message || "Error al actualizar usuario");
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
      toast.success(`Contraseña de ${usuario.nombre} restablecida a: Contrasena@123`, { duracion: 6000 });
    } catch (error) {
      toast.error("Error al regenerar contraseña");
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
        toast.warning(`El usuario con ID ${id} no existe en el servidor. Actualizando lista...`);
        setConfirmEliminar(null);
        await cargarUsuarios();
      } else {
        toast.error("Error al eliminar usuario: " + msg);
      }
      console.error(error);
    }
  };

  // Verifica si se puede eliminar a un usuario
  // Reglas para el botón "Eliminar" sobre un administrador:
  // 1. Nunca puedes eliminar tu propia cuenta mientras tienes la sesión
  //    iniciada con ella (sin importar si hay otros administradores).
  // 2. Nunca se puede eliminar al único administrador del sistema,
  //    aunque quien esté viendo la lista sea otro administrador distinto.
  const puedeEliminar = (usuario) => {
    const idUsuario = usuario.idUsuario;
    const esElMismoUsuario = String(idUsuario) === String(idActual);
    const idRol = Number(obtenerIdRol(usuario));

    if (idRol === 2) {
      if (esElMismoUsuario) {
        return {
          permitido: false,
          razon: "No puedes eliminar tu propia cuenta de administrador mientras tienes la sesión iniciada",
        };
      }

      const totalAdmins = usuarios.filter((u) => Number(obtenerIdRol(u)) === 2).length;
      if (totalAdmins <= 1) {
        return {
          permitido: false,
          razon: "No puedes eliminar al único administrador del sistema",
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
                  const { permitido } = puedeEliminar(u);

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
                          {permitido && (
                            <button
                              className="pa-action-btn pa-delete-btn"
                              onClick={() => setConfirmEliminar(u)}
                            >
                              Eliminar
                            </button>
                          )}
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

              {String(obtenerIdRol(modalUsuario)) === "3" && (
                <div className="pa-modal-field">
                  <label className="pa-modal-label">Parqueaderos asignados</label>

                  {(modalUsuario.parqueaderosAsignados || []).map((p, index) => {
                    const idsYaElegidos = (modalUsuario.parqueaderosAsignados || [])
                      .map((x, i) => (i === index ? null : x?.idParqueadero))
                      .filter((id) => id != null && id !== "");

                    const opcionesSelect = parqueaderosDisponibles.filter(
                      (opt) => !idsYaElegidos.includes(opt.idParqueadero)
                    );

                    return (
                      <div key={index} className="pa-parqueadero-row">
                        <select
                          className="pa-modal-input"
                          value={p?.idParqueadero || ""}
                          onChange={(e) => actualizarParqueaderoSlot(index, e.target.value)}
                        >
                          <option value="">— Seleccionar parqueadero —</option>
                          {opcionesSelect.map((opt) => (
                            <option key={opt.idParqueadero} value={opt.idParqueadero}>
                              {opt.nombre}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="pa-parqueadero-remove-btn"
                          title="Quitar este parqueadero"
                          onClick={() => quitarParqueaderoSlot(index)}
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    className="pa-parqueadero-add-btn"
                    onClick={agregarParqueaderoSlot}
                    disabled={
                      (modalUsuario.parqueaderosAsignados || []).some(
                        (p) => !p?.idParqueadero
                      ) ||
                      (modalUsuario.parqueaderosAsignados || []).length >=
                        parqueaderosDisponibles.length
                    }
                  >
                    + Agregar otro parqueadero
                  </button>

                  <span className="pa-modal-hint">
                    El colaborador solo verá y gestionará la información de los
                    parqueaderos que le asignes aquí.
                  </span>
                </div>
              )}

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