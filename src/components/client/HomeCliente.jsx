import { useState, useEffect } from "react";
import "../../styles/homeCliente.css";
import MisVehiculos from "./MisVehiculos";
import { actualizarUsuario, obtenerUsuarioPorId } from "../../services/usuarioService";
import MisReservas from "./MisReservas";
import BuscadorParqueadero from "./BuscadorParqueadero";

const SECCIONES = {
  inicio:    "inicio",
  reservas:  "reservas",
  buscador:  "buscador",
  vehiculos: "vehiculos",
  perfil:    "perfil",
};

function HomeCliente() {
  const [seccion, setSeccion]           = useState(SECCIONES.inicio);
  const [usuario, setUsuario]           = useState(null);
  const [sidebarAbierto, setSidebarAbierto] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem("usuario");
    if (data) setUsuario(JSON.parse(data));
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    window.location.href = "/";
  };

  return (
    <div className="hc-root">
      {/* Sidebar */}
      <aside className={`hc-sidebar ${sidebarAbierto ? "" : "hc-sidebar-collapsed"}`}>
        <div className="hc-sidebar-top">
          <div className="hc-sidebar-logo">
            <div className="hc-logo-mark">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 3C6 3 3 6 3 10C7 10 10 8 10 8C10 8 13 10 17 10C17 6 14 3 10 3Z" fill="white" opacity="0.9"/>
                <path d="M10 8C10 8 7 10 3 10C3 13.5 5 16 8 17L10 13L12 17C15 16 17 13.5 17 10C13 10 10 8 10 8Z" fill="white" opacity="0.6"/>
              </svg>
            </div>
            {sidebarAbierto && <span className="hc-logo-text">EcoPark</span>}
          </div>
          <button className="hc-toggle-btn" onClick={() => setSidebarAbierto(!sidebarAbierto)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              {sidebarAbierto
                ? <path d="M10 3L4 8l6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                : <path d="M6 3l6 5-6 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              }
            </svg>
          </button>
        </div>

        {sidebarAbierto && usuario && (
          <div className="hc-user-card">
            <div className="hc-user-avatar-lg">
              {usuario.nombre?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="hc-user-info">
              <div className="hc-user-name-sm">{usuario.nombre}</div>
              <div className="hc-user-email-sm">{usuario.email}</div>
            </div>
          </div>
        )}

        <nav className="hc-nav">
          {sidebarAbierto && <div className="hc-nav-label">Menú principal</div>}

          <button
            className={`hc-nav-item ${seccion === SECCIONES.inicio ? "hc-nav-active" : ""}`}
            onClick={() => setSeccion(SECCIONES.inicio)}
            title="Inicio"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <path d="M2 7.5L8.5 2 15 7.5V15H11V11H6v4H2V7.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
            </svg>
            {sidebarAbierto && <span>Inicio</span>}
          </button>

          <button
            className={`hc-nav-item ${seccion === SECCIONES.reservas ? "hc-nav-active" : ""}`}
            onClick={() => setSeccion(SECCIONES.reservas)}
            title="Mis reservas"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <rect x="2" y="3" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M5 1v3M12 1v3M2 7h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              <path d="M5 10h4M5 13h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            {sidebarAbierto && <span>Mis reservas</span>}
          </button>

          <button
            className={`hc-nav-item ${seccion === SECCIONES.vehiculos ? "hc-nav-active" : ""}`}
            onClick={() => setSeccion(SECCIONES.vehiculos)}
            title="Mis vehículos"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <path d="M2.5 11l1.8-4.5h8.4L14.5 11" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
              <rect x="1.5" y="11" width="14" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
              <circle cx="5" cy="15" r="1.2" stroke="currentColor" strokeWidth="1.4"/>
              <circle cx="12" cy="15" r="1.2" stroke="currentColor" strokeWidth="1.4"/>
            </svg>
            {sidebarAbierto && <span>Mis vehículos</span>}
          </button>

          <button
            className={`hc-nav-item ${seccion === SECCIONES.buscador ? "hc-nav-active" : ""}`}
            onClick={() => setSeccion(SECCIONES.buscador)}
            title="Buscar parqueadero"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <circle cx="7.5" cy="7.5" r="5" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M11.5 11.5l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            {sidebarAbierto && <span>Buscar parqueadero</span>}
          </button>

          <button
            className={`hc-nav-item ${seccion === SECCIONES.perfil ? "hc-nav-active" : ""}`}
            onClick={() => setSeccion(SECCIONES.perfil)}
            title="Mi perfil"
          >
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <circle cx="8.5" cy="6" r="3" stroke="currentColor" strokeWidth="1.4"/>
              <path d="M2.5 15c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            {sidebarAbierto && <span>Mi perfil</span>}
          </button>
        </nav>

        <div className="hc-sidebar-footer">
          <button className="hc-logout-btn" onClick={cerrarSesion} title="Cerrar sesión">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              <path d="M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {sidebarAbierto && <span>Cerrar sesión</span>}
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="hc-main">
        {seccion === SECCIONES.inicio    && <VistaInicio usuario={usuario} setSeccion={setSeccion} />}
        {seccion === SECCIONES.reservas  && <MisReservas usuario={usuario} />}
        {seccion === SECCIONES.vehiculos && <MisVehiculos usuario={usuario} />}
        {seccion === SECCIONES.buscador  && <BuscadorParqueadero />}
        {seccion === SECCIONES.perfil    && <VistaPerfil usuario={usuario} setUsuario={setUsuario} />}
      </main>
    </div>
  );
}

/* ─── VISTA INICIO ─── */
function VistaInicio({ usuario, setSeccion }) {
  const hora = new Date().getHours();
  const saludo = hora < 12 ? "Buenos días" : hora < 18 ? "Buenas tardes" : "Buenas noches";

  return (
    <div className="hc-view">
      {/* Hero */}
      <div className="hc-hero">
        <div className="hc-hero-text">
          <p className="hc-eyebrow">Panel de cliente</p>
          <h1 className="hc-hero-title">
            {saludo},<br />
            <span>{usuario?.nombre?.split(" ")[0] || "Usuario"}</span>
          </h1>
          <p className="hc-hero-sub">¿Qué necesitas hoy?</p>
        </div>
        <div className="hc-hero-badge">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="24" fill="rgba(255,255,255,0.12)"/>
            <path d="M24 10C16 10 10 16 10 24C18 24 24 20 24 20C24 20 30 24 38 24C38 16 32 10 24 10Z" fill="white" opacity="0.9"/>
            <path d="M24 20C24 20 18 24 10 24C10 31 14 36 20 38L24 30L28 38C34 36 38 31 38 24C30 24 24 20 24 20Z" fill="white" opacity="0.6"/>
          </svg>
          <div className="hc-hero-badge-text">EcoPark</div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="hc-quick-grid">
        <button className="hc-quick-card hc-quick-primary" onClick={() => setSeccion("buscador")}>
          <div className="hc-quick-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="white" strokeWidth="1.8"/>
              <path d="M16.5 16.5l4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div className="hc-quick-title">Buscar parqueadero</div>
            <div className="hc-quick-sub">Encuentra un espacio cerca</div>
          </div>
          <svg className="hc-quick-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <button className="hc-quick-card" onClick={() => setSeccion("reservas")}>
          <div className="hc-quick-icon hc-icon-green">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="2" y="4" width="18" height="16" rx="2.5" stroke="#2e7d32" strokeWidth="1.6"/>
              <path d="M6 2v4M16 2v4M2 9h18" stroke="#2e7d32" strokeWidth="1.6" strokeLinecap="round"/>
              <path d="M6 13h6M6 16.5h3" stroke="#2e7d32" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div className="hc-quick-title hc-title-dark">Mis reservas</div>
            <div className="hc-quick-sub">Revisa tus reservas activas</div>
          </div>
          <svg className="hc-quick-arrow hc-arrow-dark" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="#2e7d32" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <button className="hc-quick-card" onClick={() => setSeccion("vehiculos")}>
          <div className="hc-quick-icon hc-icon-orange">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M3 14l2.5-6h11L19 14" stroke="#e65100" strokeWidth="1.6" strokeLinejoin="round"/>
              <rect x="2" y="14" width="18" height="5" rx="2" stroke="#e65100" strokeWidth="1.6"/>
              <circle cx="6" cy="19" r="1.5" stroke="#e65100" strokeWidth="1.6"/>
              <circle cx="16" cy="19" r="1.5" stroke="#e65100" strokeWidth="1.6"/>
            </svg>
          </div>
          <div>
            <div className="hc-quick-title hc-title-dark">Mis vehículos</div>
            <div className="hc-quick-sub">Gestiona tus vehículos</div>
          </div>
          <svg className="hc-quick-arrow hc-arrow-orange" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="#e65100" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <button className="hc-quick-card" onClick={() => setSeccion("perfil")}>
          <div className="hc-quick-icon hc-icon-blue">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <circle cx="11" cy="8" r="4" stroke="#1565c0" strokeWidth="1.6"/>
              <path d="M3 20c0-4.418 3.582-7 8-7s8 2.582 8 7" stroke="#1565c0" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div className="hc-quick-title hc-title-dark">Mi perfil</div>
            <div className="hc-quick-sub">Ver y editar tu información</div>
          </div>
          <svg className="hc-quick-arrow hc-arrow-blue" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="#1565c0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Info card */}
      <div className="hc-info-card">
        <div className="hc-info-icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="#2e7d32" strokeWidth="1.5"/>
            <path d="M10 9v5M10 7v.5" stroke="#2e7d32" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="hc-info-text">
          Aplicación en desarrollo. ¡Te damos la bienvenida a nuestra versión de prueba! Explora la plataforma y descubre todo lo que estamos diseñando para ti.
        </p>
      </div>
    </div>
  );
}

/* ─── VISTA PERFIL ─── */
function VistaPerfil({ usuario, setUsuario }) {
  const [editando, setEditando]         = useState(false);
  const [form, setForm]                 = useState(usuario || {});
  const [guardado, setGuardado]         = useState(false);
  const [guardando, setGuardando]       = useState(false);
  const [error, setError]               = useState("");

  // ── Estado para cambio de contraseña ──
  const [contraSeccion, setContraSeccion]       = useState(false);
  const [contrasenaActual, setContrasenaActual] = useState("");
  const [nuevaContrasena, setNuevaContrasena]   = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mostrarActual, setMostrarActual]       = useState(false);
  const [mostrarNueva, setMostrarNueva]         = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [errorContra, setErrorContra]           = useState("");
  const [contraGuardada, setContraGuardada]     = useState(false);
  const [guardandoContra, setGuardandoContra]   = useState(false);

  useEffect(() => { if (usuario) setForm(usuario); }, [usuario]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setError("");
  };

  const guardar = async () => {
    try {
      setGuardando(true);
      setError("");
      const id = form.idUsuario || form.id;
      await actualizarUsuario(id, form);
      localStorage.setItem("usuario", JSON.stringify(form));
      setUsuario(form);
      setEditando(false);
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2500);
    } catch (e) {
      setError("Error al guardar los cambios. Intenta de nuevo.");
      console.error(e);
    } finally {
      setGuardando(false);
    }
  };

  const guardarContrasena = async () => {
    setErrorContra("");
    if (!contrasenaActual) return setErrorContra("Ingresa tu contraseña actual.");
    if (!nuevaContrasena || nuevaContrasena.length < 6)
      return setErrorContra("La nueva contraseña debe tener al menos 6 caracteres.");
    if (nuevaContrasena !== confirmarContrasena)
      return setErrorContra("Las contraseñas nuevas no coinciden.");

    try {
      setGuardandoContra(true);
      const id = usuario?.idUsuario || usuario?.id;

      // Se consulta el usuario directamente al backend (no el que está en
      // localStorage, que puede estar desactualizado) para comparar la
      // contraseña actual contra el valor real guardado en la base de datos.
      const usuarioActual = await obtenerUsuarioPorId(id);

      if (contrasenaActual !== (usuarioActual?.contrasena || "")) {
        setErrorContra("La contraseña actual no es correcta.");
        return;
      }

      const payload = { ...usuarioActual, contrasena: nuevaContrasena };
      await actualizarUsuario(id, payload);
      const updated = { ...usuario, contrasena: nuevaContrasena };
      localStorage.setItem("usuario", JSON.stringify(updated));
      setUsuario(updated);
      setContrasenaActual("");
      setNuevaContrasena("");
      setConfirmarContrasena("");
      setContraSeccion(false);
      setContraGuardada(true);
      setTimeout(() => setContraGuardada(false), 3000);
    } catch (e) {
      setErrorContra("Error al actualizar la contraseña.");
      console.error(e);
    } finally {
      setGuardandoContra(false);
    }
  };

  const cancelarContrasena = () => {
    setContraSeccion(false);
    setContrasenaActual("");
    setNuevaContrasena("");
    setConfirmarContrasena("");
    setErrorContra("");
  };

  const ROLES_LABEL = { 1: "Cliente", 2: "Administrador", 3: "Colaborador" };
  const idRol = form?.rol?.idRol || form?.rol;

  const EyeIcon = ({ visible }) => visible ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

  return (
    <div className="hc-view">
      <div className="hc-view-header">
        <p className="hc-eyebrow">Mi cuenta</p>
        <h1 className="hc-view-title">Mi perfil</h1>
        <p className="hc-view-sub">Tu información personal y configuración de cuenta</p>
      </div>

      {/* ── Tarjeta info personal ── */}
      <div className="hc-perfil-card">
        <div className="hc-perfil-top">
          <div className="hc-perfil-avatar">
            {form.nombre?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <div className="hc-perfil-name">{form.nombre || "Usuario"}</div>
            <div className="hc-perfil-email">{form.email}</div>
            {idRol && (
              <span className="hc-perfil-rol">{ROLES_LABEL[idRol] || "Cliente"}</span>
            )}
          </div>
          {!editando && (
            <button className="hc-edit-btn" onClick={() => { setEditando(true); setError(""); }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              </svg>
              Editar
            </button>
          )}
        </div>

        {guardado && (
          <div className="hc-success-banner">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <circle cx="7.5" cy="7.5" r="6.5" stroke="#2e7d32" strokeWidth="1.3"/>
              <path d="M4.5 7.5l2 2 4-4" stroke="#2e7d32" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Cambios guardados correctamente
          </div>
        )}

        {contraGuardada && (
          <div className="hc-success-banner">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <circle cx="7.5" cy="7.5" r="6.5" stroke="#2e7d32" strokeWidth="1.3"/>
              <path d="M4.5 7.5l2 2 4-4" stroke="#2e7d32" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Contraseña actualizada correctamente
          </div>
        )}

        {error && <div className="hc-perfil-error">{error}</div>}

        {/* Campos info */}
        <div className="hc-perfil-fields">
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Nombre completo</label>
            {editando
              ? <input className="hc-perfil-input" name="nombre" value={form.nombre || ""} onChange={handleChange}/>
              : <div className="hc-perfil-value">{form.nombre || "—"}</div>}
          </div>
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Correo electrónico</label>
            {editando
              ? <input className="hc-perfil-input" type="email" name="email" value={form.email || ""} onChange={handleChange}/>
              : <div className="hc-perfil-value">{form.email || "—"}</div>}
          </div>
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Celular</label>
            {editando
              ? <input className="hc-perfil-input" name="celular" value={form.celular || ""} onChange={handleChange}/>
              : <div className="hc-perfil-value">{form.celular || "—"}</div>}
          </div>
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Método de pago</label>
            {editando ? (
              <select className="hc-perfil-input hc-perfil-select" name="metodoPago" value={form.metodoPago || ""} onChange={handleChange}>
                <option value="">— Selecciona —</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="PSE">PSE</option>
                <option value="Nequi">Nequi</option>
              </select>
            ) : (
              <div className="hc-perfil-value">{form.metodoPago || "—"}</div>
            )}
          </div>
          <div className="hc-perfil-field hc-perfil-field-full">
            <label className="hc-perfil-label">Discapacidad</label>
            {editando ? (
              <label className="hc-check-label">
                <input type="checkbox" name="discapacidad" checked={form.discapacidad || false} onChange={handleChange} className="rp-checkbox-input"/>
                <span className="rp-checkbox-custom">
                  {form.discapacidad && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M1.5 5l2.5 2.5L8.5 2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </span>
                <span className="rp-checkbox-text">Tengo alguna discapacidad</span>
              </label>
            ) : (
              <span className={`hc-disc-badge ${form.discapacidad ? "hc-disc-si" : "hc-disc-no"}`}>
                {form.discapacidad ? "Sí" : "No"}
              </span>
            )}
          </div>
        </div>

        {editando && (
          <div className="hc-perfil-actions">
            <button className="hc-cancel-btn" onClick={() => { setForm(usuario); setEditando(false); setError(""); }}>
              Cancelar
            </button>
            <button className="hc-save-btn" onClick={guardar} disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar cambios"}
              {!guardando && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7h10M8 3l4 4-4 4" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          </div>
        )}
      </div>

      {/* ── Tarjeta cambio de contraseña ── */}
      <div className="hc-perfil-card hc-contra-card">
        <div className="hc-contra-header">
          <div className="hc-contra-header-left">
            <div className="hc-contra-icon">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="3" y="8" width="12" height="8" rx="2" stroke="#2e7d32" strokeWidth="1.4"/>
                <path d="M6 8V6a3 3 0 016 0v2" stroke="#2e7d32" strokeWidth="1.4" strokeLinecap="round"/>
                <circle cx="9" cy="12" r="1.2" fill="#2e7d32"/>
              </svg>
            </div>
            <div>
              <div className="hc-contra-title">Contraseña</div>
              <div className="hc-contra-sub">Actualiza tu contraseña de acceso</div>
            </div>
          </div>
          {!contraSeccion && (
            <button className="hc-edit-btn" onClick={() => setContraSeccion(true)}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              </svg>
              Cambiar
            </button>
          )}
        </div>

        {!contraSeccion && (
          <div className="hc-contra-placeholder">
            <span className="hc-contra-dots">••••••••</span>
            <span className="hc-contra-hint">Haz clic en "Cambiar" para actualizar tu contraseña</span>
          </div>
        )}

        {contraSeccion && (
          <div className="hc-contra-form">
            {errorContra && (
              <div className="hc-perfil-error">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="6" stroke="#e53935" strokeWidth="1.2"/>
                  <path d="M7 4v3.5M7 9.5v.5" stroke="#e53935" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                {errorContra}
              </div>
            )}

            {/* Contraseña actual */}
            <div className="hc-contra-field">
              <label className="hc-perfil-label">Contraseña actual <span className="hc-required">*</span></label>
              <div className="hc-contra-input-wrap">
                <input
                  className="hc-perfil-input"
                  type={mostrarActual ? "text" : "password"}
                  placeholder="Tu contraseña actual"
                  value={contrasenaActual}
                  onChange={(e) => { setContrasenaActual(e.target.value); setErrorContra(""); }}
                />
                <button type="button" className="hc-contra-eye" onClick={() => setMostrarActual(!mostrarActual)}>
                  <EyeIcon visible={mostrarActual} />
                </button>
              </div>
            </div>

            {/* Nueva contraseña */}
            <div className="hc-contra-row">
              <div className="hc-contra-field">
                <label className="hc-perfil-label">Nueva contraseña <span className="hc-required">*</span></label>
                <div className="hc-contra-input-wrap">
                  <input
                    className="hc-perfil-input"
                    type={mostrarNueva ? "text" : "password"}
                    placeholder="Mínimo 6 caracteres"
                    value={nuevaContrasena}
                    onChange={(e) => { setNuevaContrasena(e.target.value); setErrorContra(""); }}
                  />
                  <button type="button" className="hc-contra-eye" onClick={() => setMostrarNueva(!mostrarNueva)}>
                    <EyeIcon visible={mostrarNueva} />
                  </button>
                </div>
              </div>
              <div className="hc-contra-field">
                <label className="hc-perfil-label">Confirmar contraseña <span className="hc-required">*</span></label>
                <div className="hc-contra-input-wrap">
                  <input
                    className={`hc-perfil-input ${confirmarContrasena && nuevaContrasena !== confirmarContrasena ? "hc-input-mismatch" : ""}`}
                    type={mostrarConfirmar ? "text" : "password"}
                    placeholder="Repite la nueva contraseña"
                    value={confirmarContrasena}
                    onChange={(e) => { setConfirmarContrasena(e.target.value); setErrorContra(""); }}
                  />
                  <button type="button" className="hc-contra-eye" onClick={() => setMostrarConfirmar(!mostrarConfirmar)}>
                    <EyeIcon visible={mostrarConfirmar} />
                  </button>
                </div>
                {confirmarContrasena && nuevaContrasena !== confirmarContrasena && (
                  <span className="hc-contra-mismatch-hint">Las contraseñas no coinciden</span>
                )}
              </div>
            </div>

            <div className="hc-perfil-actions">
              <button className="hc-cancel-btn" onClick={cancelarContrasena}>
                Cancelar
              </button>
              <button
                className="hc-save-btn"
                onClick={guardarContrasena}
                disabled={guardandoContra}
              >
                {guardandoContra ? "Actualizando..." : "Actualizar contraseña"}
                {!guardandoContra && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7h10M8 3l4 4-4 4" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomeCliente;