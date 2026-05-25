import { listarHorarios, crearHorario, actualizarHorario, eliminarHorario } from "../../services/horariosService";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SidebarAdmin from "./SidebarAdmin";
import "../../styles/horarios.css";



const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

const DIAS_SHORT = { lunes: "Lun", martes: "Mar", "miércoles": "Mié", jueves: "Jue", viernes: "Vie", sábado: "Sáb", domingo: "Dom" };

const DIA_COLOR = {
  lunes:      "#1565c0",
  martes:     "#2e7d32",
  "miércoles":"#e65100",
  jueves:     "#6a1b9a",
  viernes:    "#00695c",
  sábado:     "#c62828",
  domingo:    "#f57f17",
};

const EMPTY_FORM = {
  parqueadero: { idParqueadero: "" },
  diaSemana: "lunes",
  horaApertura: "08:00",
  horaCierre: "20:00",
};

// Calcula horas de operación
const horasOperacion = (apertura, cierre) => {
  const [ah, am] = apertura.split(":").map(Number);
  const [ch, cm] = cierre.split(":").map(Number);
  const diff = (ch * 60 + cm) - (ah * 60 + am);
  return diff > 0 ? diff / 60 : 0;
};

// Formato hora "08:00:00" → "08:00"
const fmtHora = (h) => h?.slice(0, 5) ?? "";

