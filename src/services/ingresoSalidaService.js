const API_URL = "http://localhost:8090/ingresos-salidas";

export const listarIngresosSalidas = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Error al listar ingresos y salidas");
  return response.json();
};

export const obtenerIngresoSalidaPorId = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error("Error al obtener el movimiento");
  return response.json();
};

export const crearIngresoSalida = async (movimiento) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(movimiento),
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || data || "Error al registrar el movimiento");
  }

  return data;
};

export const actualizarIngresoSalida = async (id, movimiento) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(movimiento),
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || data || "Error al actualizar el movimiento");
  }

  return data;
};

export const eliminarIngresoSalida = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Error al eliminar: ${response.status}`);
  }

  return true;
};

/**
 * Registrar la salida de un vehículo que ya tiene un ingreso abierto
 * (horaSalida = null). Se usa el mismo endpoint PUT enviando el
 * objeto completo con la horaSalida actualizada.
 */
export const registrarSalida = async (movimiento, horaSalidaISO) => {
  const payload = { ...movimiento, horaSalida: horaSalidaISO };
  return actualizarIngresoSalida(movimiento.idMovimiento, payload);
};
