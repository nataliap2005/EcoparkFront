import { apiRequest, toArray } from "./api";

const BASE_PARQUEADEROS = "/parqueaderos";
const BASE_TARIFAS = "/tarifas";
const BASE_HORARIOS = "/horarios";

export async function obtenerParqueaderosCliente() {
  const data = await apiRequest(BASE_PARQUEADEROS, {}, []);
  return toArray(data);
}

export async function obtenerParqueaderoPorId(id) {
  if (!id) return null;
  return await apiRequest(`${BASE_PARQUEADEROS}/${id}`, {}, null);
}

export async function listarTarifasParqueadero(idParqueadero) {
  if (!idParqueadero) return [];

  const data = await apiRequest(BASE_TARIFAS, {}, []);
  const tarifas = toArray(data);

  return tarifas.filter((tarifa) => {
    const id =
      tarifa.idParqueadero ??
      tarifa.parqueadero?.idParqueadero ??
      tarifa.parqueadero?.id;

    return Number(id) === Number(idParqueadero);
  });
}

export async function listarHorariosParqueadero(idParqueadero) {
  if (!idParqueadero) return [];

  const data = await apiRequest(BASE_HORARIOS, {}, []);
  const horarios = toArray(data);

  return horarios.filter((horario) => {
    const id =
      horario.idParqueadero ??
      horario.parqueadero?.idParqueadero ??
      horario.parqueadero?.id;

    return Number(id) === Number(idParqueadero);
  });
}

/* Alias por compatibilidad */
export const listarParqueaderos = obtenerParqueaderosCliente;
export const getParqueaderos = obtenerParqueaderosCliente;
export const getParqueaderosCliente = obtenerParqueaderosCliente;
export const getParqueaderoById = obtenerParqueaderoPorId;