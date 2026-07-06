import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { listarReservas } from "../../services/reservaService";
import { listarPagos } from "../../services/pagoService";
import { listarParqueaderos } from "../../services/parqueaderoService";
import { listarVehiculos } from "../../services/vehiculoService";
import SidebarAdmin from "./SidebarAdmin";
import "../../styles/parqueaderoAdmin.css";

const fmtFecha = (valor) => {
  if (!valor) return "";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return String(valor);
  return fecha.toLocaleString("es-CO");
};

function Reportes() {
  const [reservas, setReservas] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [parqueaderos, setParqueaderos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [generando, setGenerando] = useState(false);
  const [pagina, setPagina] = useState(1);

  const cargar = async () => {
    try {
      setCargando(true);
      const [r, pg, pk, vh] = await Promise.all([
        listarReservas(),
        listarPagos().catch(() => []),
        listarParqueaderos(),
        listarVehiculos().catch(() => []),
      ]);
      setReservas(Array.isArray(r) ? r : []);
      setPagos(Array.isArray(pg) ? pg : []);
      setParqueaderos(Array.isArray(pk) ? pk : []);
      setVehiculos(Array.isArray(vh) ? vh : []);
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  // Algunas reservas llegan del backend sin el objeto `vehiculo` anidado
  // (solo con el id). Este mapa permite resolver la placa igual, cruzando
  // por idVehiculo contra el listado completo de vehículos.
  const placaPorIdVehiculo = vehiculos.reduce((mapa, v) => {
    if (v?.idVehiculo != null) mapa[v.idVehiculo] = v.placa;
    return mapa;
  }, {});

  const obtenerPlaca = (r) => {
    if (r.vehiculo?.placa) return r.vehiculo.placa;
    const idVehiculo = r.idVehiculo ?? r.vehiculo?.idVehiculo;
    if (idVehiculo != null && placaPorIdVehiculo[idVehiculo]) {
      return placaPorIdVehiculo[idVehiculo];
    }
    return "";
  };

  const exportarExcel = () => {
    setGenerando(true);
    try {
      const filaReservas = reservas.map((r) => ({
        "N.º reserva": r.idReserva,
        Parqueadero: r.parqueadero?.nombre || "",
        Cliente: r.usuario?.nombre || "",
        Vehículo: r.vehiculo?.tipoVehiculo || r.vehiculo?.tipo || "",
        Placa: obtenerPlaca(r),
        Fecha: r.fecha || "",
        "Hora inicio": r.horaInicio || "",
        "Hora fin": r.horaFin || "",
        Estado: r.estado || "",
      }));

      const filaPagos = pagos.map((p) => ({
        "N.º pago": p.idPago,
        Referencia: p.referencia || "",
        "N.º reserva": p.reserva?.idReserva || "",
        Subtotal: Number(p.subtotal || 0),
        IVA: Number(p.iva || 0),
        Total: Number(p.montoTotal || 0),
        "Método de pago": p.metodoPago || "",
        Fecha: fmtFecha(p.fechaPago),
      }));

      const resumenPorParqueadero = parqueaderos.map((pk) => {
        const reservasParqueadero = reservas.filter(
          (r) => r.parqueadero?.idParqueadero === pk.idParqueadero
        );
        return {
          Parqueadero: pk.nombre,
          "Total reservas": reservasParqueadero.length,
          Activas: reservasParqueadero.filter((r) => r.estado === "activa").length,
          Canceladas: reservasParqueadero.filter((r) => r.estado === "cancelada").length,
        };
      });

      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, XLSX.utils.json_to_sheet(filaReservas), "Reservas");
      XLSX.utils.book_append_sheet(libro, XLSX.utils.json_to_sheet(filaPagos), "Pagos");
      XLSX.utils.book_append_sheet(libro, XLSX.utils.json_to_sheet(resumenPorParqueadero), "Resumen por parqueadero");

      const fechaArchivo = new Date().toISOString().split("T")[0];
      XLSX.writeFile(libro, `reporte-ecopark-${fechaArchivo}.xlsx`);
    } finally {
      setGenerando(false);
    }
  };

  const totalRecaudado = pagos.reduce((acc, p) => acc + Number(p.montoTotal || 0), 0);

  const POR_PAGINA = 20;
  const totalPaginas = Math.max(1, Math.ceil(reservas.length / POR_PAGINA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const reservasPagina = reservas.slice(
    (paginaSegura - 1) * POR_PAGINA,
    paginaSegura * POR_PAGINA
  );

  return (
    <div className="pk-root">
      <SidebarAdmin />

      <main className="pk-main">
        <div className="pk-topbar">
          <div>
            <h1 className="pk-page-title">Reportes</h1>
            <p className="pk-page-sub">
              Resumen de reservas y pagos, exportable a Excel para análisis externo
            </p>
          </div>
          <div className="pk-topbar-actions">
            <button className="pk-refresh-btn" onClick={cargar}>Actualizar</button>
            <button className="pk-create-btn" onClick={exportarExcel} disabled={generando || cargando}>
              {generando ? "Generando..." : "Exportar a Excel"}
            </button>
          </div>
        </div>

        <div className="pk-stats-grid">
          <div className="pk-stat-card">
            <div className="pk-stat-num">{reservas.length}</div>
            <div className="pk-stat-lbl">Reservas registradas</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">{pagos.length}</div>
            <div className="pk-stat-lbl">Pagos registrados</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">
              {new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(totalRecaudado)}
            </div>
            <div className="pk-stat-lbl">Total recaudado</div>
          </div>
          <div className="pk-stat-card">
            <div className="pk-stat-num">{parqueaderos.length}</div>
            <div className="pk-stat-lbl">Parqueaderos activos</div>
          </div>
        </div>

        <div className="pk-table-wrap">
          {cargando ? (
            <div className="pk-loading">
              <div className="pk-spinner"></div>
              <span>Cargando datos...</span>
            </div>
          ) : reservas.length === 0 ? (
            <div className="pk-empty"><p>No hay reservas registradas todavía</p></div>
          ) : (
            <table className="pk-table">
              <thead>
                <tr>
                  <th>N.º</th>
                  <th>Parqueadero</th>
                  <th>Placa</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {reservasPagina.map((r) => (
                  <tr key={r.idReserva}>
                    <td>#{r.idReserva}</td>
                    <td className="pk-td-sec">{r.parqueadero?.nombre || "—"}</td>
                    <td className="pk-td-sec">{obtenerPlaca(r) || "—"}</td>
                    <td className="pk-td-sec">{r.fecha}</td>
                    <td className="pk-td-sec">{r.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {reservas.length > 0 && (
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
    </div>
  );
}

export default Reportes;