// ─── Mini gráfico de cobertura semanal ───────────────────────────────────────
function CoverageChart({ horarios }) {
  return (
    <div className="hr-week-chart">
      {DIAS.map((dia) => {
        const h = horarios.filter((x) => x.diaSemana === dia);
        const total = h.reduce((acc, x) => acc + horasOperacion(fmtHora(x.horaApertura), fmtHora(x.horaCierre)), 0);
        const pct = Math.min((total / 12) * 100, 100);
        return (
          <div key={dia} className="hr-week-col">
            <div className="hr-week-bar-wrap">
              <div
                className="hr-week-bar"
                style={{ height: `${pct}%`, background: DIA_COLOR[dia] }}
                title={`${total.toFixed(1)}h`}
              />
            </div>
            <div className="hr-week-label">{DIAS_SHORT[dia]}</div>
            <div className="hr-week-val">{total > 0 ? `${total.toFixed(0)}h` : "—"}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Timeline visual del día ──────────────────────────────────────────────────
function DayTimeline({ horarios }) {
  const totalMinutos = 24 * 60;
  return (
    <div className="hr-timeline">
      <div className="hr-timeline-track">
        {horarios.map((h) => {
          const [ah, am] = fmtHora(h.horaApertura).split(":").map(Number);
          const [ch, cm] = fmtHora(h.horaCierre).split(":").map(Number);
          const start = ((ah * 60 + am) / totalMinutos) * 100;
          const width = (((ch * 60 + cm) - (ah * 60 + am)) / totalMinutos) * 100;
          return (
            <div
              key={h.idHorario}
              className="hr-timeline-block"
              style={{
                left: `${start}%`,
                width: `${Math.max(width, 1)}%`,
                background: DIA_COLOR[h.diaSemana],
              }}
              title={`${h.parqueadero?.nombre} · ${DIAS_SHORT[h.diaSemana]} ${fmtHora(h.horaApertura)}–${fmtHora(h.horaCierre)}`}
            />
          );
        })}
        {/* Marcas de horas */}
        {[0, 6, 12, 18, 24].map((h) => (
          <div key={h} className="hr-timeline-tick" style={{ left: `${(h / 24) * 100}%` }}>
            <span>{h === 24 ? "" : `${String(h).padStart(2, "0")}:00`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
function Horarios() {
  const [horarios, setHorarios] = useState([]);
  const [parqueaderos, setParqueaderos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroDia, setFiltroDia] = useState("todos");
  const [paginaActual, setPaginaActual] = useState(1);
  const [modal, setModal] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [error, setError] = useState("");
  const porPagina = 10;
  const navigate = useNavigate();

  useEffect(() => { cargar(); }, []);
  useEffect(() => { setPaginaActual(1); }, [busqueda, filtroDia]);

  const cargar = async () => {
    try {
      setCargando(true);
      // Reemplaza con tus llamadas reales:
      // const [h, p] = await Promise.all([listarHorarios(), listarParqueaderos()]);
      // setHorarios(h); setParqueaderos(p);

      // ── DATOS DEMO ──
      setParqueaderos([
        { idParqueadero: 1, nombre: "EcoPark Norte", direccion: "Av. 3N # 45-20", tipo: "mixto" },
        { idParqueadero: 2, nombre: "EcoPark Centro", direccion: "Calle 10 # 20-30", tipo: "mixto" },
        { idParqueadero: 3, nombre: "EcoPark Sur", direccion: "Cra. 1 # 5-60", tipo: "cubierto" },
      ]);
      setHorarios([
        { idHorario: 1, diaSemana: "lunes",      horaApertura: "08:00:00", horaCierre: "20:00:00", parqueadero: { idParqueadero: 2, nombre: "EcoPark Centro", direccion: "Calle 10 # 20-30" } },
        { idHorario: 2, diaSemana: "martes",     horaApertura: "08:00:00", horaCierre: "20:00:00", parqueadero: { idParqueadero: 2, nombre: "EcoPark Centro", direccion: "Calle 10 # 20-30" } },
        { idHorario: 3, diaSemana: "miércoles",  horaApertura: "09:00:00", horaCierre: "18:00:00", parqueadero: { idParqueadero: 1, nombre: "EcoPark Norte",  direccion: "Av. 3N # 45-20" } },
        { idHorario: 4, diaSemana: "jueves",     horaApertura: "07:00:00", horaCierre: "22:00:00", parqueadero: { idParqueadero: 3, nombre: "EcoPark Sur",    direccion: "Cra. 1 # 5-60" } },
        { idHorario: 5, diaSemana: "viernes",    horaApertura: "07:00:00", horaCierre: "23:00:00", parqueadero: { idParqueadero: 1, nombre: "EcoPark Norte",  direccion: "Av. 3N # 45-20" } },
        { idHorario: 6, diaSemana: "sábado",     horaApertura: "09:00:00", horaCierre: "14:00:00", parqueadero: { idParqueadero: 2, nombre: "EcoPark Centro", direccion: "Calle 10 # 20-30" } },
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };


  // ── KPIs ──
  const totalHoras = horarios.reduce((acc, h) => acc + horasOperacion(fmtHora(h.horaApertura), fmtHora(h.horaCierre)), 0);
  const promHoras  = horarios.length ? (totalHoras / horarios.length).toFixed(1) : 0;

  const diasCubiertos = new Set(horarios.map((h) => h.diaSemana)).size;

  // Parqueadero con más horarios
  const conteoPark = {};
  horarios.forEach((h) => {
    const k = h.parqueadero?.idParqueadero;
    if (k) conteoPark[k] = { nombre: h.parqueadero.nombre, count: (conteoPark[k]?.count || 0) + 1 };
  });
  const topPark = Object.values(conteoPark).sort((a, b) => b.count - a.count)[0];

  // Día con más horas totales
  const horasPorDia = {};
  DIAS.forEach((d) => {
    horasPorDia[d] = horarios
      .filter((h) => h.diaSemana === d)
      .reduce((acc, h) => acc + horasOperacion(fmtHora(h.horaApertura), fmtHora(h.horaCierre)), 0);
  });
  const topDia = Object.entries(horasPorDia).sort((a, b) => b[1] - a[1])[0];

  // ── Filtrado ──
  const filtrados = horarios.filter((h) => {
    const q = busqueda.toLowerCase();
    const coincide =
      h.parqueadero?.nombre?.toLowerCase().includes(q) ||
      h.diaSemana?.toLowerCase().includes(q) ||
      fmtHora(h.horaApertura).includes(q) ||
      fmtHora(h.horaCierre).includes(q);
    const dia = filtroDia === "todos" || h.diaSemana === filtroDia;
    return coincide && dia;
  });

  const totalPaginas = Math.ceil(filtrados.length / porPagina);
  const inicio       = (paginaActual - 1) * porPagina;
  const paginados    = filtrados.slice(inicio, inicio + porPagina);

  // ── Modal ──
  const abrirCrear  = () => { setError(""); setModal({ modo: "crear", data: { ...EMPTY_FORM } }); };
  const abrirEditar = (h) => {
    setError("");
    setModal({
      modo: "editar",
      data: {
        idHorario: h.idHorario,
        parqueadero: { idParqueadero: h.parqueadero?.idParqueadero ?? "" },
        diaSemana: h.diaSemana,
        horaApertura: fmtHora(h.horaApertura),
        horaCierre:   fmtHora(h.horaCierre),
      },
    });
  };
  const cerrarModal = () => { setModal(null); setError(""); };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "idParqueadero") {
      setModal((prev) => ({ ...prev, data: { ...prev.data, parqueadero: { idParqueadero: Number(value) } } }));
    } else {
      setModal((prev) => ({ ...prev, data: { ...prev.data, [name]: value } }));
    }
    setError("");
  };

  // Valida duplicado: mismo parqueadero + mismo día (excepto el registro actual al editar)
  const esDuplicado = () => {
    const { parqueadero, diaSemana, idHorario } = modal.data;
    return horarios.some(
      (h) =>
        h.parqueadero?.idParqueadero === Number(parqueadero.idParqueadero) &&
        h.diaSemana === diaSemana &&
        h.idHorario !== idHorario
    );
  };

  const guardar = async () => {
    const { parqueadero, diaSemana, horaApertura, horaCierre } = modal.data;
    if (!parqueadero?.idParqueadero) return setError("Selecciona un parqueadero.");
    if (!horaApertura || !horaCierre)  return setError("Completa las horas de apertura y cierre.");
    if (horaApertura >= horaCierre)    return setError("La hora de cierre debe ser posterior a la apertura.");
    if (esDuplicado())                 return setError("Ya existe un horario para ese parqueadero y día.");

    try {
      setGuardando(true);
      const payload = {
        parqueadero: { idParqueadero: Number(parqueadero.idParqueadero) },
        diaSemana,
        horaApertura: `${horaApertura}:00`,
        horaCierre:   `${horaCierre}:00`,
      };

      if (modal.modo === "crear") {
        // await crearHorario(payload);
        // Demo: agrega localmente
        const nuevo = { ...payload, idHorario: Date.now(), parqueadero: parqueaderos.find((p) => p.idParqueadero === Number(parqueadero.idParqueadero)) };
        setHorarios((prev) => [...prev, nuevo]);
      } else {
        // await actualizarHorario(modal.data.idHorario, payload);
        setHorarios((prev) =>
          prev.map((h) =>
            h.idHorario === modal.data.idHorario
              ? { ...h, ...payload, parqueadero: parqueaderos.find((p) => p.idParqueadero === Number(parqueadero.idParqueadero)) }
              : h
          )
        );
      }
      cerrarModal();
    } catch (e) {
      setError("Error al guardar el horario.");
      console.error(e);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    try {
      // await eliminarHorario(confirmEliminar.idHorario);
      setHorarios((prev) => prev.filter((h) => h.idHorario !== confirmEliminar.idHorario));
      setConfirmEliminar(null);
    } catch (e) {
      alert("Error al eliminar: " + e.message);
    }
  };

  // Días disponibles para el selector (al crear: los que NO están ya usados por ese parqueadero)
  const diasDisponibles = (modoCrear, idPark) => {
    if (!modoCrear || !idPark) return DIAS;
    const usados = horarios
      .filter((h) => h.parqueadero?.idParqueadero === Number(idPark))
      .map((h) => h.diaSemana);
    return DIAS.filter((d) => !usados.includes(d));
  };

  return (
    <div className="hr-root">
      {/* ── Sidebar ── */}
      <SidebarAdmin />

      {/* ── Main ── */}
      <main className="hr-main">
        {/* Topbar */}
        <div className="hr-topbar">
          <div>
            <h1 className="hr-page-title">Gestión de Horarios</h1>
            <p className="hr-page-sub">Define los horarios de apertura y cierre por parqueadero y día</p>
          </div>
          <div className="hr-topbar-actions">
            <button className="hr-refresh-btn" onClick={cargar}>Actualizar</button>
            <button className="hr-create-btn" onClick={abrirCrear}>+ Nuevo horario</button>
          </div>
        </div>

        {/* KPIs */}
        <div className="hr-kpi-grid">
          <div className="hr-kpi-card">
            <div className="hr-kpi-num">{horarios.length}</div>
            <div className="hr-kpi-lbl">Total horarios</div>
          </div>
          <div className="hr-kpi-card hr-kpi-green">
            <div className="hr-kpi-num">{diasCubiertos}<span className="hr-kpi-unit">/7</span></div>
            <div className="hr-kpi-lbl">Días cubiertos</div>
          </div>
          <div className="hr-kpi-card hr-kpi-blue">
            <div className="hr-kpi-num">{promHoras}<span className="hr-kpi-unit">h</span></div>
            <div className="hr-kpi-lbl">Promedio horas/horario</div>
          </div>
          <div className="hr-kpi-card hr-kpi-orange">
            <div className="hr-kpi-num hr-kpi-text">{topDia ? `${DIAS_SHORT[topDia[0]]} · ${topDia[1].toFixed(0)}h` : "—"}</div>
            <div className="hr-kpi-lbl">Día con más cobertura</div>
          </div>
        </div>

        {/* Gráficos */}
        <div className="hr-charts-row">
          <div className="hr-chart-card hr-chart-card-wide">
            <div className="hr-chart-title">Horas de operación por día de la semana</div>
            <CoverageChart horarios={horarios} />
          </div>
          <div className="hr-chart-card">
            <div className="hr-chart-title">Cobertura en el día (todos los horarios)</div>
            <DayTimeline horarios={horarios} />
            <div className="hr-timeline-legend">
              {Object.entries(DIA_COLOR).map(([dia, color]) => (
                horarios.some((h) => h.diaSemana === dia) && (
                  <span key={dia} className="hr-legend-item">
                    <span className="hr-legend-dot" style={{ background: color }} />
                    {DIAS_SHORT[dia]}
                  </span>
                )
              ))}
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="hr-filters">
          <div className="hr-search-wrap">
            <input
              className="hr-search"
              type="text"
              placeholder="Buscar por parqueadero, día u hora..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="hr-dia-filters">
            <button
              className={`hr-filter-btn ${filtroDia === "todos" ? "hr-filter-active" : ""}`}
              onClick={() => setFiltroDia("todos")}
            >
              Todos
            </button>
            {DIAS.map((d) => (
              <button
                key={d}
                className={`hr-filter-btn ${filtroDia === d ? "hr-filter-active" : ""}`}
                style={filtroDia === d ? { background: DIA_COLOR[d], borderColor: DIA_COLOR[d] } : {}}
                onClick={() => setFiltroDia(d)}
              >
                {DIAS_SHORT[d]}
              </button>
            ))}
          </div>
        </div>

        {/* Tabla */}
        <div className="hr-table-wrap">
          {cargando ? (
            <div className="hr-loading"><div className="hr-spinner" /><span>Cargando horarios...</span></div>
          ) : filtrados.length === 0 ? (
            <div className="hr-empty"><p>No se encontraron horarios</p></div>
          ) : (
            <table className="hr-table">
              <thead>
                <tr>
                  <th>Parqueadero</th>
                  <th>Día</th>
                  <th>Apertura</th>
                  <th>Cierre</th>
                  <th>Duración</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginados.map((h) => {
                  const dur = horasOperacion(fmtHora(h.horaApertura), fmtHora(h.horaCierre));
                  return (
                    <tr key={h.idHorario}>
                      <td>
                        <div className="hr-park-cell">
                          <div className="hr-park-avatar">
                            {h.parqueadero?.nombre?.charAt(0)?.toUpperCase() || "P"}
                          </div>
                          <div>
                            <div className="hr-park-name">{h.parqueadero?.nombre || "—"}</div>
                            <div className="hr-park-dir">{h.parqueadero?.direccion || ""}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className="hr-dia-badge"
                          style={{ background: DIA_COLOR[h.diaSemana] + "22", color: DIA_COLOR[h.diaSemana], borderColor: DIA_COLOR[h.diaSemana] + "55" }}
                        >
                          {h.diaSemana.charAt(0).toUpperCase() + h.diaSemana.slice(1)}
                        </span>
                      </td>
                      <td className="hr-hora">{fmtHora(h.horaApertura)}</td>
                      <td className="hr-hora">{fmtHora(h.horaCierre)}</td>
                      <td>
                        <div className="hr-dur-wrap">
                          <div className="hr-dur-bar-bg">
                            <div className="hr-dur-bar" style={{ width: `${Math.min((dur / 16) * 100, 100)}%` }} />
                          </div>
                          <span className="hr-dur-label">{dur.toFixed(1)}h</span>
                        </div>
                      </td>
                      <td>
                        <div className="hr-actions">
                          <button className="hr-action-btn hr-edit-btn"   onClick={() => abrirEditar(h)}>Editar</button>
                          <button className="hr-action-btn hr-delete-btn" onClick={() => setConfirmEliminar(h)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer paginación */}
        <div className="hr-table-footer">
          <span>
            Mostrando {filtrados.length === 0 ? 0 : inicio + 1}–{Math.min(inicio + porPagina, filtrados.length)} de {filtrados.length} horarios
          </span>
          <div className="hr-pagination">
            <button className="hr-page-btn" disabled={paginaActual === 1} onClick={() => setPaginaActual(paginaActual - 1)}>←</button>
            <span className="hr-page-info">Página {paginaActual} de {totalPaginas || 1}</span>
            <button className="hr-page-btn" disabled={paginaActual === totalPaginas || totalPaginas === 0} onClick={() => setPaginaActual(paginaActual + 1)}>→</button>
          </div>
        </div>
      </main>

      {/* ── Modal crear / editar ── */}
      {modal && (
        <div className="hr-modal-backdrop" onClick={cerrarModal}>
          <div className="hr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hr-modal-header">
              <div>
                <h2 className="hr-modal-title">{modal.modo === "crear" ? "Nuevo horario" : "Editar horario"}</h2>
                <p className="hr-modal-sub">{modal.modo === "crear" ? "Configura el horario para un parqueadero" : "Modifica los datos del horario"}</p>
              </div>
              <button className="hr-modal-close" onClick={cerrarModal}>✕</button>
            </div>

            <div className="hr-modal-body">
              {/* Error */}
              {error && <div className="hr-modal-error">{error}</div>}

              {/* Parqueadero */}
              <div className="hr-modal-field">
                <label className="hr-modal-label">Parqueadero <span className="hr-required">*</span></label>
                <select
                  className="hr-modal-input hr-select"
                  name="idParqueadero"
                  value={modal.data.parqueadero?.idParqueadero || ""}
                  onChange={handleChange}
                >
                  <option value="">— Selecciona un parqueadero —</option>
                  {parqueaderos.map((p) => (
                    <option key={p.idParqueadero} value={p.idParqueadero}>
                      {p.nombre} · {p.direccion}
                    </option>
                  ))}
                </select>
              </div>

              {/* Día de la semana */}
              <div className="hr-modal-field">
                <label className="hr-modal-label">Día de la semana <span className="hr-required">*</span></label>
                <div className="hr-dias-grid">
                  {DIAS.map((d) => {
                    const disponibles = diasDisponibles(modal.modo === "crear", modal.data.parqueadero?.idParqueadero);
                    const bloqueado   = !disponibles.includes(d) && modal.modo === "crear";
                    const seleccionado = modal.data.diaSemana === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={bloqueado}
                        className={`hr-dia-btn ${seleccionado ? "hr-dia-selected" : ""} ${bloqueado ? "hr-dia-blocked" : ""}`}
                        style={seleccionado ? { background: DIA_COLOR[d], borderColor: DIA_COLOR[d], color: "white" } : {}}
                        onClick={() => !bloqueado && setModal((prev) => ({ ...prev, data: { ...prev.data, diaSemana: d } }))}
                        title={bloqueado ? "Ya existe un horario para este día" : ""}
                      >
                        {DIAS_SHORT[d]}
                        {bloqueado && <span className="hr-dia-lock">✓</span>}
                      </button>
                    );
                  })}
                </div>
                {modal.modo === "crear" && modal.data.parqueadero?.idParqueadero && (
                  <span className="hr-modal-hint">Los días marcados con ✓ ya tienen horario asignado</span>
                )}
              </div>

              {/* Horas */}
              <div className="hr-modal-row">
                <div className="hr-modal-field">
                  <label className="hr-modal-label">Hora de apertura <span className="hr-required">*</span></label>
                  <input
                    className="hr-modal-input"
                    type="time"
                    name="horaApertura"
                    value={modal.data.horaApertura}
                    onChange={handleChange}
                  />
                </div>
                <div className="hr-modal-field">
                  <label className="hr-modal-label">Hora de cierre <span className="hr-required">*</span></label>
                  <input
                    className="hr-modal-input"
                    type="time"
                    name="horaCierre"
                    value={modal.data.horaCierre}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Preview duración */}
              {modal.data.horaApertura && modal.data.horaCierre && modal.data.horaApertura < modal.data.horaCierre && (
                <div className="hr-dur-preview">
                  <span className="hr-dur-preview-icon">⏱</span>
                  Duración: <strong>{horasOperacion(modal.data.horaApertura, modal.data.horaCierre).toFixed(1)} horas</strong>
                  <span className="hr-dur-preview-range">({modal.data.horaApertura} – {modal.data.horaCierre})</span>
                </div>
              )}
            </div>

            <div className="hr-modal-footer">
              <button className="hr-cancel-btn" onClick={cerrarModal}>Cancelar</button>
              <button className="hr-save-btn" onClick={guardar} disabled={guardando}>
                {guardando ? "Guardando..." : modal.modo === "crear" ? "Crear horario" : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal confirmar eliminar ── */}
      {confirmEliminar && (
        <div className="hr-modal-backdrop" onClick={() => setConfirmEliminar(null)}>
          <div className="hr-modal hr-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="hr-modal-header">
              <h2 className="hr-modal-title">Eliminar horario</h2>
              <button className="hr-modal-close" onClick={() => setConfirmEliminar(null)}>✕</button>
            </div>
            <div className="hr-modal-body">
              <p className="hr-confirm-text">
                ¿Eliminar el horario del <strong>{confirmEliminar.diaSemana}</strong> para{" "}
                <strong>{confirmEliminar.parqueadero?.nombre}</strong>? Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="hr-modal-footer">
              <button className="hr-cancel-btn" onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button className="hr-delete-confirm-btn" onClick={confirmarEliminar}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Horarios;