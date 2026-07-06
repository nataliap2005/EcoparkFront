import { useEffect, useMemo, useState } from "react";
import {
  listarIngresosSalidas,
  crearIngresoSalida,
  registrarSalida,
  eliminarIngresoSalida,
} from "../../services/ingresoSalidaService";
import { listarParqueaderos } from "../../services/parqueaderoService";
import { listarVehiculos } from "../../services/vehiculoService";
import SidebarAdmin from "./SidebarAdmin";
import "../../styles/parqueaderoAdmin.css";
import { obtenerIdsParqueaderosAsignados } from "../../routes/sesion.js";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = {
  idVehiculo: "",
  idParqueadero: "",
  espacioAsignado: "",
};

function obtenerUsuarioSesion() {
  try {
    return JSON.parse(localStorage.getItem("usuario") || "{}");
  } catch {
    return {};
  }
}

const fmtFechaHora = (valor) => {
  if (!valor) return "—";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "—";
  return fecha.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function IngresoSalida() {
  const toast = useToast();
  const usuario = obtenerUsuarioSesion();
  const idRol = Number(usuario?.rol?.idRol ?? usuario?.rol ?? 0);
  const esColaborador = idRol === 3;
  const idsParqueaderosAsignados = obtenerIdsParqueaderosAsignados(usuario);

  const [movimientos, setMovimientos] = useState([]);
  const [parqueaderos, setParqueaderos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [modal, setModal] = useState(null); // null | { data }
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);

  const cargar = async () => {
    try {
      setCargando(true);
      const [movs, parks, vehs] = await Promise.all([
        listarIngresosSalidas(),
        listarParqueaderos(),
        listarVehiculos(),
      ]);
      setMovimientos(Array.isArray(movs) ? movs : []);
      setParqueaderos(Array.isArray(parks) ? parks : []);
      setVehiculos(Array.isArray(vehs) ? vehs : []);
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  // Si es colaborador, solo ve los movimientos de SU parqueadero asignado.
  const movimientosVisibles = useMemo(() => {
    if (!esColaborador) return movimientos;
    if (idsParqueaderosAsignados.length === 0) return [];
    return movimientos.filter(
      (m) => idsParqueaderosAsignados.includes(m.parqueadero?.idParqueadero)
    );
  }, [movimientos, esColaborador, idsParqueaderosAsignados]);

  const filtrados = movimientosVisibles.filter((m) => {
    const q = busqueda.toLowerCase();
    return (
      m.vehiculo?.placa?.toLowerCase().includes(q) ||
      m.parqueadero?.nombre?.toLowerCase().includes(q) ||
      m.espacioAsignado?.toLowerCase().includes(q)
    );
  });

  const POR_PAGINA = 10;
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const movimientosPagina = filtrados.slice(
    (paginaSegura - 1) * POR_PAGINA,
    paginaSegura * POR_PAGINA
  );

  useEffect(() => {
    setPagina(1);
  }, [busqueda]);

  const abrirCrear = () => {
    setModal({
      ...EMPTY_FORM,
      idParqueadero: esColaborador
        ? String(idsParqueaderosAsignados[0] || "")
        : "",
    });
  };

  const cerrarModal = () => setModal(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setModal((prev) => ({ ...prev, [name]: value }));
  };

  const guardar = async () => {
    if (!modal.idVehiculo || !modal.idParqueadero || !modal.espacioAsignado) {
      toast.warning("Completa vehículo, parqueadero y espacio asignado.");
      return;
    }

    try {
      setGuardando(true);
      const payload = {
        vehiculo: { idVehiculo: Number(modal.idVehiculo) },
        parqueadero: { idParqueadero: Number(modal.idParqueadero) },
        espacioAsignado: modal.espacioAsignado,
        horaIngreso: new Date().toISOString(),
      };
      await crearIngresoSalida(payload);
      cerrarModal();
      await cargar();
    } catch (e) {
      toast.error(e.message || "Error al registrar el ingreso");
    } finally {
      setGuardando(false);
    }
  };

  const marcarSalida = async (mov) => {
    try {
      await registrarSalida(mov, new Date().toISOString());
      await cargar();
    } catch (e) {
      toast.error(e.message || "Error al registrar la salida");
    }
  };

  const confirmar = async () => {
    try {
      await eliminarIngresoSalida(confirmEliminar.idMovimiento);
      setConfirmEliminar(null);
      await cargar();
    } catch (e) {
      toast.error(e.message || "Error al eliminar el movimiento");
    }
  };

  const parqueaderosDisponibles = esColaborador
    ? parqueaderos.filter((p) => idsParqueaderosAsignados.includes(p.idParqueadero))
    : parqueaderos;

  const activos = movimientosVisibles.filter((m) => !m.horaSalida).length;

  return (
    <div className="pk-root">
      <SidebarAdmin />

      <main className="pk-main">
        <div className="pk-topbar">
          <div>
            <h1 className="pk-page-title">Ingresos y salidas</h1>
            <p className="pk-page-sub">
              {esColaborador
                ? idsParqueaderosAsignados.length > 1
                  ? `Movimientos de vehículos en tus ${idsParqueaderosAsignados.length} parqueaderos asignados`
                  : `Movimientos de vehículos en ${
                      parqueaderosDisponibles[0]?.nombre || "tu parqueadero asignado"
                    }`
                : "Control operativo de entrada y salida de vehículos en todos los parqueaderos"}
            </p>
          </div>
          <div className="pk-topbar-actions">
            <button className="pk-refresh-btn" onClick={cargar}>Actualizar</button>
            <button
              className="pk-create-btn"
              onClick={abrirCrear}
              disabled={esColaborador && idsParqueaderosAsignados.length === 0}
            >
              + Registrar ingreso
            </button>
          </div>
        </div>

        {esColaborador && idsParqueaderosAsignados.length === 0 && (
          <div className="pk-empty" style={{ marginBottom: 20 }}>
            <p>
              Tu usuario todavía no tiene un parqueadero asignado. Pide a un
              administrador que te asigne uno desde Usuarios.
            </p>
          </div>
        )}

        <div className="pk-stats-grid">
          <div className="pk-stat-card">
            <div className="pk-stat-num">{movimientosVisibles.length}</div>
            <div className="pk-stat-lbl">Movimientos registrados</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">{activos}</div>
            <div className="pk-stat-lbl">Vehículos actualmente dentro</div>
          </div>
        </div>

        <div className="pk-filters">
          <div className="pk-search-wrap">
            <input
              className="pk-search"
              type="text"
              placeholder="Buscar por placa, parqueadero o espacio..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        <div className="pk-table-wrap">
          {cargando ? (
            <div className="pk-loading">
              <div className="pk-spinner"></div>
              <span>Cargando movimientos...</span>
            </div>
          ) : filtrados.length === 0 ? (
            <div className="pk-empty"><p>No hay movimientos registrados</p></div>
          ) : (
            <table className="pk-table">
              <thead>
                <tr>
                  <th>Vehículo</th>
                  <th>Parqueadero</th>
                  <th>Espacio</th>
                  <th>Ingreso</th>
                  <th>Salida</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {movimientosPagina.map((m) => (
                  <tr key={m.idMovimiento}>
                    <td>{m.vehiculo?.placa || "—"}</td>
                    <td className="pk-td-sec">{m.parqueadero?.nombre || "—"}</td>
                    <td className="pk-td-sec">{m.espacioAsignado}</td>
                    <td className="pk-td-sec">{fmtFechaHora(m.horaIngreso)}</td>
                    <td className="pk-td-sec">
                      {m.horaSalida ? (
                        fmtFechaHora(m.horaSalida)
                      ) : (
                        <span className="pk-tipo-badge" style={{ color: "#2e7d32", background: "#e8f5e9" }}>
                          En parqueadero
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="pk-actions">
                        {!m.horaSalida && (
                          <button className="pk-action-btn pk-edit-btn" onClick={() => marcarSalida(m)}>
                            Registrar salida
                          </button>
                        )}
                        <button className="pk-action-btn pk-delete-btn" onClick={() => setConfirmEliminar(m)}>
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

        {filtrados.length > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              marginTop: 16,
            }}
          >
            <button
              type="button"
              onClick={() => setPagina((p) => Math.max(1, p - 1))}
              disabled={paginaSegura <= 1}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "1px solid #d7e2d8",
                background: "#fff",
                color: paginaSegura <= 1 ? "#c3d0c4" : "#2e7d32",
                cursor: paginaSegura <= 1 ? "default" : "pointer",
                fontSize: 16,
                lineHeight: 1,
              }}
              aria-label="Página anterior"
            >
              ←
            </button>

            <span style={{ fontSize: 13, color: "#5c6f5d" }}>
              Página {paginaSegura} de {totalPaginas}
            </span>

            <button
              type="button"
              onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
              disabled={paginaSegura >= totalPaginas}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "1px solid #d7e2d8",
                background: "#fff",
                color: paginaSegura >= totalPaginas ? "#c3d0c4" : "#2e7d32",
                cursor: paginaSegura >= totalPaginas ? "default" : "pointer",
                fontSize: 16,
                lineHeight: 1,
              }}
              aria-label="Página siguiente"
            >
              →
            </button>
          </div>
        )}
      </main>

      {modal && (
        <div className="pk-modal-backdrop" onClick={cerrarModal}>
          <div className="pk-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pk-modal-header">
              <div>
                <h2 className="pk-modal-title">Registrar ingreso</h2>
                <p className="pk-modal-sub">Registra la entrada de un vehículo al parqueadero</p>
              </div>
              <button className="pk-modal-close" onClick={cerrarModal}>✕</button>
            </div>

            <div className="pk-modal-body">
              <div className="pk-modal-field">
                <label className="pk-modal-label">Vehículo</label>
                <select className="pk-modal-input" name="idVehiculo" value={modal.idVehiculo} onChange={handleChange}>
                  <option value="">— Seleccionar vehículo —</option>
                  {vehiculos.map((v) => (
                    <option key={v.idVehiculo} value={v.idVehiculo}>
                      {v.placa} ({v.tipo || v.tipoVehiculo})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pk-modal-field">
                <label className="pk-modal-label">Parqueadero</label>
                <select
                  className="pk-modal-input"
                  name="idParqueadero"
                  value={modal.idParqueadero}
                  onChange={handleChange}
                  disabled={esColaborador && idsParqueaderosAsignados.length <= 1}
                >
                  <option value="">— Seleccionar parqueadero —</option>
                  {parqueaderosDisponibles.map((p) => (
                    <option key={p.idParqueadero} value={p.idParqueadero}>
                      {p.nombre}
                    </option>
                  ))}
                </select>
                {esColaborador && (
                  <span className="mv-hint">
                    {idsParqueaderosAsignados.length > 1
                      ? "Como colaborador solo puedes registrar movimientos en tus parqueaderos asignados."
                      : "Como colaborador solo puedes registrar movimientos en tu parqueadero asignado."}
                  </span>
                )}
              </div>

              <div className="pk-modal-field">
                <label className="pk-modal-label">Espacio asignado</label>
                <input
                  className="pk-modal-input"
                  name="espacioAsignado"
                  value={modal.espacioAsignado}
                  onChange={handleChange}
                  placeholder="Ej: A-12"
                />
              </div>
            </div>

            <div className="pk-modal-footer">
              <button className="pk-cancel-btn" onClick={cerrarModal}>Cancelar</button>
              <button className="pk-save-btn" onClick={guardar} disabled={guardando}>
                {guardando ? "Guardando..." : "Registrar ingreso"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmEliminar && (
        <div className="pk-modal-backdrop" onClick={() => setConfirmEliminar(null)}>
          <div className="pk-modal pk-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="pk-modal-header">
              <h2 className="pk-modal-title">Eliminar movimiento</h2>
              <button className="pk-modal-close" onClick={() => setConfirmEliminar(null)}>✕</button>
            </div>
            <div className="pk-modal-body">
              <p className="pk-confirm-text">
                ¿Eliminar el movimiento del vehículo{" "}
                <strong>{confirmEliminar.vehiculo?.placa}</strong>?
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

export default IngresoSalida;