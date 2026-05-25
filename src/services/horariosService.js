const BASE_URL = "http://localhost:8090/horarios"; 

export const listarHorarios = async () => {
  const res = await fetch(BASE_URL);
  if (!res.ok) throw new Error("Error al listar horarios");
  return res.json();
};

export const obtenerHorario = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`);
  if (!res.ok) throw new Error("Error al obtener horario");
  return res.json();
};

export const crearHorario = async (horario) => {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(horario),
  });
  if (!res.ok) throw new Error("Error al crear horario");
  return res.json();
};

export const actualizarHorario = async (id, horario) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(horario),
  });
  if (!res.ok) throw new Error("Error al actualizar horario");
  return res.json();
};

export const eliminarHorario = async (id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Error al eliminar horario");
};