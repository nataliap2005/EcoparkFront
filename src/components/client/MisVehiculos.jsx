import { useEffect, useMemo, useState } from "react";
import {
  listarVehiculosPorUsuario,
  crearVehiculo,
  actualizarVehiculo,
  eliminarVehiculo,
} from "../../services/vehiculoService";
import { useToast } from "../../context/ToastContext";

const TIPOS = ["carro", "moto"];

const TIPO_META = {
  carro: {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M3 13l2-5h12l2 5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="2" y="13" width="18" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="6" cy="18" r="1.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16" cy="18" r="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    color: "#1565c0",
    bg: "#e3f2fd",
    label: "Carro",
  },
  moto: {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="5" cy="15" r="3" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="17" cy="15" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 15h6M14 15l-3-6h-2l-3 3h3l2 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 9l2-2h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    color: "#e65100",
    bg: "#fff3e0",
    label: "Moto",
  },
};

const EMPTY_FORM = {
  placa: "",
  tipo: "carro",
};

const obtenerIdUsuario = (usuario) => {
  if (usuario?.idUsuario) return usuario.idUsuario;
  if (usuario?.id) return usuario.id;

  try {
    const usuarioLocal = JSON.parse(localStorage.getItem("usuario"));
    return usuarioLocal?.idUsuario || usuarioLocal?.id || null;
  } catch {
    return null;
  }
};

const normalizarTipo = (tipo) => String(tipo || "").toLowerCase().trim();

const normalizarVehiculos = (data) => {
  if (!Array.isArray(data)) return [];

  return data.map((v) => ({
    ...v,
    idVehiculo: v.idVehiculo ?? v.id,
    placa: v.placa ?? "",
    tipo: normalizarTipo(v.tipo || v.tipoVehiculo) || "carro",
  }));
};

