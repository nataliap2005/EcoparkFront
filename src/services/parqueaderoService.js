const API_URL = "http://localhost:8090/parqueaderos";

export const listarParqueaderos = async () => {
  const response = await fetch(API_URL);
  return response.json();
};

export const obtenerParqueaderoPorId = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  return response.json();
};

export const crearParqueadero = async (parqueadero) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parqueadero),
  });
  return response.json();
};

export const actualizarParqueadero = async (id, parqueadero) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parqueadero),
  });
  return response.json();
};

export const eliminarParqueadero = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Error al eliminar: ${response.status}`);
  }
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};