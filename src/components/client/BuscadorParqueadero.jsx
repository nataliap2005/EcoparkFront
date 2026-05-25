import { useState, useEffect } from "react";
import {
  listarParqueaderos,
  listarHorariosParqueadero,
  listarTarifasParqueadero,
} from "../../services/parqueaderoClienteService";

const fmt = (v) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(v);

const fmtHora = (h) => h?.slice(0, 5) ?? "—";

const TIPO_META = {
  mixto:       { label: "Mixto",       color: "#2e7d32", bg: "#e8f5e9" },
  cubierto:    { label: "Cubierto",    color: "#1565c0", bg: "#e3f2fd" },
  descubierto: { label: "Descubierto", color: "#e65100", bg: "#fff3e0" },
};

const DIAS_SEMANA = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const DIAS_HOY    = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function BuscadorParqueadero() {
  const [parqueaderos, setParqueaderos] = useState([]);
  const [cargando, setCargando]         = useState(true);
  const [error, setError]               = useState("");
  const [busqueda, setBusqueda]         = useState("");
  const [filtroTipo, setFiltroTipo]     = useState("todos");
  const [detalle, setDetalle]           = useState(null);
  const [detalleData, setDetalleData]   = useState({ horarios: [], tarifas: [], cargando: false });

  useEffect(() => { cargar(); }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      setError("");
      const data = await listarParqueaderos();
      setParqueaderos(Array.isArray(data) ? data : []);
    } catch (e) {
      setError("No se pudieron cargar los parqueaderos.");
    } finally {
      setCargando(false);
    }
  };

  const abrirDetalle = async (p) => {
    setDetalle(p);
    setDetalleData({ horarios: [], tarifas: [], cargando: true });
    try {
      const [hRes, tRes] = await Promise.allSettled([
        listarHorariosParqueadero(p.idParqueadero),
        listarTarifasParqueadero(p.idParqueadero),
      ]);

      // La API devuelve objetos con la info del parqueadero anidada; extraemos solo lo que necesitamos
      const horarios =
        hRes.status === "fulfilled" && Array.isArray(hRes.value)
          ? hRes.value.map((h) => ({
              idHorario:    h.idHorario,
              diaSemana:    h.diaSemana,
              horaApertura: h.horaApertura,
              horaCierre:   h.horaCierre,
            }))
          : [];

      const tarifas =
        tRes.status === "fulfilled" && Array.isArray(tRes.value)
          ? tRes.value.map((t) => ({
              idTarifa:     t.idTarifa,
              tipoVehiculo: t.tipoVehiculo,
              valorHora:    t.valorHora,
              dinamico:     t.dinamico,
            }))
          : [];

      setDetalleData({ horarios, tarifas, cargando: false });
    } catch {
      setDetalleData({ horarios: [], tarifas: [], cargando: false });
    }
  };

  const filtrados = parqueaderos.filter((p) => {
    const q = busqueda.toLowerCase();
    const coincide =
      p.nombre?.toLowerCase().includes(q) || p.direccion?.toLowerCase().includes(q);
    const tipo = filtroTipo === "todos" || p.tipo === filtroTipo;
    return coincide && tipo;
  });

  const diaHoy = DIAS_HOY[new Date().getDay()];

  return (
    <div className="hc-view">
      {/* Header */}
      <div className="hc-view-header">
        <p className="hc-eyebrow">Explorar</p>
        <h1 className="hc-view-title">Buscar parqueadero</h1>
        <p className="hc-view-sub">Encuentra el espacio perfecto cerca de tu destino</p>
      </div>

      {/* Filtros */}
      <div className="bp-filtros">
        <div className="bp-search-wrap">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" className="bp-search-icon">
            <circle cx="6.5" cy="6.5" r="5" stroke="#7a8f7b" strokeWidth="1.3"/>
            <path d="M10.5 10.5l3 3" stroke="#7a8f7b" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <input
            className="bp-search"
            type="text"
            placeholder="Buscar por nombre o dirección..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="bp-tipo-btns">
          {["todos", "mixto", "cubierto", "descubierto"].map((t) => (
            <button
              key={t}
              className={`bp-tipo-btn ${filtroTipo === t ? "bp-tipo-active" : ""}`}
              onClick={() => setFiltroTipo(t)}
            >
              {t === "todos" ? "Todos" : TIPO_META[t]?.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="bp-error-banner">{error}</div>}

      {cargando ? (
        <div className="bp-loading">
          <div className="bp-spinner" />
          <span>Buscando parqueaderos...</span>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="bp-empty">
          <p className="bp-empty-title">No se encontraron parqueaderos</p>
          <p className="bp-empty-sub">Intenta con otro nombre o quita los filtros</p>
        </div>
      ) : (
        <>
          <div className="bp-results-count">
            {filtrados.length} parqueadero{filtrados.length !== 1 ? "s" : ""} encontrado{filtrados.length !== 1 ? "s" : ""}
          </div>
          <div className="bp-grid">
            {filtrados.map((p) => {
              const meta = TIPO_META[p.tipo] || TIPO_META.mixto;
              const cap  = (p.capacidadCarros || 0) + (p.capacidadMotos || 0);
              return (
                <div key={p.idParqueadero} className="bp-card" onClick={() => abrirDetalle(p)}>
                  <div className="bp-card-top">
                    <div className="bp-card-avatar" style={{ background: meta.bg, color: meta.color }}>
                      {p.nombre?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="bp-card-info">
                      <div className="bp-card-name">{p.nombre}</div>
                      <div className="bp-card-dir">
                        <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                          <path d="M5.5 1C3.5 1 2 2.7 2 4.5C2 7 5.5 10 5.5 10S9 7 9 4.5C9 2.7 7.5 1 5.5 1z" stroke="#7a8f7b" strokeWidth="1.2"/>
                          <circle cx="5.5" cy="4.5" r="1.2" stroke="#7a8f7b" strokeWidth="1.2"/>
                        </svg>
                        {p.direccion}
                      </div>
                    </div>
                    <span className="bp-tipo-badge" style={{ background: meta.bg, color: meta.color }}>{meta.label}</span>
                  </div>
                  <div className="bp-card-stats">
                    <div className="bp-stat">
                      <span className="bp-stat-num" style={{ color: "#1565c0" }}>{p.capacidadCarros}</span>
                      <span className="bp-stat-lbl">🚗 carros</span>
                    </div>
                    <div className="bp-stat">
                      <span className="bp-stat-num" style={{ color: "#e65100" }}>{p.capacidadMotos}</span>
                      <span className="bp-stat-lbl">🏍️ motos</span>
                    </div>
                    <div className="bp-stat">
                      <span className="bp-stat-num">{cap}</span>
                      <span className="bp-stat-lbl">total</span>
                    </div>
                  </div>
                  <div className="bp-card-footer">
                    <span className="bp-ver-mas">Ver horarios y tarifas →</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── Modal detalle parqueadero ── */}
      {detalle && (
        <div className="bp-backdrop" onClick={() => setDetalle(null)}>
          <div className="bp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="bp-modal-header">
              <div
                className="bp-modal-avatar"
                style={{
                  background: (TIPO_META[detalle.tipo] || TIPO_META.mixto).bg,
                  color:      (TIPO_META[detalle.tipo] || TIPO_META.mixto).color,
                }}
              >
                {detalle.nombre?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h2 className="bp-modal-title">{detalle.nombre}</h2>
                <p className="bp-modal-sub">{detalle.direccion}</p>
              </div>
              <button className="bp-modal-close" onClick={() => setDetalle(null)}>✕</button>
            </div>

            <div className="bp-modal-body">
              {/* Info básica */}
              <div className="bp-detalle-pills">
                <span
                  className="bp-tipo-badge"
                  style={{
                    background: (TIPO_META[detalle.tipo] || TIPO_META.mixto).bg,
                    color:      (TIPO_META[detalle.tipo] || TIPO_META.mixto).color,
                  }}
                >
                  {(TIPO_META[detalle.tipo] || TIPO_META.mixto).label}
                </span>
                <span className="bp-cap-pill">🚗 {detalle.capacidadCarros} carros</span>
                <span className="bp-cap-pill">🏍️ {detalle.capacidadMotos} motos</span>
              </div>

              {detalleData.cargando ? (
                <div className="bp-loading" style={{ padding: "24px 0" }}>
                  <div className="bp-spinner" /><span>Cargando información...</span>
                </div>
              ) : (
                <>
                  {/* Tarifas */}
                  <div className="bp-section-title">Tarifas por hora</div>
                  {detalleData.tarifas.length === 0 ? (
                    <p className="bp-no-data">No hay tarifas configuradas</p>
                  ) : (
                    <div className="bp-tarifas-list">
                      {detalleData.tarifas.map((t) => (
                        <div key={t.idTarifa} className="bp-tarifa-row">
                          <span>{t.tipoVehiculo === "carro" ? "🚗 Carro" : "🏍️ Moto"}</span>
                          <span className="bp-tarifa-val">{fmt(t.valorHora)}/hora</span>
                          {t.dinamico && <span className="bp-tag-dinamico">Dinámica</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Horarios */}
                  <div className="bp-section-title" style={{ marginTop: 16 }}>Horarios de atención</div>
                  {detalleData.horarios.length === 0 ? (
                    <p className="bp-no-data">No hay horarios configurados</p>
                  ) : (
                    <div className="bp-horarios-list">
                      {DIAS_SEMANA.map((dia) => {
                        const h = detalleData.horarios.find((x) => x.diaSemana === dia);
                        const esHoy = dia === diaHoy;
                        return (
                          <div key={dia} className={`bp-horario-row ${esHoy ? "bp-horario-hoy" : ""}`}>
                            <span className="bp-dia">
                              {dia.charAt(0).toUpperCase() + dia.slice(1)}{esHoy && " (hoy)"}
                            </span>
                            {h ? (
                              <span className="bp-horas">{fmtHora(h.horaApertura)} – {fmtHora(h.horaCierre)}</span>
                            ) : (
                              <span className="bp-cerrado">Cerrado</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="bp-modal-footer">
              <button className="bp-btn-cerrar" onClick={() => setDetalle(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuscadorParqueadero;