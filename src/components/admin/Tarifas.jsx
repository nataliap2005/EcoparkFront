import { useState, useEffect, useRef } from "react";
import { listarTarifas, crearTarifa, actualizarTarifa, eliminarTarifa } from "../../services/tarifaService";
import { listarParqueaderos } from "../../services/parqueaderoService";
import { useNavigate } from "react-router-dom";
import SidebarAdmin from "./SidebarAdmin";
import "../../styles/tarifas.css";
import { obtenerIdsParqueaderosAsignados } from "../../routes/sesion.js";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = {
  parqueadero: { idParqueadero: "" },
  tipoVehiculo: "carro",
  valorHora: "",
  dinamico: false,
};

const fmt = (v) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(v);

function BarChart({ data }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="tf-chart">
      {data.map((d, i) => (
        <div key={i} className="tf-chart-col">
          <div className="tf-chart-bar-wrap">
            <div
              className="tf-chart-bar"
              style={{ height: `${Math.round((d.value / max) * 100)}%`, background: d.color }}
            />
          </div>
          <div className="tf-chart-label">{d.label}</div>
          <div className="tf-chart-val">{d.value}</div>
        </div>
      ))}
    </div>
  );
}

function obtenerUsuarioSesion() {
  try {
    return JSON.parse(localStorage.getItem("usuario") || "{}");
  } catch {
    return {};
  }
}

function Tarifas() {
  const toast = useToast();
  const usuarioSesion = obtenerUsuarioSesion();
  const idRolSesion = Number(usuarioSesion?.rol?.idRol ?? usuarioSesion?.rol ?? 0);
  const esColaborador = idRolSesion === 3;
  const idsParqueaderosAsignados = obtenerIdsParqueaderosAsignados(usuarioSesion);

  const [tarifas, setTarifas] = useState([]);
  const [parqueaderos, setParqueaderos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroVehiculo, setFiltroVehiculo] = useState("todos");
  const [paginaActual, setPaginaActual] = useState(1);
  const [modal, setModal] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const porPagina = 10;
  const navigate = useNavigate();

  useEffect(() => { cargar(); }, []);
  useEffect(() => { setPaginaActual(1); }, [busqueda, filtroVehiculo]);

  const cargar = async () => {
    try {
      setCargando(true);
      const [t, p] = await Promise.all([listarTarifas(), listarParqueaderos()]);

      if (esColaborador) {
        setTarifas(t.filter((tarifa) => idsParqueaderosAsignados.includes(tarifa.parqueadero?.idParqueadero)));
        setParqueaderos(p.filter((park) => idsParqueaderosAsignados.includes(park.idParqueadero)));
      } else {
        setTarifas(t);
        setParqueaderos(p);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };


  // ── KPIs ──
  const carros  = tarifas.filter((t) => t.tipoVehiculo === "carro");
  const motos   = tarifas.filter((t) => t.tipoVehiculo === "moto");
  const valores = tarifas.map((t) => t.valorHora);
  const maxTarifa = valores.length ? Math.max(...valores) : 0;
  const minTarifa = valores.length ? Math.min(...valores) : 0;
  const promedio  = valores.length ? Math.round(valores.reduce((a, b) => a + b, 0) / valores.length) : 0;
  const dinamicas = tarifas.filter((t) => t.dinamico).length;

  // Datos para gráfico: tarifas por parqueadero (top 6)
  const porParqueadero = parqueaderos
    .map((p) => ({
      label: p.nombre?.split(" ").slice(0, 2).join(" ") || `P${p.idParqueadero}`,
      value: tarifas.filter((t) => t.parqueadero?.idParqueadero === p.idParqueadero).length,
      color: "#2e7d32",
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Carros vs Motos para gráfico de tipo
  const chartTipo = [
    { label: "Carros", value: carros.length, color: "#1565c0" },
    { label: "Motos",  value: motos.length,  color: "#e65100" },
    { label: "Dinám.", value: dinamicas,      color: "#6a1b9a" },
    { label: "Fijas",  value: tarifas.length - dinamicas, color: "#00695c" },
  ];

  // ── Filtrado ──
  const filtradas = tarifas.filter((t) => {
    const q = busqueda.toLowerCase();
    const coincide =
      t.parqueadero?.nombre?.toLowerCase().includes(q) ||
      t.tipoVehiculo?.toLowerCase().includes(q) ||
      String(t.valorHora).includes(q);
    const veh = filtroVehiculo === "todos" || t.tipoVehiculo === filtroVehiculo;
    return coincide && veh;
  });

  const totalPaginas = Math.ceil(filtradas.length / porPagina);
  const inicio = (paginaActual - 1) * porPagina;
  const paginadas = filtradas.slice(inicio, inicio + porPagina);

  // ── Modal ──
  const abrirCrear  = () => setModal({ modo: "crear",  data: { ...EMPTY_FORM } });
  const abrirEditar = (t) => setModal({
    modo: "editar",
    data: {
      ...t,
      parqueadero: { idParqueadero: t.parqueadero?.idParqueadero ?? "" },
    },
  });
  const cerrarModal = () => setModal(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "idParqueadero") {
      setModal((prev) => ({ ...prev, data: { ...prev.data, parqueadero: { idParqueadero: Number(value) } } }));
    } else if (name === "dinamico") {
      setModal((prev) => ({ ...prev, data: { ...prev.data, dinamico: checked } }));
    } else {
      setModal((prev) => ({ ...prev, data: { ...prev.data, [name]: value } }));
    }
  };

  const guardar = async () => {
    const { parqueadero, tipoVehiculo, valorHora, dinamico } = modal.data;
    if (!parqueadero?.idParqueadero) return toast.warning("Debes seleccionar un parqueadero");
    if (!valorHora || isNaN(valorHora)) return toast.warning("Ingresa un valor hora válido");
    try {
      setGuardando(true);
      const payload = {
        parqueadero: { idParqueadero: Number(parqueadero.idParqueadero) },
        tipoVehiculo,
        valorHora: parseFloat(valorHora),
        dinamico,
      };
      if (modal.modo === "crear") {
        await crearTarifa(payload);
      } else {
        await actualizarTarifa(modal.data.idTarifa, payload);
      }
      cerrarModal();
      await cargar();
    } catch (e) {
      toast.error("Error al guardar tarifa");
      console.error(e);
    } finally {
      setGuardando(false);
    }
  };

  const confirmar = async () => {
    try {
      await eliminarTarifa(confirmEliminar.idTarifa);
      setConfirmEliminar(null);
      await cargar();
    } catch (e) {
      toast.error("Error al eliminar: " + e.message);
    }
  };

  return (
    <div className="tf-root">
      {/* ── Sidebar ── */}
      <SidebarAdmin />

      {/* ── Main ── */}
      <main className="tf-main">
        {/* Topbar */}
        <div className="tf-topbar">
          <div>
            <h1 className="tf-page-title">Gestión de Tarifas</h1>
            <p className="tf-page-sub">Configura precios por hora para cada parqueadero y tipo de vehículo</p>
          </div>
          <div className="tf-topbar-actions">
            <button className="tf-refresh-btn" onClick={cargar}>Actualizar</button>
            <button className="tf-create-btn" onClick={abrirCrear}>+ Nueva tarifa</button>
          </div>
        </div>

        {/* KPIs */}
        <div className="tf-kpi-grid">
          <div className="tf-kpi-card">
            <div className="tf-kpi-num">{tarifas.length}</div>
            <div className="tf-kpi-lbl">Total tarifas</div>
          </div>
          <div className="tf-kpi-card tf-kpi-green">
            <div className="tf-kpi-num">{fmt(maxTarifa)}</div>
            <div className="tf-kpi-lbl">Tarifa más alta</div>
          </div>
          <div className="tf-kpi-card tf-kpi-blue">
            <div className="tf-kpi-num">{fmt(minTarifa)}</div>
            <div className="tf-kpi-lbl">Tarifa más baja</div>
          </div>
          <div className="tf-kpi-card tf-kpi-orange">
            <div className="tf-kpi-num">{fmt(promedio)}</div>
            <div className="tf-kpi-lbl">Promedio por hora</div>
          </div>
        </div>

        {/* Gráficos */}
        <div className="tf-charts-row">
          <div className="tf-chart-card">
            <div className="tf-chart-title">Distribución por categoría</div>
            <BarChart data={chartTipo} />
          </div>
          <div className="tf-chart-card tf-chart-card-wide">
            <div className="tf-chart-title">Tarifas por parqueadero</div>
            {porParqueadero.length > 0
              ? <BarChart data={porParqueadero} />
              : <div className="tf-chart-empty">Sin datos suficientes</div>
            }
          </div>
        </div>

        {/* Filtros */}
        <div className="tf-filters">
          <div className="tf-search-wrap">
            <input
              className="tf-search"
              type="text"
              placeholder="Buscar por parqueadero, tipo o valor..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="tf-veh-filters">
            {["todos", "carro", "moto"].map((v) => (
              <button
                key={v}
                className={`tf-filter-btn ${filtroVehiculo === v ? "tf-filter-active" : ""}`}
                onClick={() => setFiltroVehiculo(v)}
              >
                {v === "todos" ? "Todos" : v.charAt(0).toUpperCase() + v.slice(1) + "s"}
              </button>
            ))}
          </div>
        </div>

        {/* Tabla */}
        <div className="tf-table-wrap">
          {cargando ? (
            <div className="tf-loading"><div className="tf-spinner" /><span>Cargando tarifas...</span></div>
          ) : filtradas.length === 0 ? (
            <div className="tf-empty"><p>No se encontraron tarifas</p></div>
          ) : (
            <table className="tf-table">
              <thead>
                <tr>
                  <th>Parqueadero</th>
                  <th>Tipo vehículo</th>
                  <th>Valor / hora</th>
                  <th>Dinámica</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginadas.map((t) => (
                  <tr key={t.idTarifa}>
                    <td>
                      <div className="tf-park-cell">
                        <div className="tf-park-avatar">
                          {t.parqueadero?.nombre?.charAt(0)?.toUpperCase() || "P"}
                        </div>
                        <div>
                          <div className="tf-park-name">{t.parqueadero?.nombre || "—"}</div>
                          <div className="tf-park-dir">{t.parqueadero?.direccion || ""}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`tf-veh-badge tf-veh-${t.tipoVehiculo}`}>
                        {t.tipoVehiculo === "carro" ? "🚗 Carro" : "🏍️ Moto"}
                      </span>
                    </td>
                    <td className="tf-valor">{fmt(t.valorHora)}</td>
                    <td>
                      <span className={`tf-din-badge ${t.dinamico ? "tf-din-si" : "tf-din-no"}`}>
                        {t.dinamico ? "Dinámica" : "Fija"}
                      </span>
                    </td>
                    <td>
                      <div className="tf-actions">
                        <button className="tf-action-btn tf-edit-btn" onClick={() => abrirEditar(t)}>Editar</button>
                        <button className="tf-action-btn tf-delete-btn" onClick={() => setConfirmEliminar(t)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="tf-table-footer">
          <span>
            Mostrando {filtradas.length === 0 ? 0 : inicio + 1}–{Math.min(inicio + porPagina, filtradas.length)} de {filtradas.length} tarifas
          </span>
          <div className="tf-pagination">
            <button className="tf-page-btn" disabled={paginaActual === 1} onClick={() => setPaginaActual(paginaActual - 1)}>←</button>
            <span className="tf-page-info">Página {paginaActual} de {totalPaginas || 1}</span>
            <button className="tf-page-btn" disabled={paginaActual === totalPaginas || totalPaginas === 0} onClick={() => setPaginaActual(paginaActual + 1)}>→</button>
          </div>
        </div>
      </main>

      {/* ── Modal crear / editar ── */}
      {modal && (
        <div className="tf-modal-backdrop" onClick={cerrarModal}>
          <div className="tf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tf-modal-header">
              <div>
                <h2 className="tf-modal-title">{modal.modo === "crear" ? "Nueva tarifa" : "Editar tarifa"}</h2>
                <p className="tf-modal-sub">{modal.modo === "crear" ? "Completa los datos de la nueva tarifa" : "Modifica los datos de la tarifa"}</p>
              </div>
              <button className="tf-modal-close" onClick={cerrarModal}>✕</button>
            </div>

            <div className="tf-modal-body">
              {/* Parqueadero — obligatorio */}
              <div className="tf-modal-field">
                <label className="tf-modal-label">
                  Parqueadero <span className="tf-required">*</span>
                </label>
                <select
                  className="tf-modal-input tf-select"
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

              {/* Tipo vehículo */}
              <div className="tf-modal-field">
                <label className="tf-modal-label">Tipo de vehículo</label>
                <div className="tf-tipo-selector">
                  {["carro", "moto"].map((v) => (
                    <label key={v} className={`tf-tipo-option ${modal.data.tipoVehiculo === v ? "tf-tipo-selected" : ""}`}>
                      <input type="radio" name="tipoVehiculo" value={v} checked={modal.data.tipoVehiculo === v} onChange={handleChange} style={{ display: "none" }} />
                      <span>{v === "carro" ? "🚗 Carro" : "🏍️ Moto"}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Valor hora */}
              <div className="tf-modal-field">
                <label className="tf-modal-label">Valor por hora (COP) <span className="tf-required">*</span></label>
                <input
                  className="tf-modal-input"
                  type="number"
                  name="valorHora"
                  value={modal.data.valorHora}
                  onChange={handleChange}
                  placeholder="5000"
                  min="0"
                />
                {modal.data.valorHora && !isNaN(modal.data.valorHora) && (
                  <span className="tf-preview">{fmt(modal.data.valorHora)} / hora</span>
                )}
              </div>

              {/* Dinámica */}
              <div className="tf-modal-check-wrap">
                <label className="tf-check-label">
                  <div className={`tf-toggle ${modal.data.dinamico ? "tf-toggle-on" : ""}`}
                    onClick={() => setModal((prev) => ({ ...prev, data: { ...prev.data, dinamico: !prev.data.dinamico } }))}>
                    <div className="tf-toggle-knob" />
                  </div>
                  <div>
                    <div className="tf-check-title">Tarifa dinámica</div>
                    <div className="tf-check-sub">El precio varía según demanda u horario</div>
                  </div>
                </label>
              </div>
            </div>

            <div className="tf-modal-footer">
              <button className="tf-cancel-btn" onClick={cerrarModal}>Cancelar</button>
              <button className="tf-save-btn" onClick={guardar} disabled={guardando}>
                {guardando ? "Guardando..." : modal.modo === "crear" ? "Crear tarifa" : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal confirmar eliminar ── */}
      {confirmEliminar && (
        <div className="tf-modal-backdrop" onClick={() => setConfirmEliminar(null)}>
          <div className="tf-modal tf-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="tf-modal-header">
              <h2 className="tf-modal-title">Eliminar tarifa</h2>
              <button className="tf-modal-close" onClick={() => setConfirmEliminar(null)}>✕</button>
            </div>
            <div className="tf-modal-body">
              <p className="tf-confirm-text">
                ¿Eliminar la tarifa de <strong>{fmt(confirmEliminar.valorHora)}/hora</strong> para <strong>{confirmEliminar.parqueadero?.nombre}</strong>? Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="tf-modal-footer">
              <button className="tf-cancel-btn" onClick={() => setConfirmEliminar(null)}>Cancelar</button>
              <button className="tf-delete-confirm-btn" onClick={confirmar}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tarifas;