import { apiRequest, toArray } from "./api";

const BASE_URL = "/reservas";

export async function obtenerReservas() {
  const data = await apiRequest(BASE_URL, {}, []);
  return toArray(data);
}

export async function obtenerReservaPorId(idReserva) {
  if (!idReserva) return null;

  return await apiRequest(`${BASE_URL}/${idReserva}`, {}, null);
}

export async function obtenerReservasPorUsuario(usuarioId) {
  if (!usuarioId) return [];

  const data = await apiRequest(BASE_URL, {}, []);
  const reservas = toArray(data);

  return reservas.filter((reserva) => {
    const idUsuarioReserva =
      reserva.idUsuario ??
      reserva.usuario?.idUsuario ??
      reserva.usuario?.id;

    return Number(idUsuarioReserva) === Number(usuarioId);
  });
}

export async function crearReserva(reserva) {
  return await apiRequest(BASE_URL, {
    method: "POST",
    body: JSON.stringify(reserva),
  });
}

export async function actualizarReserva(idReserva, reserva) {
  return await apiRequest(`${BASE_URL}/${idReserva}`, {
    method: "PUT",
    body: JSON.stringify(reserva),
  });
}

export async function cancelarReserva(idReserva) {
  return await apiRequest(`${BASE_URL}/${idReserva}`, {
    method: "DELETE",
  });
}

export async function eliminarReserva(idReserva) {
  return await apiRequest(`${BASE_URL}/${idReserva}`, {
    method: "DELETE",
  });
}

export const listarReservas = obtenerReservas;
export const listarReservasPorUsuario = obtenerReservasPorUsuario;
export const getReservas = obtenerReservas;
export const getReservaById = obtenerReservaPorId;
export const getReservasByUsuario = obtenerReservasPorUsuario;
export const registrarReserva = crearReserva;
export const editarReserva = actualizarReserva;
export const deleteReserva = eliminarReserva;