function MisVehiculos({ usuario }) {
  const toast = useToast();
  const [vehiculos, setVehiculos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmEliminar, setConfirmEliminar] = useState(null);
  const [errModal, setErrModal] = useState("");

  const idUsuario = obtenerIdUsuario(usuario);

  const cargar = async () => {
    if (!idUsuario) {
      setVehiculos([]);
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");

      const data = await listarVehiculosPorUsuario(idUsuario);
      setVehiculos(normalizarVehiculos(data));
    } catch (e) {
      console.error("Error al cargar vehículos:", e);
      setVehiculos([]);
      setError("No se pudieron cargar los vehículos.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idUsuario]);

  const abrirCrear = () => {
    setErrModal("");
    setModal({ modo: "crear", data: { ...EMPTY_FORM } });
  };

  const abrirEditar = (vehiculo) => {
    setErrModal("");
    setModal({
      modo: "editar",
      data: {
        ...vehiculo,
        placa: vehiculo.placa ?? "",
        tipo: normalizarTipo(vehiculo.tipo) || "carro",
      },
    });
  };

  const cerrarModal = () => {
    if (guardando) return;
    setModal(null);
    setErrModal("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setModal((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        [name]: name === "placa" ? value.toUpperCase() : value,
      },
    }));

    setErrModal("");
  };

  const placaDuplicada = (placa) => {
    const placaActual = placa?.trim().toUpperCase();

    return vehiculos.some((v) => {
      const mismaPlaca = v.placa?.trim().toUpperCase() === placaActual;
      const mismoVehiculo = v.idVehiculo === modal?.data?.idVehiculo;

      return mismaPlaca && (modal?.modo === "crear" || !mismoVehiculo);
    });
  };

  const guardar = async () => {
    if (!modal) return;

    const placa = modal.data.placa?.trim().toUpperCase();
    const tipo = normalizarTipo(modal.data.tipo);

    if (!idUsuario) {
      setErrModal("No se encontró el usuario de la sesión.");
      return;
    }

    if (!placa) {
      setErrModal("La placa es obligatoria.");
      return;
    }

    if (!/^[A-Z0-9-]{5,8}$/.test(placa)) {
      setErrModal("La placa debe tener entre 5 y 8 caracteres. Ejemplo: ABC-123.");
      return;
    }

    if (!TIPOS.includes(tipo)) {
      setErrModal("Selecciona un tipo de vehículo válido.");
      return;
    }

    if (placaDuplicada(placa)) {
      setErrModal("Ya tienes un vehículo registrado con esa placa.");
      return;
    }

    try {
      setGuardando(true);
      setErrModal("");

      const payload = {
        placa,
        tipo,
        usuario: { idUsuario },
      };

      if (modal.modo === "crear") {
        await crearVehiculo(payload);
      } else {
        await actualizarVehiculo(modal.data.idVehiculo, payload);
      }

      setModal(null);
      await cargar();
    } catch (e) {
      console.error("Error al guardar vehículo:", e);
      setErrModal(e?.message || "Error al guardar el vehículo.");
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!confirmEliminar?.idVehiculo) return;

    try {
      await eliminarVehiculo(confirmEliminar.idVehiculo);
      setConfirmEliminar(null);
      await cargar();
    } catch (e) {
      console.error("Error al eliminar vehículo:", e);
      toast.error("Error al eliminar: " + (e?.message || "Intenta nuevamente."));
    }
  };

  const carros = useMemo(
    () => vehiculos.filter((v) => normalizarTipo(v.tipo) === "carro").length,
    [vehiculos]
  );

  const motos = useMemo(
    () => vehiculos.filter((v) => normalizarTipo(v.tipo) === "moto").length,
    [vehiculos]
  );

  return (
    <div className="hc-view">
      <div className="hc-view-header">
        <p className="hc-eyebrow">Mi cuenta</p>
        <h1 className="hc-view-title">Mis vehículos</h1>
        <p className="hc-view-sub">Gestiona los vehículos asociados a tu cuenta</p>
      </div>

      <div className="mv-kpi-row">
        <div className="mv-kpi">
          <div className="mv-kpi-num">{vehiculos.length}</div>
          <div className="mv-kpi-lbl">Total vehículos</div>
        </div>

        <div className="mv-kpi">
          <div className="mv-kpi-num" style={{ color: "#1565c0" }}>
            {carros}
          </div>
          <div className="mv-kpi-lbl">Carros</div>
        </div>

        <div className="mv-kpi">
          <div className="mv-kpi-num" style={{ color: "#e65100" }}>
            {motos}
          </div>
          <div className="mv-kpi-lbl">Motos</div>
        </div>

        <button className="mv-add-btn" onClick={abrirCrear}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Agregar vehículo
        </button>
      </div>

      {error && <div className="mv-error-banner">{error}</div>}

      {cargando ? (
        <div className="mv-loading">
          <div className="mv-spinner" />
          <span>Cargando vehículos...</span>
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="mv-empty">
          <div className="mv-empty-icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M8 30l5-12h22l5 12" stroke="#d6e8d7" strokeWidth="2" strokeLinejoin="round" />
              <rect x="6" y="30" width="36" height="10" rx="3" stroke="#d6e8d7" strokeWidth="2" />
              <circle cx="14" cy="40" r="3" stroke="#d6e8d7" strokeWidth="2" />
              <circle cx="34" cy="40" r="3" stroke="#d6e8d7" strokeWidth="2" />
            </svg>
          </div>
          <p className="mv-empty-title">No tienes vehículos registrados</p>
          <p className="mv-empty-sub">Agrega tu primer vehículo para gestionar tus reservas</p>
        </div>
      ) : (
        <div className="mv-grid">
          {vehiculos.map((vehiculo) => {
            const meta = TIPO_META[normalizarTipo(vehiculo.tipo)] || TIPO_META.carro;

            return (
              <div key={vehiculo.idVehiculo} className="mv-card">
                <div className="mv-card-icon" style={{ background: meta.bg, color: meta.color }}>
                  {meta.icon}
                </div>

                <div className="mv-card-body">
                  <div className="mv-card-placa">{vehiculo.placa}</div>
                  <span className="mv-tipo-badge" style={{ background: meta.bg, color: meta.color }}>
                    {meta.label}
                  </span>
                </div>

                <div className="mv-card-actions">
                  <button className="mv-btn-edit" onClick={() => abrirEditar(vehiculo)}>
                    Editar
                  </button>
                  <button className="mv-btn-delete" onClick={() => setConfirmEliminar(vehiculo)}>
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="mv-backdrop" onClick={cerrarModal}>
          <div className="mv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mv-modal-header">
              <div>
                <h2 className="mv-modal-title">
                  {modal.modo === "crear" ? "Nuevo vehículo" : "Editar vehículo"}
                </h2>
                <p className="mv-modal-sub">
                  {modal.modo === "crear"
                    ? "Añade un vehículo a tu cuenta"
                    : "Modifica los datos del vehículo"}
                </p>
              </div>
              <button className="mv-modal-close" onClick={cerrarModal}>
                ✕
              </button>
            </div>

            <div className="mv-modal-body">
              {errModal && <div className="mv-error-banner">{errModal}</div>}

              <div className="mv-field">
                <label className="mv-label">Tipo de vehículo</label>

                <div className="mv-tipo-selector">
                  {TIPOS.map((tipo) => {
                    const meta = TIPO_META[tipo];
                    const seleccionado = modal.data.tipo === tipo;

                    return (
                      <button
                        key={tipo}
                        type="button"
                        className={`mv-tipo-opt ${seleccionado ? "mv-tipo-sel" : ""}`}
                        style={
                          seleccionado
                            ? { borderColor: meta.color, background: meta.bg, color: meta.color }
                            : {}
                        }
                        onClick={() => {
                          setModal((prev) => ({
                            ...prev,
                            data: { ...prev.data, tipo },
                          }));
                          setErrModal("");
                        }}
                      >
                        <span style={{ color: seleccionado ? meta.color : "#7a8f7b" }}>
                          {meta.icon}
                        </span>
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mv-field">
                <label className="mv-label">
                  Placa <span className="mv-required">*</span>
                </label>

                <input
                  className="mv-input mv-placa-input"
                  name="placa"
                  value={modal.data.placa}
                  onChange={handleChange}
                  placeholder="ABC-123"
                  maxLength={8}
                  style={{
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    fontWeight: 700,
                  }}
                />

                <span className="mv-hint">Se guardará en mayúsculas</span>
              </div>
            </div>

            <div className="mv-modal-footer">
              <button className="mv-cancel" onClick={cerrarModal} disabled={guardando}>
                Cancelar
              </button>
              <button className="mv-save" onClick={guardar} disabled={guardando}>
                {guardando
                  ? "Guardando..."
                  : modal.modo === "crear"
                    ? "Agregar vehículo"
                    : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmEliminar && (
        <div className="mv-backdrop" onClick={() => setConfirmEliminar(null)}>
          <div className="mv-modal mv-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="mv-modal-header">
              <h2 className="mv-modal-title">Eliminar vehículo</h2>
              <button className="mv-modal-close" onClick={() => setConfirmEliminar(null)}>
                ✕
              </button>
            </div>

            <div className="mv-modal-body">
              <p className="mv-confirm-text">
                ¿Eliminar el vehículo <strong>{confirmEliminar.placa}</strong>? Esta acción no se puede deshacer.
              </p>
            </div>

            <div className="mv-modal-footer">
              <button className="mv-cancel" onClick={() => setConfirmEliminar(null)}>
                Cancelar
              </button>
              <button className="mv-delete-btn" onClick={confirmarEliminacion}>
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MisVehiculos;
