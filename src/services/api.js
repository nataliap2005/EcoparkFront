const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8090";

export async function apiRequest(endpoint, options = {}, fallback = null) {
  try {
    const headers = {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const text = await response.text();

    let data = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      if (response.status === 404 && fallback !== null) {
        return fallback;
      }

      const message =
        data?.message ||
        data?.mensaje ||
        data?.error ||
        `Error HTTP ${response.status}`;

      throw new Error(message);
    }

    return data ?? fallback;
  } catch (error) {
    console.error("Error en petición HTTP:", error);
    throw error;
  }
}

export function toArray(data) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.resultados)) return data.resultados;

  return [];
}