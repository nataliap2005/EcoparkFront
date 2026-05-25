import { apiRequest, toArray } from "./api";

const BASE_URL = "/vehiculos";

export async function obtenerVehiculos() {
  const data = await apiRequest(BASE_URL, {}, []);
  return toArray(data);
}

export async function obtenerVehiculoPorId(idVehiculo) {
  if (!idVehiculo) return null;

  return await apiRequest(`${BASE_URL}/${idVehiculo}`, {}, null);
}

export async function obtenerVehiculosPorUsuario(usuarioId) {
  if (!usuarioId) return [];

  const data = await apiRequest(BASE_URL, {}, []);
  const vehiculos = toArray(data);

  return vehiculos.filter((vehiculo) => {
    const idUsuarioVehiculo =
      vehiculo.idUsuario ??
      vehiculo.usuario?.idUsuario ??
      vehiculo.usuario?.id;

    return Number(idUsuarioVehiculo) === Number(usuarioId);
  });
}

export async function crearVehiculo(vehiculo) {
  return await apiRequest(BASE_URL, {
    method: "POST",
    body: JSON.stringify(vehiculo),
  });
}

export async function actualizarVehiculo(idVehiculo, vehiculo) {
  return await apiRequest(`${BASE_URL}/${idVehiculo}`, {
    method: "PUT",
    body: JSON.stringify(vehiculo),
  });
}

export async function eliminarVehiculo(idVehiculo) {
  return await apiRequest(`${BASE_URL}/${idVehiculo}`, {
    method: "DELETE",
  });
}

/* Alias por compatibilidad */
export const listarVehiculos = obtenerVehiculos;
export const listarVehiculosPorUsuario = obtenerVehiculosPorUsuario;
export const getVehiculos = obtenerVehiculos;
export const getVehiculoById = obtenerVehiculoPorId;
export const getVehiculosByUsuario = obtenerVehiculosPorUsuario;
export const registrarVehiculo = crearVehiculo;
export const editarVehiculo = actualizarVehiculo;
export const deleteVehiculo = eliminarVehiculo;