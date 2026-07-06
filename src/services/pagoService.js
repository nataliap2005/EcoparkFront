const API_URL = "http://localhost:8090/pagos";

export const listarPagos = async () => {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("Error al listar pagos");
  return response.json();
};

export const obtenerPagoPorId = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  if (!response.ok) throw new Error("Error al obtener el pago");
  return response.json();
};
