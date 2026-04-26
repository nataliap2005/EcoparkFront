import { useState, useEffect } from "react";
import "../styles/homeCliente.css";

const SECCIONES = {
  inicio: "inicio",
  reservas: "reservas",
  buscador: "buscador",
  perfil: "perfil",
};

function HomeCliente() {
  const [seccion, setSeccion] = useState(SECCIONES.inicio);
  const [usuario, setUsuario] = useState(null);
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
        {seccion === SECCIONES.inicio && <VistaInicio usuario={usuario} setSeccion={setSeccion} />}
        {seccion === SECCIONES.reservas && <VistaReservas />}
        {seccion === SECCIONES.buscador && <VistaBuscador />}
        {seccion === SECCIONES.perfil && <VistaPerfil usuario={usuario} setUsuario={setUsuario} />}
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
          Algunas funciones están en desarrollo. Pronto podrás reservar, pagar y gestionar todo desde aquí.
        </p>
      </div>
    </div>
  );
}

/* ─── VISTA RESERVAS ─── */
function VistaReservas() {
  return (
    <div className="hc-view">
      <div className="hc-view-header">
        <p className="hc-eyebrow">Cliente</p>
        <h1 className="hc-view-title">Mis reservas</h1>
        <p className="hc-view-sub">Aquí verás todas tus reservas activas e historial</p>
      </div>
      <EnConstruccion
        titulo="Módulo de reservas"
        mensaje="Próximamente podrás ver, crear y cancelar tus reservas de parqueadero desde aquí."
        icono={
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect x="4" y="8" width="32" height="28" rx="4" stroke="#d6e8d7" strokeWidth="2"/>
            <path d="M10 4v8M30 4v8M4 18h32" stroke="#d6e8d7" strokeWidth="2" strokeLinecap="round"/>
            <path d="M12 26h8M12 32h5" stroke="#d6e8d7" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        }
      />
    </div>
  );
}

/* ─── VISTA BUSCADOR ─── */
function VistaBuscador() {
  return (
    <div className="hc-view">
      <div className="hc-view-header">
        <p className="hc-eyebrow">Cliente</p>
        <h1 className="hc-view-title">Buscar parqueadero</h1>
        <p className="hc-view-sub">Encuentra el espacio perfecto cerca de tu destino</p>
      </div>
      <EnConstruccion
        titulo="Buscador de parqueaderos"
        mensaje="Pronto podrás buscar parqueaderos por ubicación, disponibilidad y precio en tiempo real."
        icono={
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <circle cx="18" cy="18" r="12" stroke="#d6e8d7" strokeWidth="2"/>
            <path d="M28 28l8 8" stroke="#d6e8d7" strokeWidth="2" strokeLinecap="round"/>
            <path d="M14 18h8M18 14v8" stroke="#d6e8d7" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        }
      />
    </div>
  );
}

/* ─── VISTA PERFIL ─── */
function VistaPerfil({ usuario, setUsuario }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState(usuario || {});
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    if (usuario) setForm(usuario);
  }, [usuario]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const guardar = () => {
    localStorage.setItem("usuario", JSON.stringify(form));
    setUsuario(form);
    setEditando(false);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2500);
  };

  const ROLES_LABEL = { 1: "Cliente", 2: "Administrador", 3: "Colaborador" };

  return (
    <div className="hc-view">
      <div className="hc-view-header">
        <p className="hc-eyebrow">Mi cuenta</p>
        <h1 className="hc-view-title">Mi perfil</h1>
        <p className="hc-view-sub">Tu información personal y configuración de cuenta</p>
      </div>

      <div className="hc-perfil-card">
        {/* Avatar y nombre */}
        <div className="hc-perfil-top">
          <div className="hc-perfil-avatar">
            {form.nombre?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <div className="hc-perfil-name">{form.nombre || "Usuario"}</div>
            <div className="hc-perfil-email">{form.email}</div>
            {form.rol && (
              <span className="hc-perfil-rol">
                {ROLES_LABEL[form.rol] || "Cliente"}
              </span>
            )}
          </div>
          {!editando && (
            <button className="hc-edit-btn" onClick={() => setEditando(true)}>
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

        <div className="hc-perfil-fields">
          {/* Nombre */}
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Nombre completo</label>
            {editando ? (
              <input className="hc-perfil-input" name="nombre" value={form.nombre || ""} onChange={handleChange}/>
            ) : (
              <div className="hc-perfil-value">{form.nombre || "—"}</div>
            )}
          </div>

          {/* Email */}
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Correo electrónico</label>
            {editando ? (
              <input className="hc-perfil-input" type="email" name="email" value={form.email || ""} onChange={handleChange}/>
            ) : (
              <div className="hc-perfil-value">{form.email || "—"}</div>
            )}
          </div>

          {/* Celular */}
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Celular</label>
            {editando ? (
              <input className="hc-perfil-input" name="celular" value={form.celular || ""} onChange={handleChange}/>
            ) : (
              <div className="hc-perfil-value">{form.celular || "—"}</div>
            )}
          </div>

          {/* Método de pago */}
          <div className="hc-perfil-field">
            <label className="hc-perfil-label">Método de pago</label>
            {editando ? (
              <input className="hc-perfil-input" name="metodoPago" value={form.metodoPago || ""} onChange={handleChange}/>
            ) : (
              <div className="hc-perfil-value">{form.metodoPago || "—"}</div>
            )}
          </div>

          {/* Discapacidad */}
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
            <button className="hc-cancel-btn" onClick={() => { setForm(usuario); setEditando(false); }}>
              Cancelar
            </button>
            <button className="hc-save-btn" onClick={guardar}>
              Guardar cambios
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── COMPONENTE EN CONSTRUCCIÓN ─── */
function EnConstruccion({ titulo, mensaje, icono }) {
  return (
    <div className="hc-construccion">
      <div className="hc-construccion-icon">{icono}</div>
      <div className="hc-construccion-tag">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <circle cx="5" cy="5" r="4" stroke="#e65100" strokeWidth="1.2"/>
          <path d="M5 3v2.5L6.5 7" stroke="#e65100" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        En construcción
      </div>
      <h2 className="hc-construccion-titulo">{titulo}</h2>
      <p className="hc-construccion-msg">{mensaje}</p>
      <div className="hc-construccion-barra">
        <div className="hc-construccion-progreso"></div>
      </div>
      <span className="hc-construccion-pct">Próximamente disponible</span>
    </div>
  );
}

export default HomeCliente;