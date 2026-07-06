/**
 * Helpers para leer la sesión guardada en localStorage.
 * Separados de PrivateRoute.jsx para no romper el Fast Refresh de Vite
 * (ese archivo debe exportar únicamente el componente).
 */
export function obtenerUsuarioSesion() {
  try {
    const raw = localStorage.getItem("usuario");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function obtenerIdRol(usuario) {
  return usuario?.rol?.idRol ?? usuario?.rol ?? null;
}

/**
 * Devuelve la lista de parqueaderos asignados a un usuario (colaborador),
 * sin importar si el back respondió con el nuevo formato de arreglo
 * (`parqueaderosAsignados`) o con el formato antiguo de un solo
 * parqueadero (`parqueaderoAsignado`), para no romper sesiones ya
 * guardadas en localStorage con el formato viejo.
 */
export function obtenerParqueaderosAsignados(usuario) {
  if (!usuario) return [];

  if (Array.isArray(usuario.parqueaderosAsignados)) {
    return usuario.parqueaderosAsignados.filter(Boolean);
  }

  if (usuario.parqueaderoAsignado) {
    return [usuario.parqueaderoAsignado];
  }

  return [];
}

/** Devuelve solo los IDs (números) de los parqueaderos asignados. */
export function obtenerIdsParqueaderosAsignados(usuario) {
  return obtenerParqueaderosAsignados(usuario)
    .map((p) => p?.idParqueadero)
    .filter((id) => id != null)
    .map(Number);
}

/** true si el parqueadero con ese ID está entre los asignados al usuario. */
export function tieneParqueaderoAsignado(usuario, idParqueadero) {
  if (idParqueadero == null) return false;
  return obtenerIdsParqueaderosAsignados(usuario).includes(Number(idParqueadero));
}
