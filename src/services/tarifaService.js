const API_URL = "http://localhost:8090/tarifas";

export const listarTarifas = async () => {
  const response = await fetch(API_URL);
  return response.json();
};

export const crearTarifa = async (tarifa) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tarifa),
  });
  return response.json();
};

export const actualizarTarifa = async (id, tarifa) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tarifa),
  });
  return response.json();
};

export const eliminarTarifa = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(`Error al eliminar: ${response.status}`);
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
};