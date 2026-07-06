const API_URL = "http://localhost:8090/usuarios";

// Lee el cuerpo de una respuesta fallida y arma un mensaje de error legible.
// El backend devuelve cosas como { "error": "Ya existe un usuario..." }
// (email/celular duplicado) o un mapa de validaciones de campo
// ({ "email": "El email no tiene un formato válido" }).
const construirError = async (response) => {
  let cuerpo = null;

  try {
    cuerpo = await response.json();
  } catch {
    // el cuerpo no era JSON, se ignora y se usa el mensaje genérico de abajo
  }

  if (cuerpo?.error) {
    return new Error(cuerpo.error);
  }

  if (cuerpo && typeof cuerpo === "object") {
    const primerMensaje = Object.values(cuerpo)[0];
    if (primerMensaje) return new Error(primerMensaje);
  }

  return new Error(`Error en la solicitud (${response.status})`);
};

export const registrarUsuario = async (usuario) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  });

  if (!response.ok) {
    throw await construirError(response);
  }

  return response.json();
};

export const listarUsuarios = async () => {
  const response = await fetch(API_URL);
  return response.json();
};

export const obtenerUsuarioPorId = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  return response.json();
};

export const actualizarUsuario = async (id, usuario) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  });

  if (!response.ok) {
    throw await construirError(response);
  }

  return response.json();
};

export const eliminarUsuario = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(`Error al eliminar: ${response.status}`);
  }

  const text = await response.text();
  if (!text) return null; // 204 No Content o body vacío → éxito igual
  try {
    return JSON.parse(text);
  } catch {
    return text; // devuelve el texto plano si no es JSON válido
  }
};