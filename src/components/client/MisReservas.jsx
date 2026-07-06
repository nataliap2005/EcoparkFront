import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import {
  listarReservasPorUsuario,
  cancelarReserva,
  crearReserva,
} from "../../services/reservaService";
import {
  listarParqueaderos,
  listarTarifasParqueadero,
} from "../../services/parqueaderoClienteService";
import { listarVehiculosPorUsuario } from "../../services/vehiculoService";
import { useToast } from "../../context/ToastContext";

const ESTADO_META = {
  pendiente: { label: "Pendiente", color: "#e65100", bg: "#fff3e0" },
  activa: { label: "Activa", color: "#2e7d32", bg: "#e8f5e9" },
  completada: { label: "Completada", color: "#1565c0", bg: "#e3f2fd" },
  cancelada: { label: "Cancelada", color: "#9e9e9e", bg: "#f5f5f5" },
};

const FORM_VACIO = {
  idParqueadero: "",
  idVehiculo: "",
  fecha: "",
  horaInicio: "",
  horaFin: "",
};

const fmt = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(valor || 0));

const fmtFecha = (fecha) => {
  if (!fecha) return "—";
  const date = new Date(`${fecha}T00:00:00`);
  return date.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const fmtHora = (hora) => {
  if (!hora) return "—";
  return String(hora).slice(0, 5);
};

const horaAMinutos = (hora) => {
  if (!hora || !hora.includes(":")) return 0;
  const [hh, mm] = hora.split(":").map(Number);
  return hh * 60 + mm;
};

const hoyISO = () => {
  const hoy = new Date();
  return hoy.toISOString().split("T")[0];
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

const calcularEstadoDinamico = (reserva) => {
  const estadoOriginal = String(reserva.estado || "").toLowerCase().trim();

  if (estadoOriginal === "cancelada") return "cancelada";

  const fecha = reserva.fecha;
  const horaInicio = fmtHora(reserva.horaInicio);
  const horaFin = fmtHora(reserva.horaFin);

  if (!fecha || horaInicio === "—" || horaFin === "—") {
    return estadoOriginal || "pendiente";
  }

  const ahora = new Date();
  const inicioReserva = new Date(`${fecha}T${horaInicio}:00`);
  const finReserva = new Date(`${fecha}T${horaFin}:00`);

  if (ahora >= finReserva) return "completada";
  if (ahora >= inicioReserva) return "activa";
  return "pendiente";
};

const normalizarEstado = (estado) =>
  String(estado || "pendiente").toLowerCase().trim();

const normalizarTipo = (tipo) => String(tipo || "").toLowerCase().trim();

const normalizarReservas = (data) => {
  if (!Array.isArray(data)) return [];

  return data.map((r) => ({
    ...r,
    idReserva: r.idReserva ?? r.id,
    estado: normalizarEstado(r.estado),
    idParqueadero:
      r.idParqueadero ?? r.parqueadero?.idParqueadero ?? r.parqueadero?.id,
    idVehiculo: r.idVehiculo ?? r.vehiculo?.idVehiculo ?? r.vehiculo?.id,
  }));
};

const normalizarVehiculos = (data) => {
  if (!Array.isArray(data)) return [];

  return data.map((v) => ({
    ...v,
    idVehiculo: v.idVehiculo ?? v.id,
    placa: v.placa ?? "",
    tipo: normalizarTipo(v.tipo || v.tipoVehiculo) || "carro",
  }));
};

const normalizarParqueaderos = (data) => {
  if (!Array.isArray(data)) return [];

  return data.map((p) => ({
    ...p,
    idParqueadero: p.idParqueadero ?? p.id,
    nombre:
      p.nombre ??
      p.nombreParqueadero ??
      `Parqueadero #${p.idParqueadero ?? p.id}`,
    direccion: p.direccion ?? "",
  }));
};

const normalizarTarifas = (data) => {
  if (!Array.isArray(data)) return [];

  return data.map((t) => ({
    ...t,
    tipoVehiculo: normalizarTipo(t.tipoVehiculo || t.tipo),
    valorHora: Number(t.valorHora ?? t.valor ?? t.precioHora ?? 0),
  }));
};

function MisReservas({ usuario, setSeccion }) {
  const toast = useToast();
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState("todas");

  const [confirmCancelar, setConfirmCancelar] = useState(null);
  const [detalle, setDetalle] = useState(null);

  const [pagoReserva, setPagoReserva] = useState(null);
  const [metodoPago, setMetodoPago] = useState("");
  const [pagoProcesando, setPagoProcesando] = useState(false);
  const [pagoExitoso, setPagoExitoso] = useState(false);

  const [modalCrear, setModalCrear] = useState(false);
  const [parqueaderos, setParqueaderos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [tarifas, setTarifas] = useState([]);
  const [cargandoCrear, setCargandoCrear] = useState(false);
  const [errCrear, setErrCrear] = useState("");
  const [creando, setCreando] = useState(false);
  const [disponibilidad, setDisponibilidad] = useState(null);

  const [form, setForm] = useState({
    ...FORM_VACIO,
    fecha: hoyISO(),
  });

  const idUsuario = obtenerIdUsuario(usuario);

  const cargar = async () => {
    if (!idUsuario) {
      setReservas([]);
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");

      const data = await listarReservasPorUsuario(idUsuario);

      const lista = normalizarReservas(data).sort((a, b) => {
        const fechaA = new Date(
          `${a.fecha || "1900-01-01"}T${fmtHora(a.horaInicio)}`
        );
        const fechaB = new Date(
          `${b.fecha || "1900-01-01"}T${fmtHora(b.horaInicio)}`
        );
        return fechaB - fechaA;
      });

      setReservas(lista);
    } catch (e) {
      console.error("Error al cargar reservas:", e);
      setReservas([]);
      setError("No se pudieron cargar las reservas.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idUsuario]);

  const abrirModalCrear = async () => {
    setForm({ ...FORM_VACIO, fecha: hoyISO() });
    setErrCrear("");
    setTarifas([]);
    setDisponibilidad(null);
    setParqueaderos([]);
    setVehiculos([]);
    setModalCrear(true);
    setCargandoCrear(true);

    try {
      const [parqueaderosData, vehiculosData] = await Promise.all([
        listarParqueaderos(),
        idUsuario ? listarVehiculosPorUsuario(idUsuario) : Promise.resolve([]),
      ]);

      setParqueaderos(normalizarParqueaderos(parqueaderosData));
      setVehiculos(normalizarVehiculos(vehiculosData));
    } catch (e) {
      console.error("Error al cargar datos del formulario:", e);
      setParqueaderos([]);
      setVehiculos([]);
      setErrCrear("No se pudieron cargar los datos del formulario.");
    } finally {
      setCargandoCrear(false);
    }
  };

  const cerrarModalCrear = () => {
    if (creando) return;
    setModalCrear(false);
    setErrCrear("");
    setDisponibilidad(null);
  };

  useEffect(() => {
    if (!form.idParqueadero) {
      setTarifas([]);
      return;
    }

    listarTarifasParqueadero(form.idParqueadero)
      .then((data) => setTarifas(normalizarTarifas(data)))
      .catch((e) => {
        console.error("Error al cargar tarifas:", e);
        setTarifas([]);
      });
  }, [form.idParqueadero]);

  const vehiculoSeleccionado = useMemo(
    () =>
      vehiculos.find(
        (v) => Number(v.idVehiculo) === Number(form.idVehiculo)
      ),
    [vehiculos, form.idVehiculo]
  );

  const tipoVehiculo = normalizarTipo(vehiculoSeleccionado?.tipo);

  const tarifaAplicable = useMemo(
    () => tarifas.find((t) => normalizarTipo(t.tipoVehiculo) === tipoVehiculo),
    [tarifas, tipoVehiculo]
  );

  const calcularCosto = () => {
    if (!form.horaInicio || !form.horaFin || !tarifaAplicable) return null;

    const minutos =
      horaAMinutos(form.horaFin) - horaAMinutos(form.horaInicio);

    if (minutos <= 0) return null;

    const horas = minutos / 60;
    const costo = horas * Number(tarifaAplicable.valorHora || 0);

    return {
      horas: Math.round(horas * 10) / 10,
      costo,
    };
  };

  const costoEstimado = calcularCosto();

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrCrear("");
    setDisponibilidad(null);
  };

  const confirmarCancelarReserva = async () => {
    if (!confirmCancelar?.idReserva) return;

    try {
      await cancelarReserva(confirmCancelar.idReserva);
      setConfirmCancelar(null);
      await cargar();
    } catch (e) {
      console.error("Error al cancelar reserva:", e);
      toast.error("Error al cancelar: " + (e?.message || "Intenta nuevamente."));
    }
  };

  const validarFormularioReserva = () => {
    if (!idUsuario) return "No se encontró el usuario de la sesión.";
    if (!form.idParqueadero) return "Selecciona un parqueadero.";
    if (!form.idVehiculo) return "Selecciona un vehículo.";
    if (!form.fecha) return "Selecciona una fecha.";
    if (!form.horaInicio) return "Indica la hora de entrada.";
    if (!form.horaFin) return "Indica la hora de salida.";

    if (horaAMinutos(form.horaFin) <= horaAMinutos(form.horaInicio)) {
      return "La hora de salida debe ser posterior a la hora de entrada.";
    }

    const parqueadero = parqueaderos.find(
      (p) => Number(p.idParqueadero) === Number(form.idParqueadero)
    );

    if (!parqueadero) return "Parqueadero no encontrado.";
    if (!vehiculoSeleccionado) return "Vehículo no encontrado.";

    return "";
  };

  const verificarDisponibilidadLocal = () => {
    const idParqueaderoNuevo = Number(form.idParqueadero);
    const fechaNueva = form.fecha;
    const inicioNuevo = horaAMinutos(form.horaInicio);
    const finNuevo = horaAMinutos(form.horaFin);

    const hayCruce = reservas.some((reserva) => {
      const estado = calcularEstadoDinamico(reserva);
      const reservaOcupaEspacio =
        estado === "activa" || estado === "pendiente";

      const mismoParqueadero =
        Number(reserva.idParqueadero) === idParqueaderoNuevo ||
        Number(reserva.parqueadero?.idParqueadero) === idParqueaderoNuevo ||
        Number(reserva.parqueadero?.id) === idParqueaderoNuevo;

      const mismaFecha = reserva.fecha === fechaNueva;
      const inicioExistente = horaAMinutos(fmtHora(reserva.horaInicio));
      const finExistente = horaAMinutos(fmtHora(reserva.horaFin));

      const horariosSeCruzan =
        inicioNuevo < finExistente && finNuevo > inicioExistente;

      return (
        reservaOcupaEspacio &&
        mismoParqueadero &&
        mismaFecha &&
        horariosSeCruzan
      );
    });

    return !hayCruce;
  };

  const crearReservaFinal = async () => {
    const mensajeValidacion = validarFormularioReserva();

    if (mensajeValidacion) {
      setErrCrear(mensajeValidacion);
      return;
    }

    if (!verificarDisponibilidadLocal()) {
      setDisponibilidad("sin_cupo");
      setErrCrear(
        "Ya existe una reserva activa o pendiente en ese parqueadero durante ese horario."
      );
      return;
    }

    try {
      setCreando(true);
      setErrCrear("");
      setDisponibilidad("ok");

      const payload = {
        usuario: { idUsuario: Number(idUsuario) },
        parqueadero: { idParqueadero: Number(form.idParqueadero) },
        vehiculo: { idVehiculo: Number(form.idVehiculo) },
        fecha: form.fecha,
        horaInicio: `${form.horaInicio}:00`,
        horaFin: `${form.horaFin}:00`,
        estado: "activa",
      };

      await crearReserva(payload);
      setModalCrear(false);
      await cargar();
    } catch (e) {
      console.error("Error al crear reserva:", e);
      setErrCrear(e?.message || "Error al crear la reserva. Intenta de nuevo.");
    } finally {
      setCreando(false);
    }
  };

  const generarComprobantePDF = (reserva) => {
    const doc = new jsPDF({ unit: "mm", format: "a5" });
    const nombreUsuario = usuario?.nombre || "Cliente";

    doc.setFillColor(46, 125, 50);
    doc.rect(0, 0, 148, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("EcoPark", 10, 14);
    doc.setFontSize(10);
    doc.text("Comprobante de reserva", 10, 20);

    doc.setTextColor(30, 30, 30);
    let y = 34;
    const fila = (etiqueta, valor) => {
      doc.setFontSize(10);
      doc.setTextColor(120, 120, 120);
      doc.text(etiqueta, 10, y);
      doc.setFontSize(12);
      doc.setTextColor(20, 20, 20);
      doc.text(String(valor ?? "—"), 10, y + 6);
      y += 16;
    };

    fila("N.º de reserva", `#${reserva.idReserva}`);
    fila("Cliente", nombreUsuario);
    fila("Parqueadero", reserva.parqueadero?.nombre || `Parqueadero #${reserva.idParqueadero}`);
    fila("Dirección", reserva.parqueadero?.direccion || "—");
    fila("Vehículo", reserva.vehiculo?.placa || "—");
    fila("Fecha", fmtFecha(reserva.fecha));
    fila("Horario", `${fmtHora(reserva.horaInicio)} – ${fmtHora(reserva.horaFin)}`);
    fila("Estado", ESTADO_META[calcularEstadoDinamico(reserva)]?.label || reserva.estado);

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("Este comprobante es una constancia de tu reserva en EcoPark.", 10, y + 4);

    doc.save(`comprobante-reserva-${reserva.idReserva}.pdf`);
  };

  const abrirModalPago = (reserva) => {
    setPagoReserva(reserva);
    setMetodoPago("");
    setPagoExitoso(false);
    setPagoProcesando(false);
  };

  const cerrarModalPago = () => {
    if (pagoProcesando) return;
    setPagoReserva(null);
    setMetodoPago("");
    setPagoExitoso(false);
  };

  const simularPagoTarjeta = () => {
    setPagoProcesando(true);

    setTimeout(() => {
      setPagoProcesando(false);
      setPagoExitoso(true);
    }, 1800);
  };

  const FILTROS = ["todas", "pendiente", "activa", "completada"];

  const reservasConEstadoDinamico = useMemo(
    () =>
      reservas.map((r) => ({
        ...r,
        estadoDinamico: calcularEstadoDinamico(r),
      })),
    [reservas]
  );

  const reservasFiltradas = useMemo(() => {
    if (filtro === "todas") return reservasConEstadoDinamico;

    return reservasConEstadoDinamico.filter(
      (r) => r.estadoDinamico === filtro
    );
  }, [reservasConEstadoDinamico, filtro]);

  const activas = reservasConEstadoDinamico.filter(
    (r) => r.estadoDinamico === "activa"
  ).length;

  const pendientes = reservasConEstadoDinamico.filter(
    (r) => r.estadoDinamico === "pendiente"
  ).length;

  const completadas = reservasConEstadoDinamico.filter(
    (r) => r.estadoDinamico === "completada"
  ).length;

  return (
    <div className="hc-view">
      <div className="hc-view-header">
        <p className="hc-eyebrow">Mi cuenta</p>
        <h1 className="hc-view-title">Mis reservas</h1>
        <p className="hc-view-sub">
          Historial y estado de tus reservas de parqueadero
        </p>
      </div>

      <div className="mr-kpi-row">
        <div className="mr-kpi">
          <div className="mr-kpi-num">{reservas.length}</div>
          <div className="mr-kpi-lbl">Total</div>
        </div>

        <div className="mr-kpi">
          <div className="mr-kpi-num" style={{ color: "#2e7d32" }}>
            {activas}
          </div>
          <div className="mr-kpi-lbl">Activas</div>
        </div>

        <div className="mr-kpi">
          <div className="mr-kpi-num" style={{ color: "#e65100" }}>
            {pendientes}
          </div>
          <div className="mr-kpi-lbl">Pendientes</div>
        </div>

        <div className="mr-kpi">
          <div className="mr-kpi-num" style={{ color: "#1565c0" }}>
            {completadas}
          </div>
          <div className="mr-kpi-lbl">Completadas</div>
        </div>

        <button
          className="mv-add-btn"
          style={{ marginLeft: "auto" }}
          onClick={abrirModalCrear}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 3v10M3 8h10"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          Nueva reserva
        </button>
      </div>

      <div className="mr-filtros">
        {FILTROS.map((item) => (
          <button
            key={item}
            className={`mr-filtro-btn ${
              filtro === item ? "mr-filtro-active" : ""
            }`}
            onClick={() => setFiltro(item)}
          >
            {item === "todas" ? "Todas" : ESTADO_META[item]?.label}
          </button>
        ))}
      </div>

      {error && <div className="mr-error-banner">{error}</div>}

      {cargando ? (
        <div className="mr-loading">
          <div className="mr-spinner" />
          <span>Cargando reservas...</span>
        </div>
      ) : reservasFiltradas.length === 0 ? (
        <div className="mr-empty">
          <div className="mr-empty-icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect
                x="6"
                y="10"
                width="36"
                height="32"
                rx="4"
                stroke="#d6e8d7"
                strokeWidth="2"
              />
              <path
                d="M14 6v8M34 6v8M6 22h36"
                stroke="#d6e8d7"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M14 30h12M14 36h8"
                stroke="#d6e8d7"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="mr-empty-title">
            {filtro === "todas"
              ? "No tienes reservas aún"
              : `No hay reservas ${
                  ESTADO_META[filtro]?.label?.toLowerCase() || ""
                }s`}
          </p>

          <p className="mr-empty-sub">Crea una nueva reserva para empezar</p>
        </div>
      ) : (
        <div className="mr-list">
          {reservasFiltradas.map((reserva) => {
            const estado = reserva.estadoDinamico;
            const meta = ESTADO_META[estado] || ESTADO_META.pendiente;
            const puedeCancelar = estado === "pendiente" || estado === "activa";
            const puedePagar = estado === "pendiente" || estado === "activa";

            return (
              <div key={reserva.idReserva} className="mr-card">
                <div className="mr-card-left">
                  <div className="mr-card-park">
                    <div className="mr-park-avatar">
                      {reserva.parqueadero?.nombre
                        ?.charAt(0)
                        ?.toUpperCase() || "P"}
                    </div>

                    <div>
                      <div className="mr-park-name">
                        {reserva.parqueadero?.nombre ||
                          `Parqueadero #${reserva.idParqueadero || "—"}`}
                      </div>
                      <div className="mr-park-dir">
                        {reserva.parqueadero?.direccion || ""}
                      </div>
                    </div>
                  </div>

                  <div className="mr-card-meta">
                    <div className="mr-meta-item">
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                        <rect
                          x="1"
                          y="2"
                          width="11"
                          height="10"
                          rx="2"
                          stroke="#7a8f7b"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M4 1v2M9 1v2M1 5h11"
                          stroke="#7a8f7b"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                      {fmtFecha(reserva.fecha)}
                    </div>

                    <div className="mr-meta-item">
                      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                        <circle
                          cx="6.5"
                          cy="6.5"
                          r="5.5"
                          stroke="#7a8f7b"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M6.5 4v3l2 1"
                          stroke="#7a8f7b"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                      {fmtHora(reserva.horaInicio)} – {fmtHora(reserva.horaFin)}
                    </div>

                    {reserva.vehiculo?.placa && (
                      <div className="mr-meta-item">
                        Vehículo: {reserva.vehiculo.placa}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mr-card-right">
                  <span
                    className="mr-estado-badge"
                    style={{ background: meta.bg, color: meta.color }}
                  >
                    {meta.label}
                  </span>

                  <div className="mr-card-btns">
                    {puedePagar && (
                      <button
                        className="mr-btn-pagar"
                        onClick={() => abrirModalPago(reserva)}
                      >
                        Pagar
                      </button>
                    )}

                    <button
                      className="mr-btn-ver"
                      onClick={() => setDetalle(reserva)}
                    >
                      Ver detalle
                    </button>

                    <button
                      className="mr-btn-ver"
                      onClick={() => generarComprobantePDF(reserva)}
                      title="Descargar comprobante en PDF"
                    >
                      Comprobante PDF
                    </button>

                    {puedeCancelar && (
                      <button
                        className="mr-btn-cancel"
                        onClick={() => setConfirmCancelar(reserva)}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {detalle && (
        <div className="mr-backdrop" onClick={() => setDetalle(null)}>
          <div className="mr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mr-modal-header">
              <div>
                <h2 className="mr-modal-title">Detalle de reserva</h2>
                <p className="mr-modal-sub">#{detalle.idReserva}</p>
              </div>
              <button
                className="mr-modal-close"
                onClick={() => setDetalle(null)}
              >
                ✕
              </button>
            </div>

            <div className="mr-modal-body">
              <div className="mr-detalle-grid">
                <div className="mr-detalle-row">
                  <span className="mr-detalle-lbl">Parqueadero</span>
                  <span className="mr-detalle-val">
                    {detalle.parqueadero?.nombre || "—"}
                  </span>
                </div>

                <div className="mr-detalle-row">
                  <span className="mr-detalle-lbl">Dirección</span>
                  <span className="mr-detalle-val">
                    {detalle.parqueadero?.direccion || "—"}
                  </span>
                </div>

                {detalle.vehiculo?.placa && (
                  <div className="mr-detalle-row">
                    <span className="mr-detalle-lbl">Vehículo</span>
                    <span className="mr-detalle-val">
                      {detalle.vehiculo.placa}
                      {detalle.vehiculo?.tipo
                        ? ` - ${detalle.vehiculo.tipo}`
                        : ""}
                    </span>
                  </div>
                )}

                <div className="mr-detalle-row">
                  <span className="mr-detalle-lbl">Fecha</span>
                  <span className="mr-detalle-val">
                    {fmtFecha(detalle.fecha)}
                  </span>
                </div>

                <div className="mr-detalle-row">
                  <span className="mr-detalle-lbl">Hora entrada</span>
                  <span className="mr-detalle-val">
                    {fmtHora(detalle.horaInicio)}
                  </span>
                </div>

                <div className="mr-detalle-row">
                  <span className="mr-detalle-lbl">Hora salida</span>
                  <span className="mr-detalle-val">
                    {fmtHora(detalle.horaFin)}
                  </span>
                </div>

                <div className="mr-detalle-row">
                  <span className="mr-detalle-lbl">Estado</span>
                  <span
                    className="mr-estado-badge"
                    style={{
                      background: ESTADO_META[detalle.estadoDinamico]?.bg,
                      color: ESTADO_META[detalle.estadoDinamico]?.color,
                    }}
                  >
                    {ESTADO_META[detalle.estadoDinamico]?.label ||
                      detalle.estado}
                  </span>
                </div>
              </div>
            </div>

            <div className="mr-modal-footer">
              <button
                className="mr-btn-cerrar"
                onClick={() => setDetalle(null)}
              >
                Cerrar
              </button>
              <button
                className="mv-save"
                onClick={() => generarComprobantePDF(detalle)}
              >
                Descargar comprobante PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {pagoReserva && (
        <div className="mr-backdrop" onClick={cerrarModalPago}>
          <div
            className="mr-modal mr-modal-pago"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mr-modal-header">
              <div>
                <h2 className="mr-modal-title">Pagar reserva</h2>
                <p className="mr-modal-sub">
                  {pagoReserva.parqueadero?.nombre || "Parqueadero"} ·{" "}
                  {fmtFecha(pagoReserva.fecha)}
                </p>
              </div>

              <button className="mr-modal-close" onClick={cerrarModalPago}>
                ✕
              </button>
            </div>

            <div className="mr-modal-body">
              {!metodoPago && (
                <>
                  <p className="mr-confirm-text">
                    Selecciona el método de pago para tu reserva.
                  </p>

                  <div className="mr-pago-opciones">
                    <button
                      className="mr-pago-card"
                      onClick={() => setMetodoPago("efectivo")}
                    >
                      <div className="mr-pago-icon">💵</div>
                      <div>
                        <strong>Efectivo</strong>
                        <span>Paga directamente al llegar al parqueadero.</span>
                      </div>
                    </button>

                    <button
                      className="mr-pago-card"
                      onClick={() => setMetodoPago("tarjeta")}
                    >
                      <div className="mr-pago-icon">💳</div>
                      <div>
                        <strong>Tarjeta</strong>
                        <span>
                          Simula un pago con tarjeta débito o crédito.
                        </span>
                      </div>
                    </button>
                  </div>
                </>
              )}

              {metodoPago === "efectivo" && (
                <div className="mr-pago-resultado">
                  <div className="mr-pago-success-icon">✓</div>
                  <h3>Pago en efectivo seleccionado</h3>
                  <p>
                    Tu reserva queda pendiente de pago. Debes pagar al llegar al
                    parqueadero.
                  </p>

                  <div className="mr-pago-resumen">
                    <span>Parqueadero</span>
                    <strong>{pagoReserva.parqueadero?.nombre || "—"}</strong>

                    <span>Fecha</span>
                    <strong>{fmtFecha(pagoReserva.fecha)}</strong>

                    <span>Horario</span>
                    <strong>
                      {fmtHora(pagoReserva.horaInicio)} –{" "}
                      {fmtHora(pagoReserva.horaFin)}
                    </strong>
                  </div>
                </div>
              )}

              {metodoPago === "tarjeta" && !pagoExitoso && (
                <div className="mr-pago-form">
                  <p className="mr-confirm-text">
                    Ingresa los datos de la tarjeta. Este flujo es solo una
                    simulación.
                  </p>

                  <div className="mv-field">
                    <label className="mv-label">Nombre del titular</label>
                    <input
                      className="mv-input"
                      type="text"
                      placeholder="Ej: Natalia López"
                    />
                  </div>

                  <div className="mv-field">
                    <label className="mv-label">Número de tarjeta</label>
                    <input
                      className="mv-input"
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      maxLength="19"
                    />
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                    }}
                  >
                    <div className="mv-field">
                      <label className="mv-label">Vencimiento</label>
                      <input
                        className="mv-input"
                        type="text"
                        placeholder="MM/AA"
                        maxLength="5"
                      />
                    </div>

                    <div className="mv-field">
                      <label className="mv-label">CVV</label>
                      <input
                        className="mv-input"
                        type="password"
                        placeholder="123"
                        maxLength="3"
                      />
                    </div>
                  </div>
                </div>
              )}

              {metodoPago === "tarjeta" && pagoExitoso && (
                <div className="mr-pago-resultado">
                  <div className="mr-pago-success-icon">✓</div>
                  <h3>Pago simulado exitoso</h3>
                  <p>
                    El pago con tarjeta fue procesado correctamente en la
                    simulación.
                  </p>

                  <div className="mr-pago-resumen">
                    <span>Parqueadero</span>
                    <strong>{pagoReserva.parqueadero?.nombre || "—"}</strong>

                    <span>Fecha</span>
                    <strong>{fmtFecha(pagoReserva.fecha)}</strong>

                    <span>Horario</span>
                    <strong>
                      {fmtHora(pagoReserva.horaInicio)} –{" "}
                      {fmtHora(pagoReserva.horaFin)}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            <div className="mr-modal-footer">
              {metodoPago && !pagoExitoso && (
                <button
                  className="mr-btn-cerrar"
                  onClick={() => setMetodoPago("")}
                  disabled={pagoProcesando}
                >
                  Volver
                </button>
              )}

              <button
                className="mr-btn-cerrar"
                onClick={cerrarModalPago}
                disabled={pagoProcesando}
              >
                Cerrar
              </button>

              {metodoPago === "tarjeta" && !pagoExitoso && (
                <button
                  className="mv-save"
                  onClick={simularPagoTarjeta}
                  disabled={pagoProcesando}
                >
                  {pagoProcesando ? "Procesando..." : "Pagar ahora"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmCancelar && (
        <div className="mr-backdrop" onClick={() => setConfirmCancelar(null)}>
          <div
            className="mr-modal mr-modal-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mr-modal-header">
              <h2 className="mr-modal-title">Cancelar reserva</h2>
              <button
                className="mr-modal-close"
                onClick={() => setConfirmCancelar(null)}
              >
                ✕
              </button>
            </div>

            <div className="mr-modal-body">
              <p className="mr-confirm-text">
                ¿Cancelar la reserva del{" "}
                <strong>{fmtFecha(confirmCancelar.fecha)}</strong> en{" "}
                <strong>
                  {confirmCancelar.parqueadero?.nombre ||
                    `parqueadero #${confirmCancelar.idParqueadero || "—"}`}
                </strong>
                ?
              </p>
            </div>

            <div className="mr-modal-footer">
              <button
                className="mr-btn-cerrar"
                onClick={() => setConfirmCancelar(null)}
              >
                No, mantener
              </button>

              <button
                className="mr-btn-cancel-confirm"
                onClick={confirmarCancelarReserva}
              >
                Sí, cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalCrear && (
        <div className="mr-backdrop" onClick={cerrarModalCrear}>
          <div
            className="mr-modal"
            style={{ maxWidth: 520, maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mr-modal-header">
              <div>
                <h2 className="mr-modal-title">Nueva reserva</h2>
                <p className="mr-modal-sub">
                  Reserva un espacio en el parqueadero
                </p>
              </div>

              <button className="mr-modal-close" onClick={cerrarModalCrear}>
                ✕
              </button>
            </div>

            <div
              className="mr-modal-body"
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              {errCrear && <div className="mv-error-banner">{errCrear}</div>}

              {cargandoCrear ? (
                <div className="mr-loading" style={{ padding: "24px 0" }}>
                  <div className="mr-spinner" />
                  <span>Cargando datos...</span>
                </div>
              ) : (
                <>
                  <div className="mv-field">
                    <label className="mv-label">
                      Parqueadero <span className="mv-required">*</span>
                    </label>

                    <select
                      className="mv-input hc-perfil-select"
                      name="idParqueadero"
                      value={form.idParqueadero}
                      onChange={handleFormChange}
                    >
                      <option value="">— Seleccionar parqueadero —</option>
                      {parqueaderos.map((parqueadero) => (
                        <option
                          key={parqueadero.idParqueadero}
                          value={parqueadero.idParqueadero}
                        >
                          {parqueadero.nombre}
                          {parqueadero.direccion
                            ? ` – ${parqueadero.direccion}`
                            : ""}
                        </option>
                      ))}
                    </select>

                    {parqueaderos.length === 0 && (
                      <span className="mv-hint">
                        No hay parqueaderos disponibles en este momento.
                      </span>
                    )}
                  </div>

                  <div className="mv-field">
                    <label className="mv-label">
                      Vehículo <span className="mv-required">*</span>
                    </label>

                    {vehiculos.length === 0 ? (
                      <div
                        style={{
                          fontSize: 13,
                          color: "#7a8f7b",
                          background: "#f7f9f4",
                          borderRadius: 10,
                          padding: "10px 14px",
                          border: "1.5px solid #edf3ed",
                        }}
                      >
                        No tienes vehículos registrados.{" "}
                        <button
                          type="button"
                          style={{
                            background: "none",
                            border: "none",
                            color: "#2e7d32",
                            fontWeight: 600,
                            cursor: "pointer",
                            fontSize: 13,
                            padding: 0,
                          }}
                          onClick={() => {
                            setModalCrear(false);
                            if (setSeccion) setSeccion("vehiculos");
                          }}
                        >
                          Ir a Mis vehículos →
                        </button>
                      </div>
                    ) : (
                      <select
                        className="mv-input hc-perfil-select"
                        name="idVehiculo"
                        value={form.idVehiculo}
                        onChange={handleFormChange}
                      >
                        <option value="">— Seleccionar vehículo —</option>
                        {vehiculos.map((vehiculo) => (
                          <option
                            key={vehiculo.idVehiculo}
                            value={vehiculo.idVehiculo}
                          >
                            {vehiculo.placa} (
                            {vehiculo.tipo === "carro" ? "Carro" : "Moto"})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="mv-field">
                    <label className="mv-label">
                      Fecha <span className="mv-required">*</span>
                    </label>

                    <input
                      className="mv-input"
                      type="date"
                      name="fecha"
                      value={form.fecha}
                      min={hoyISO()}
                      onChange={handleFormChange}
                    />
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                    }}
                  >
                    <div className="mv-field">
                      <label className="mv-label">
                        Hora entrada <span className="mv-required">*</span>
                      </label>

                      <input
                        className="mv-input"
                        type="time"
                        name="horaInicio"
                        value={form.horaInicio}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div className="mv-field">
                      <label className="mv-label">
                        Hora salida <span className="mv-required">*</span>
                      </label>

                      <input
                        className="mv-input"
                        type="time"
                        name="horaFin"
                        value={form.horaFin}
                        onChange={handleFormChange}
                      />
                    </div>
                  </div>

                  {form.idParqueadero && form.idVehiculo && (
                    <div
                      style={{
                        background: "#f0f9f0",
                        border: "1.5px solid #d6e8d7",
                        borderRadius: 12,
                        padding: "14px 16px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      {tarifaAplicable ? (
                        <>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 13,
                              color: "#3a5c3c",
                            }}
                          >
                            <span>
                              Tarifa{" "}
                              {tipoVehiculo === "carro" ? "carro" : "moto"}
                            </span>
                            <strong>
                              {fmt(tarifaAplicable.valorHora)}/hora
                              {tarifaAplicable.dinamico ? " (dinámica)" : ""}
                            </strong>
                          </div>

                          {costoEstimado && (
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: 14,
                                color: "#1b3a1e",
                                borderTop: "1px solid #d6e8d7",
                                paddingTop: 8,
                              }}
                            >
                              <span>Estimado ({costoEstimado.horas}h)</span>
                              <strong style={{ color: "#2e7d32" }}>
                                {fmt(costoEstimado.costo)}
                              </strong>
                            </div>
                          )}
                        </>
                      ) : (
                        <span style={{ fontSize: 13, color: "#7a8f7b" }}>
                          No hay tarifa configurada para este tipo de vehículo
                          en este parqueadero.
                        </span>
                      )}
                    </div>
                  )}

                  {disponibilidad === "sin_cupo" && (
                    <div
                      style={{
                        background: "#fff3e0",
                        border: "1.5px solid #ffcc80",
                        borderRadius: 10,
                        padding: "10px 14px",
                        fontSize: 13,
                        color: "#e65100",
                      }}
                    >
                      Ya existe una reserva activa o pendiente en ese
                      parqueadero durante ese horario.
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mr-modal-footer">
              <button
                className="mr-btn-cerrar"
                onClick={cerrarModalCrear}
                disabled={creando}
              >
                Cancelar
              </button>

              <button
                className="mv-save"
                onClick={crearReservaFinal}
                disabled={
                  creando ||
                  cargandoCrear ||
                  vehiculos.length === 0 ||
                  parqueaderos.length === 0
                }
              >
                {creando ? "Creando..." : "Confirmar reserva"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MisReservas;