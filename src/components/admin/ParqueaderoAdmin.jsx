import { useState, useEffect, useRef } from "react";
import {
  listarParqueaderos,
  crearParqueadero,
  actualizarParqueadero,
  eliminarParqueadero,
} from "../../services/parqueaderoService";
import { useNavigate } from "react-router-dom";
import SidebarAdmin from "./SidebarAdmin";
import "../../styles/parqueaderoAdmin.css";
import { obtenerIdsParqueaderosAsignados } from "../../routes/sesion.js";
import { useToast } from "../../context/ToastContext";

const TIPOS = ["mixto", "carros", "motos"];

const TIPO_COLORS = {
  mixto:   { color: "#1565c0", bg: "#e3f2fd" },
  carros:  { color: "#2e7d32", bg: "#e8f5e9" },
  motos:   { color: "#e65100", bg: "#fff3e0" },
};

const EMPTY_FORM = {
  nombre: "",
  direccion: "",
  capacidadCarros: "",
  capacidadMotos: "",
  gpsLat: "",
  gpsLng: "",
  tipo: "mixto",
};

function obtenerUsuarioSesion() {
  try {
    return JSON.parse(localStorage.getItem("usuario") || "{}");
  } catch {
    return {};
  }
}

function ParqueaderoAdmin() {
  const toast = useToast();
  const usuarioSesion = obtenerUsuarioSesion();
  const idRolSesion = Number(usuarioSesion?.rol?.idRol ?? usuarioSesion?.rol ?? 0);
  const esColaborador = idRolSesion === 3;
  const idsParqueaderosAsignados = obtenerIdsParqueaderosAsignados(usuarioSesion);

  const [parqueaderos, setParqueaderos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [paginaActual, setPaginaActual] = useState(1);
  const [modal, setModal] = useState(null);       // null | { modo: "crear"|"editar", data }
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [vistaActiva, setVistaActiva] = useState("lista"); // "lista" | "mapa"
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersRef = useRef([]);
  const porPagina = 10;
  const navigate = useNavigate();

  useEffect(() => {
    cargar();
  }, []);

  // Inicializar / actualizar mapa cuando cambia la vista o los datos
  useEffect(() => {
    if (vistaActiva !== "mapa") return;

    // Cargar Leaflet dinámicamente si no está
    const initMap = () => {
      if (!window.L) return;
      const L = window.L;

      if (!leafletMapRef.current) {
        leafletMapRef.current = L.map(mapRef.current).setView([4.5709, -74.2973], 6);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
        }).addTo(leafletMapRef.current);
      }

      // Limpiar markers anteriores
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      const validos = parqueaderos.filter(
        (p) => p.gpsLat != null && p.gpsLng != null
      );

      validos.forEach((p) => {
        const marker = L.marker([p.gpsLat, p.gpsLng])
          .addTo(leafletMapRef.current)
          .bindPopup(
            `<div style="font-family:'DM Sans',sans-serif;min-width:160px">
              <strong style="font-size:14px;color:#1b3a1e">${p.nombre}</strong><br/>
              <span style="font-size:12px;color:#555">${p.direccion}</span><br/>
              <span style="font-size:11px;color:#888;margin-top:4px;display:block">
                🚗 ${p.capacidadCarros} carros &nbsp;·&nbsp; 🏍️ ${p.capacidadMotos} motos
              </span>
              <span style="font-size:11px;color:#888">${p.tipo}</span>
            </div>`
          );
        markersRef.current.push(marker);
      });

      if (validos.length > 0) {
        const group = L.featureGroup(markersRef.current);
        leafletMapRef.current.fitBounds(group.getBounds().pad(0.2));
      }
    };

    if (window.L) {
      setTimeout(initMap, 50);
    } else {
      // Cargar CSS y JS de Leaflet
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      if (!document.getElementById("leaflet-js")) {
        const script = document.createElement("script");
        script.id = "leaflet-js";
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        script.onload = () => setTimeout(initMap, 50);
        document.head.appendChild(script);
      }
    }
  }, [vistaActiva, parqueaderos]);

  const cargar = async () => {
    try {
      setCargando(true);
      const data = await listarParqueaderos();
      // Un colaborador solo debe ver/gestionar los parqueaderos que le asignaron
      const dataVisible = esColaborador
        ? data.filter((p) => idsParqueaderosAsignados.includes(p.idParqueadero))
        : data;
      setParqueaderos(dataVisible);
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };


  // Filtrado
  const filtrados = parqueaderos.filter((p) => {
    const q = busqueda.toLowerCase();
    const coincide =
      p.nombre?.toLowerCase().includes(q) ||
      p.direccion?.toLowerCase().includes(q);
    const tipo = filtroTipo === "todos" || p.tipo === filtroTipo;
    return coincide && tipo;
  });

  useEffect(() => { setPaginaActual(1); }, [busqueda, filtroTipo]);

  const totalPaginas = Math.ceil(filtrados.length / porPagina);
  const inicio = (paginaActual - 1) * porPagina;
  const paginados = filtrados.slice(inicio, inicio + porPagina);

  const stats = {
    total: parqueaderos.length,
    carros: parqueaderos.reduce((s, p) => s + (p.capacidadCarros || 0), 0),
    motos:  parqueaderos.reduce((s, p) => s + (p.capacidadMotos  || 0), 0),
  };

  // Modal
  const abrirCrear = () => setModal({ modo: "crear", data: { ...EMPTY_FORM } });
  const abrirEditar = (p) => setModal({ modo: "editar", data: { ...p } });
  const cerrarModal = () => setModal(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setModal((prev) => ({ ...prev, data: { ...prev.data, [name]: value } }));
  };

  const guardar = async () => {
    try {
      setGuardando(true);
      const payload = {
        ...modal.data,
        capacidadCarros: Number(modal.data.capacidadCarros),
        capacidadMotos:  Number(modal.data.capacidadMotos),
        gpsLat: parseFloat(modal.data.gpsLat),
        gpsLng: parseFloat(modal.data.gpsLng),
      };
      if (modal.modo === "crear") {
        await crearParqueadero(payload);
      } else {
        await actualizarParqueadero(modal.data.idParqueadero, payload);
      }
      cerrarModal();
      await cargar();
    } catch (e) {
      toast.error("Error al guardar parqueadero");
      console.error(e);
    } finally {
      setGuardando(false);
    }
  };

  const confirmar = async () => {
    try {
      await eliminarParqueadero(confirmEliminar.idParqueadero);
      setConfirmEliminar(null);
      await cargar();
    } catch (e) {
      toast.error("Error al eliminar: " + e.message);
      console.error(e);
    }
  };

  return (
    <div className="pk-root">
      {/* ── Sidebar ── */}
      <SidebarAdmin />

      {/* ── Main ── */}
      <main className="pk-main">
        {/* Topbar */}
        <div className="pk-topbar">
          <div>
            <h1 className="pk-page-title">Gestión de Parqueaderos</h1>
            <p className="pk-page-sub">
              {esColaborador
                ? idsParqueaderosAsignados.length > 1
                  ? "Datos de los parqueaderos que tienes asignados"
                  : "Datos del parqueadero que tienes asignado"
                : "Administra ubicaciones, capacidades y tipos de parqueadero"}
            </p>
          </div>
          <div className="pk-topbar-actions">
            <button className="pk-refresh-btn" onClick={cargar}>Actualizar</button>
            {!esColaborador && (
              <button className="pk-create-btn" onClick={abrirCrear}>+ Nuevo parqueadero</button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="pk-stats-grid">
          <div className="pk-stat-card">
            <div className="pk-stat-num">{stats.total}</div>
            <div className="pk-stat-lbl">Total parqueaderos</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">{stats.carros}</div>
            <div className="pk-stat-lbl">Capacidad total carros</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">{stats.motos}</div>
            <div className="pk-stat-lbl">Capacidad total motos</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">
              {parqueaderos.filter((p) => p.tipo === "mixto").length}
            </div>
            <div className="pk-stat-lbl">Mixtos</div>
          </div>
        </div>

        {/* Filtros + toggle vista */}
        <div className="pk-filters">
          <div className="pk-search-wrap">
            <input
              className="pk-search"
              type="text"
              placeholder="Buscar por nombre o dirección..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="pk-tipo-filters">
            {["todos", ...TIPOS].map((t) => (
              <button
                key={t}
                className={`pk-filter-btn ${filtroTipo === t ? "pk-filter-active" : ""}`}
                onClick={() => setFiltroTipo(t)}
              >
                {t === "todos" ? "Todos" : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className="pk-vista-toggle">
            <button
              className={`pk-vista-btn ${vistaActiva === "lista" ? "pk-vista-active" : ""}`}
              onClick={() => setVistaActiva("lista")}
            >
              Lista
            </button>
            <button
              className={`pk-vista-btn ${vistaActiva === "mapa" ? "pk-vista-active" : ""}`}
              onClick={() => setVistaActiva("mapa")}
            >
              Mapa
            </button>
          </div>
        </div>

        {/* Contenido: lista o mapa */}
        {vistaActiva === "lista" ? (
          <>
            <div className="pk-table-wrap">
              {cargando ? (
                <div className="pk-loading">
                  <div className="pk-spinner"></div>
                  <span>Cargando parqueaderos...</span>
                </div>
              ) : filtrados.length === 0 ? (
                <div className="pk-empty"><p>No se encontraron parqueaderos</p></div>
              ) : (
                <table className="pk-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Dirección</th>
                      <th>Carros</th>
                      <th>Motos</th>
                      <th>Tipo</th>
                      <th>Coordenadas</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginados.map((p) => {
                      const tc = TIPO_COLORS[p.tipo] || { color: "#555", bg: "#eee" };
                      return (
                        <tr key={p.idParqueadero}>
                          <td>
                            <div className="pk-nombre-cell">
                              <div className="pk-avatar">
                                {p.nombre?.charAt(0)?.toUpperCase() || "P"}
                              </div>
                              <span className="pk-nombre">{p.nombre}</span>
                            </div>
                          </td>
                          <td className="pk-td-sec">{p.direccion}</td>
                          <td className="pk-td-sec">{p.capacidadCarros}</td>
                          <td className="pk-td-sec">{p.capacidadMotos}</td>
                          <td>
                            <span className="pk-tipo-badge"
                              style={{ color: tc.color, background: tc.bg }}>
                              {p.tipo}
                            </span>
                          </td>
                          <td className="pk-td-sec pk-coords">
                            {p.gpsLat != null ? `${p.gpsLat}, ${p.gpsLng}` : "—"}
                          </td>
                          <td>
                            <div className="pk-actions">
                              <button className="pk-action-btn pk-edit-btn" onClick={() => abrirEditar(p)}>Editar</button>
                              {!esColaborador && (
                                <button className="pk-action-btn pk-delete-btn" onClick={() => setConfirmEliminar(p)}>Eliminar</button>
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

            <div className="pk-table-footer">
              <span>
                Mostrando {filtrados.length === 0 ? 0 : inicio + 1}–{Math.min(inicio + porPagina, filtrados.length)} de {filtrados.length} parqueaderos
              </span>
              <div className="pk-pagination">
                <button className="pk-page-btn" disabled={paginaActual === 1} onClick={() => setPaginaActual(paginaActual - 1)}>←</button>
                <span className="pk-page-info">Página {paginaActual} de {totalPaginas || 1}</span>
                <button className="pk-page-btn" disabled={paginaActual === totalPaginas || totalPaginas === 0} onClick={() => setPaginaActual(paginaActual + 1)}>→</button>
              </div>
            </div>
          </>
        ) : (
          <div className="pk-map-wrap">
            <div ref={mapRef} className="pk-map" />
            <div className="pk-map-legend">
              {parqueaderos
                .filter((p) => p.gpsLat != null)
                .map((p) => {
                  const tc = TIPO_COLORS[p.tipo] || { color: "#555", bg: "#eee" };
                  return (
                    <div key={p.idParqueadero} className="pk-legend-item">
                      <span className="pk-legend-dot" style={{ background: tc.color }} />
                      <span>{p.nombre}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </main>

      {/* ── Modal crear/editar ── */}
      {modal && (
        <div className="pk-modal-backdrop" onClick={cerrarModal}>
          <div className="pk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pk-modal-header">
              <div>
                <h2 className="pk-modal-title">
                  {modal.modo === "crear" ? "Nuevo parqueadero" : "Editar parqueadero"}
                </h2>
                <p className="pk-modal-sub">
                  {modal.modo === "crear" ? "Completa los datos del nuevo parqueadero" : "Modifica los datos del parqueadero"}
                </p>
              </div>
              <button className="pk-modal-close" onClick={cerrarModal}>✕</button>
            </div>

            <div className="pk-modal-body">
              <div className="pk-modal-field">
                <label className="pk-modal-label">Nombre</label>
                <input className="pk-modal-input" name="nombre" value={modal.data.nombre} onChange={handleChange} placeholder="EcoPark Centro" />
              </div>

              <div className="pk-modal-field">
                <label className="pk-modal-label">Dirección</label>
                <input className="pk-modal-input" name="direccion" value={modal.data.direccion} onChange={handleChange} placeholder="Calle 10 # 20-30" />
              </div>

              <div className="pk-modal-row">
                <div className="pk-modal-field">
                  <label className="pk-modal-label">Capacidad carros</label>
                  <input className="pk-modal-input" type="number" name="capacidadCarros" value={modal.data.capacidadCarros} onChange={handleChange} placeholder="50" />
                </div>
                <div className="pk-modal-field">
                  <label className="pk-modal-label">Capacidad motos</label>
                  <input className="pk-modal-input" type="number" name="capacidadMotos" value={modal.data.capacidadMotos} onChange={handleChange} placeholder="30" />
                </div>
              </div>

              <div className="pk-modal-row">
                <div className="pk-modal-field">
                  <label className="pk-modal-label">GPS Latitud</label>
                  <input className="pk-modal-input" type="number" step="any" name="gpsLat" value={modal.data.gpsLat} onChange={handleChange} placeholder="3.4516" />
                </div>
                <div className="pk-modal-field">
                  <label className="pk-modal-label">GPS Longitud</label>
                  <input className="pk-modal-input" type="number" step="any" name="gpsLng" value={modal.data.gpsLng} onChange={handleChange} placeholder="-76.532" />
                </div>
              </div>

              <div className="pk-modal-field">
                <label className="pk-modal-label">Tipo</label>
                <div className="pk-tipo-selector">
                  {TIPOS.map((t) => (
                    <label key={t} className={`pk-tipo-option ${modal.data.tipo === t ? "pk-tipo-selected" : ""}`}>
                      <input type="radio" name="tipo" value={t} checked={modal.data.tipo === t} onChange={handleChange} style={{ display: "none" }} />
                      <span>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="pk-modal-footer">
              <button className="pk-cancel-btn" onClick={cerrarModal}>Cancelar</button>
              <button className="pk-save-btn" onClick={guardar} disabled={guardando}>
                {guardando ? "Guardando..." : modal.modo === "crear" ? "Crear parqueadero" : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal confirmar eliminar ── */}
      {confirmEliminar && (
        <div className="pk-modal-backdrop" onClick={() => setConfirmEliminar(null)}>
          <div className="pk-modal pk-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="pk-modal-header">
              <h2 className="pk-modal-title">Eliminar parqueadero</h2>
              <button className="pk-modal-close" onClick={() => setConfirmEliminar(null)}>✕</button>
            </div>
            <div className="pk-modal-body">
              <p className="pk-confirm-text">
                ¿Estás seguro de que deseas eliminar <strong>{confirmEliminar.nombre}</strong>? Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="pk-modal-footer">
              <button className="pk-cancel-btn" onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button className="pk-delete-confirm-btn" onClick={confirmar}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ParqueaderoAdmin;