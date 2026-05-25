import { useState, useEffect } from "react";
import SidebarAdmin from "./SidebarAdmin";
import { listarParqueaderos } from "../../services/parqueaderoService";
import { listarTarifas } from "../../services/tarifaService";
import { listarUsuarios } from "../../services/usuarioService";
import { listarHorarios } from "../../services/horariosService";
import "../../styles/dashboard.css";

// ── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (v) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(v);

const fmtHora = (h) => h?.slice(0, 5) ?? "";

const horasOp = (ap, ci) => {
  const [ah, am] = fmtHora(ap).split(":").map(Number);
  const [ch, cm] = fmtHora(ci).split(":").map(Number);
  const d = ch * 60 + cm - (ah * 60 + am);
  return d > 0 ? d / 60 : 0;
};

const DIAS_SHORT = {
  lunes: "Lun", martes: "Mar", "miércoles": "Mié",
  jueves: "Jue", viernes: "Vie", sábado: "Sáb", domingo: "Dom",
};

const DIAS_ORDER = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

const TIPO_COLORS = { mixto: "#2e7d32", cubierto: "#1565c0", descubierto: "#e65100" };

// ── Mini componentes de gráficas ──────────────────────────────────────────────

function BarChart({ data, height = 100, showVal = true }) {
  if (!data || data.length === 0) return <div className="db-chart-empty">Sin datos</div>;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="db-bar-chart" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="db-bar-col">
          <div className="db-bar-wrap">
            <div
              className="db-bar"
              style={{ height: `${Math.round((d.value / max) * 100)}%`, background: d.color || "#2e7d32" }}
              title={`${d.label}: ${d.value}`}
            />
          </div>
          <div className="db-bar-label">{d.label}</div>
          {showVal && <div className="db-bar-val">{d.value}</div>}
        </div>
      ))}
    </div>
  );
}

function DonutChart({ segments, size = 120 }) {
  if (!segments || segments.length === 0) return null;
  const total = segments.reduce((a, s) => a + s.value, 0);
  if (total === 0) return <div className="db-chart-empty">Sin datos</div>;

  let offset = 0;
  const r = 42, cx = 60, cy = 60, circ = 2 * Math.PI * r;

  return (
    <div className="db-donut-wrap">
      <svg width={size} height={size} viewBox="0 0 120 120">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#edf3ed" strokeWidth="16" />
        {segments.map((s, i) => {
          const pct = s.value / total;
          const dash = pct * circ;
          const gap = circ - dash;
          const el = (
            <circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-offset * circ}
              transform="rotate(-90 60 60)"
              style={{ transition: "stroke-dasharray 0.5s ease" }}
            />
          );
          offset += pct;
          return el;
        })}
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="18" fontWeight="700" fill="#1b3a1e">{total}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="9" fill="#7a8f7b">TOTAL</text>
      </svg>
      <div className="db-donut-legend">
        {segments.map((s, i) => (
          <div key={i} className="db-legend-row">
            <span className="db-legend-dot" style={{ background: s.color }} />
            <span className="db-legend-label">{s.label}</span>
            <span className="db-legend-val">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeatRow({ label, values, max, color }) {
  return (
    <div className="db-heat-row">
      <span className="db-heat-label">{label}</span>
      <div className="db-heat-cells">
        {values.map((v, i) => (
          <div
            key={i}
            className="db-heat-cell"
            style={{ background: v > 0 ? color : "#f0f5f0", opacity: v > 0 ? 0.2 + (v / max) * 0.8 : 1 }}
            title={`${DIAS_ORDER[i]}: ${v.toFixed(1)}h`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────
function Dashboard() {
  const [parqueaderos, setParqueaderos] = useState([]);
  const [tarifas, setTarifas]           = useState([]);
  const [usuarios, setUsuarios]         = useState([]);
  const [horarios, setHorarios]         = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [error, setError]               = useState("");


  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setError("");
      const [resP, resT, resU, resH] = await Promise.allSettled([
        listarParqueaderos(),
        listarTarifas(),
        listarUsuarios(),
        listarHorarios(),
      ]);
      if (resP.status === "fulfilled") setParqueaderos(Array.isArray(resP.value) ? resP.value : []);
      if (resT.status === "fulfilled") setTarifas(Array.isArray(resT.value) ? resT.value : []);
      if (resU.status === "fulfilled") setUsuarios(Array.isArray(resU.value) ? resU.value : []);
      if (resH.status === "fulfilled") setHorarios(Array.isArray(resH.value) ? resH.value : []);

      const fallidos = [resP, resT, resU, resH]
        .filter((r) => r.status === "rejected")
        .map((r) => r.reason?.message || "Error desconocido");
      if (fallidos.length > 0) setError(`Algunos datos no cargaron: ${fallidos.join(" · ")}`);
    } catch (e) {
      console.error("Error cargando dashboard:", e);
      setError("Error al conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };


  // ── Métricas derivadas ────────────────────────────────────────────────────

  // Capacidad total
  const capCarros = parqueaderos.reduce((a, p) => a + (p.capacidadCarros || 0), 0);
  const capMotos  = parqueaderos.reduce((a, p) => a + (p.capacidadMotos  || 0), 0);
  const capTotal  = capCarros + capMotos;

  // Tarifa promedio
  const tarifasPorTipo = {
    carro: tarifas.filter((t) => t.tipoVehiculo === "carro").map((t) => t.valorHora),
    moto:  tarifas.filter((t) => t.tipoVehiculo === "moto").map((t) => t.valorHora),
  };
  const prom = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const promCarro = prom(tarifasPorTipo.carro);
  const promMoto  = prom(tarifasPorTipo.moto);

  // Ingresos estimados/hora (capacidad × tarifa promedio)
  const ingresoEstHora = capCarros * promCarro + capMotos * promMoto;

  // Roles de usuarios
  const getRol = (u) => u.rol?.idRol || u.rol || 0;
  const clientes  = usuarios.filter((u) => getRol(u) === 1).length;
  const admins    = usuarios.filter((u) => getRol(u) === 2).length;
  const colabores = usuarios.filter((u) => getRol(u) === 3).length;

  // Parqueaderos por tipo
  const pByTipo = {};
  parqueaderos.forEach((p) => { pByTipo[p.tipo] = (pByTipo[p.tipo] || 0) + 1; });

  // Horas de operación por parqueadero × día (para heatmap)
  const horasPorParkDia = parqueaderos.map((p) => ({
    nombre: p.nombre?.split(" ").slice(0, 2).join(" "),
    valores: DIAS_ORDER.map((dia) => {
      const h = horarios.find(
        (x) => x.parqueadero?.idParqueadero === p.idParqueadero && x.diaSemana === dia
      );
      return h ? horasOp(h.horaApertura, h.horaCierre) : 0;
    }),
  }));
  const maxHoras = Math.max(...horasPorParkDia.flatMap((r) => r.valores), 1);

  // Tarifas por parqueadero (top)
  const tarifasPorPark = parqueaderos.map((p) => ({
    label: p.nombre?.split(" ").slice(0, 2).join(" ") || `P${p.idParqueadero}`,
    value: tarifas.filter((t) => t.parqueadero?.idParqueadero === p.idParqueadero).length,
    color: "#2e7d32",
  })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value);

  // Horarios por día
  const horariosPorDia = DIAS_ORDER.map((d) => ({
    label: DIAS_SHORT[d],
    value: horarios.filter((h) => h.diaSemana === d).length,
    color: "#1565c0",
  }));

  // Tarifa más alta / baja
  const allValores = tarifas.map((t) => t.valorHora);
  const tarifaMax = allValores.length ? Math.max(...allValores) : 0;
  const tarifaMin = allValores.length ? Math.min(...allValores) : 0;

  // Parqueadero con más horarios cubiertos
  const parkMasCubierto = parqueaderos
    .map((p) => ({ nombre: p.nombre, dias: horarios.filter((h) => h.parqueadero?.idParqueadero === p.idParqueadero).length }))
    .sort((a, b) => b.dias - a.dias)[0];

  return (
    <div className="db-root">
      {/* ── Sidebar ── */}
      <SidebarAdmin />

      {/* ── Main ── */}
      <main className="db-main">
        {/* Topbar */}
        <div className="db-topbar">
          <div>
            <h1 className="db-page-title">Dashboard</h1>
            <p className="db-page-sub">Resumen general del sistema EcoPark</p>
          </div>
          <div className="db-topbar-right">
            <button className="db-refresh-btn" onClick={cargar}>
              {cargando ? "Cargando..." : "Actualizar"}
            </button>
            <div className="db-date-badge">
              {new Date().toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
            </div>
          </div>
        </div>

        {error && (
          <div className="db-error-banner">
            ⚠️ {error}
          </div>
        )}
        {cargando ? (
          <div className="db-loading"><div className="db-spinner" /><span>Cargando datos...</span></div>
        ) : (
          <div className="db-scroll">

            {/* ── Fila 1: KPIs principales ── */}
            <div className="db-kpi-grid">
              <div className="db-kpi-card db-kpi-accent">
                <div className="db-kpi-icon">🏢</div>
                <div className="db-kpi-body">
                  <div className="db-kpi-num">{parqueaderos.length}</div>
                  <div className="db-kpi-lbl">Parqueaderos</div>
                </div>
              </div>
              <div className="db-kpi-card">
                <div className="db-kpi-icon">👥</div>
                <div className="db-kpi-body">
                  <div className="db-kpi-num">{usuarios.length}</div>
                  <div className="db-kpi-lbl">Usuarios registrados</div>
                </div>
              </div>
              <div className="db-kpi-card">
                <div className="db-kpi-icon">🚗</div>
                <div className="db-kpi-body">
                  <div className="db-kpi-num">{capTotal.toLocaleString()}</div>
                  <div className="db-kpi-lbl">Capacidad total</div>
                </div>
              </div>
              <div className="db-kpi-card db-kpi-green">
                <div className="db-kpi-icon">💰</div>
                <div className="db-kpi-body">
                  <div className="db-kpi-num db-kpi-sm">{fmt(ingresoEstHora)}</div>
                  <div className="db-kpi-lbl">Ingreso estimado/hora</div>
                </div>
              </div>
              <div className="db-kpi-card">
                <div className="db-kpi-icon">📋</div>
                <div className="db-kpi-body">
                  <div className="db-kpi-num">{tarifas.length}</div>
                  <div className="db-kpi-lbl">Tarifas configuradas</div>
                </div>
              </div>
              <div className="db-kpi-card">
                <div className="db-kpi-icon">🕐</div>
                <div className="db-kpi-body">
                  <div className="db-kpi-num">{horarios.length}</div>
                  <div className="db-kpi-lbl">Horarios activos</div>
                </div>
              </div>
            </div>

            {/* ── Fila 2: Capacidad + Tarifas ── */}
            <div className="db-row-2">
              {/* Capacidad por parqueadero */}
              <div className="db-card db-card-lg">
                <div className="db-card-header">
                  <div className="db-card-title">Capacidad por parqueadero</div>
                  <div className="db-card-sub">Carros y motos disponibles</div>
                </div>
                <div className="db-cap-list">
                  {parqueaderos.map((p) => {
                    const tot = (p.capacidadCarros || 0) + (p.capacidadMotos || 0);
                    const pctCarro = tot > 0 ? ((p.capacidadCarros || 0) / tot) * 100 : 0;
                    return (
                      <div key={p.idParqueadero} className="db-cap-row">
                        <div className="db-cap-info">
                          <div className="db-cap-avatar" style={{ background: TIPO_COLORS[p.tipo] + "22", color: TIPO_COLORS[p.tipo] }}>
                            {p.nombre?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <div className="db-cap-name">{p.nombre}</div>
                            <div className="db-cap-dir">{p.tipo} · {tot} espacios</div>
                          </div>
                        </div>
                        <div className="db-cap-bars">
                          <div className="db-cap-track">
                            <div className="db-cap-fill db-fill-car" style={{ width: `${pctCarro}%` }} title={`🚗 ${p.capacidadCarros}`} />
                            <div className="db-cap-fill db-fill-moto" style={{ width: `${100 - pctCarro}%` }} title={`🏍️ ${p.capacidadMotos}`} />
                          </div>
                          <div className="db-cap-nums">
                            <span className="db-cap-car">🚗 {p.capacidadCarros}</span>
                            <span className="db-cap-moto">🏍️ {p.capacidadMotos}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="db-cap-totals">
                  <div className="db-cap-total-item">
                    <span className="db-dot" style={{ background: "#1565c0" }} />
                    Total carros: <strong>{capCarros}</strong>
                  </div>
                  <div className="db-cap-total-item">
                    <span className="db-dot" style={{ background: "#e65100" }} />
                    Total motos: <strong>{capMotos}</strong>
                  </div>
                </div>
              </div>

              {/* Tarifas */}
              <div className="db-card">
                <div className="db-card-header">
                  <div className="db-card-title">Tarifas por hora</div>
                  <div className="db-card-sub">COP / hora por tipo</div>
                </div>
                <div className="db-tarifa-kpis">
                  <div className="db-tarifa-kpi">
                    <div className="db-tarifa-icon" style={{ background: "#e3f2fd", color: "#1565c0" }}>🚗</div>
                    <div>
                      <div className="db-tarifa-val">{fmt(promCarro)}</div>
                      <div className="db-tarifa-lbl">Promedio carro</div>
                    </div>
                  </div>
                  <div className="db-tarifa-kpi">
                    <div className="db-tarifa-icon" style={{ background: "#fff3e0", color: "#e65100" }}>🏍️</div>
                    <div>
                      <div className="db-tarifa-val">{fmt(promMoto)}</div>
                      <div className="db-tarifa-lbl">Promedio moto</div>
                    </div>
                  </div>
                </div>
                <div className="db-tarifa-range">
                  <div className="db-range-row">
                    <span>Tarifa más alta</span>
                    <strong className="db-range-high">{fmt(tarifaMax)}</strong>
                  </div>
                  <div className="db-range-row">
                    <span>Tarifa más baja</span>
                    <strong className="db-range-low">{fmt(tarifaMin)}</strong>
                  </div>
                  <div className="db-range-row">
                    <span>Tarifas dinámicas</span>
                    <strong>{tarifas.filter((t) => t.dinamico).length}</strong>
                  </div>
                  <div className="db-range-row">
                    <span>Tarifas fijas</span>
                    <strong>{tarifas.filter((t) => !t.dinamico).length}</strong>
                  </div>
                </div>
                <div className="db-card-divider" />
                <div className="db-card-title" style={{ fontSize: 12, marginBottom: 10 }}>Tarifas por parqueadero</div>
                <BarChart data={tarifasPorPark} height={80} />
              </div>

              {/* Usuarios */}
              <div className="db-card">
                <div className="db-card-header">
                  <div className="db-card-title">Usuarios</div>
                  <div className="db-card-sub">Distribución por rol</div>
                </div>
                <DonutChart
                  segments={[
                    { label: "Clientes",      value: clientes,  color: "#2e7d32" },
                    { label: "Admins",        value: admins,    color: "#1565c0" },
                    { label: "Colaboradores", value: colabores, color: "#e65100" },
                  ]}
                />
                <div className="db-card-divider" />
                <div className="db-user-stats">
                  <div className="db-user-stat">
                    <span>Con discapacidad</span>
                    <strong>{usuarios.filter((u) => u.discapacidad).length}</strong>
                  </div>
                  <div className="db-user-stat">
                    <span>Pago PSE</span>
                    <strong>{usuarios.filter((u) => u.metodoPago === "pse").length}</strong>
                  </div>
                  <div className="db-user-stat">
                    <span>Pago efectivo</span>
                    <strong>{usuarios.filter((u) => u.metodoPago === "efectivo").length}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Fila 3: Heatmap de horarios + tipos parqueadero ── */}
            <div className="db-row-3">
              {/* Heatmap */}
              <div className="db-card db-card-lg">
                <div className="db-card-header">
                  <div className="db-card-title">Cobertura horaria por parqueadero</div>
                  <div className="db-card-sub">Horas de operación por día · Mayor intensidad = más horas</div>
                </div>
                <div className="db-heat-header">
                  <span className="db-heat-label-ph" />
                  <div className="db-heat-days">
                    {DIAS_ORDER.map((d) => (
                      <span key={d} className="db-heat-day">{DIAS_SHORT[d]}</span>
                    ))}
                  </div>
                </div>
                <div className="db-heatmap">
                  {horasPorParkDia.length === 0
                    ? <div className="db-chart-empty">Sin datos de horarios</div>
                    : horasPorParkDia.map((row, i) => (
                      <HeatRow
                        key={i}
                        label={row.nombre}
                        values={row.valores}
                        max={maxHoras}
                        color="#2e7d32"
                      />
                    ))
                  }
                </div>
                <div className="db-heat-scale">
                  <span>0h</span>
                  <div className="db-heat-gradient" />
                  <span>{maxHoras.toFixed(0)}h+</span>
                </div>
              </div>

              {/* Horarios por día + tipo parqueadero */}
              <div className="db-col-right">
                <div className="db-card">
                  <div className="db-card-header">
                    <div className="db-card-title">Horarios por día</div>
                    <div className="db-card-sub">Número de parqueaderos abiertos</div>
                  </div>
                  <BarChart data={horariosPorDia} height={90} />
                  {parkMasCubierto && (
                    <div className="db-highlight-box">
                      <span className="db-highlight-icon">🏆</span>
                      <div>
                        <div className="db-highlight-title">{parkMasCubierto.nombre}</div>
                        <div className="db-highlight-sub">Mayor cobertura · {parkMasCubierto.dias} días/semana</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="db-card">
                  <div className="db-card-header">
                    <div className="db-card-title">Tipos de parqueadero</div>
                    <div className="db-card-sub">Distribución por modalidad</div>
                  </div>
                  <DonutChart
                    segments={Object.entries(pByTipo).map(([tipo, cnt]) => ({
                      label: tipo.charAt(0).toUpperCase() + tipo.slice(1),
                      value: cnt,
                      color: TIPO_COLORS[tipo] || "#7a8f7b",
                    }))}
                  />
                </div>
              </div>
            </div>

            {/* ── Fila 4: Tabla resumen parqueaderos ── */}
            <div className="db-card db-card-full">
              <div className="db-card-header">
                <div className="db-card-title">Resumen de parqueaderos</div>
                <div className="db-card-sub">Estado consolidado de cada sede</div>
              </div>
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Parqueadero</th>
                    <th>Tipo</th>
                    <th>Capacidad</th>
                    <th>Tarifas</th>
                    <th>Horarios</th>
                    <th>Tarifa promedio</th>
                    <th>Días cubiertos</th>
                  </tr>
                </thead>
                <tbody>
                  {parqueaderos.map((p) => {
                    const tPark = tarifas.filter((t) => t.parqueadero?.idParqueadero === p.idParqueadero);
                    const hPark = horarios.filter((h) => h.parqueadero?.idParqueadero === p.idParqueadero);
                    const promP = tPark.length ? prom(tPark.map((t) => t.valorHora)) : 0;
                    const diasP = new Set(hPark.map((h) => h.diaSemana)).size;
                    return (
                      <tr key={p.idParqueadero}>
                        <td>
                          <div className="db-table-name-cell">
                            <div className="db-table-avatar" style={{ background: TIPO_COLORS[p.tipo] + "22", color: TIPO_COLORS[p.tipo] }}>
                              {p.nombre?.charAt(0)?.toUpperCase()}
                            </div>
                            <div>
                              <div className="db-table-name">{p.nombre}</div>
                              <div className="db-table-dir">{p.direccion}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="db-tipo-badge" style={{ background: TIPO_COLORS[p.tipo] + "22", color: TIPO_COLORS[p.tipo] }}>
                            {p.tipo}
                          </span>
                        </td>
                        <td>
                          <span className="db-table-cap">🚗 {p.capacidadCarros} · 🏍️ {p.capacidadMotos}</span>
                        </td>
                        <td>
                          <span className="db-table-badge">{tPark.length}</span>
                        </td>
                        <td>
                          <span className="db-table-badge">{hPark.length}</span>
                        </td>
                        <td className="db-table-money">{promP > 0 ? fmt(promP) : "—"}</td>
                        <td>
                          <div className="db-dias-pips">
                            {DIAS_ORDER.map((d) => (
                              <div
                                key={d}
                                className={`db-dia-pip ${hPark.some((h) => h.diaSemana === d) ? "db-dia-pip-on" : ""}`}
                                title={d}
                              />
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;