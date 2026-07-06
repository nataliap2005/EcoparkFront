import { createContext, useCallback, useContext, useRef, useState } from "react";
import "../styles/toast.css";

const ToastContext = createContext(null);

let idCounter = 0;

/**
 * Proveedor global de notificaciones "toast".
 *
 * Reemplaza los alert()/confirm() nativos del navegador por avisos
 * que aparecen dentro de la propia interfaz, con el mismo lenguaje visual
 * del resto de la app (para que se sienta "pensado" y no un popup del sistema).
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const show = useCallback(
    (mensaje, { tipo = "info", duracion = 4500 } = {}) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, mensaje, tipo }]);

      if (duracion > 0) {
        timers.current[id] = setTimeout(() => remove(id), duracion);
      }
      return id;
    },
    [remove]
  );

  const toast = {
    show,
    success: (mensaje, opts) => show(mensaje, { tipo: "success", ...opts }),
    error: (mensaje, opts) => show(mensaje, { tipo: "error", ...opts }),
    info: (mensaje, opts) => show(mensaje, { tipo: "info", ...opts }),
    warning: (mensaje, opts) => show(mensaje, { tipo: "warning", ...opts }),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-item toast-${t.tipo}`}>
            <span className="toast-icon" aria-hidden="true">
              {t.tipo === "success" && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.15" />
                  <path d="M4.5 8.2l2.2 2.2L11.5 5.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {t.tipo === "error" && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.15" />
                  <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              )}
              {t.tipo === "warning" && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.15" />
                  <path d="M8 4.5v4.2M8 11v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              )}
              {t.tipo === "info" && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="currentColor" opacity="0.15" />
                  <path d="M8 7.2v3.6M8 5v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              )}
            </span>
            <span className="toast-msg">{t.mensaje}</span>
            <button
              className="toast-close"
              onClick={() => remove(t.id)}
              aria-label="Cerrar notificación"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Hook para lanzar notificaciones desde cualquier componente:
 *   const toast = useToast();
 *   toast.error("Error al eliminar el usuario");
 *   toast.success("Usuario actualizado");
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast debe usarse dentro de un <ToastProvider>");
  }
  return ctx;
}
