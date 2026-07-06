import { useState } from "react";
import { registrarUsuario } from "../services/usuarioService";
import "../styles/registroUsuario.css";
import { Link, useNavigate } from "react-router-dom";

function RegistroUsuario() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState({
    nombre: "",
    email: "",
    contrasena: "",
    celular: "",
    discapacidad: false,
    metodoPago: "",
  });

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setUsuario({
      ...usuario,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // El correo se normaliza a minúsculas y sin espacios antes de enviarse,
    // sin importar cómo lo haya escrito la persona.
    const usuarioNormalizado = {
      ...usuario,
      email: usuario.email.trim().toLowerCase().replace(/\s+/g, ""),
    };

    try {
      await registrarUsuario(usuarioNormalizado);

      setMensaje("Usuario creado correctamente");
      setError("");

      setUsuario({
        nombre: "",
        email: "",
        contrasena: "",
        celular: "",
        discapacidad: false,
        metodoPago: "",
      });

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      setError(error.message || "Error al registrar usuario");
      setMensaje("");
      console.error(error);
    }
  };

  return (
    <div className="rp-root">
      <header className="rp-header">
        <div className="rp-logo-mark">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 3C6 3 3 6 3 10C7 10 10 8 10 8C10 8 13 10 17 10C17 6 14 3 10 3Z" fill="white" opacity="0.9" />
            <path d="M10 8C10 8 7 10 3 10C3 13.5 5 16 8 17L10 13L12 17C15 16 17 13.5 17 10C13 10 10 8 10 8Z" fill="white" opacity="0.6" />
          </svg>
        </div>
        <span className="rp-logo-text">EcoPark</span>
      </header>

      <div className="rp-body">
        <div className="rp-left">
          <div className="rp-left-overlay"></div>
          <div className="rp-left-circles"></div>

          <div className="rp-left-tag">
            <svg width="8" height="8" viewBox="0 0 8 8">
              <circle cx="4" cy="4" r="4" fill="#a5d6a7" />
            </svg>
            Únete a EcoPark
          </div>

          <h2>Tu espacio te está esperando</h2>
          <p>Crea tu cuenta y empieza a reservar espacios de parqueo de forma rápida y segura.</p>

          <div className="rp-benefits">
            <div className="rp-benefit-item">
              <div className="rp-benefit-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span>Reservas en tiempo real</span>
            </div>

            <div className="rp-benefit-item">
              <div className="rp-benefit-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span>Pagos seguros y rápidos</span>
            </div>

            <div className="rp-benefit-item">
              <div className="rp-benefit-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span>Espacios para personas con discapacidad</span>
            </div>

            <div className="rp-benefit-item">
              <div className="rp-benefit-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span>Acceso a más de 120 parqueaderos</span>
            </div>
          </div>

          <div className="rp-stats">
            <div>
              <div className="rp-stat-num">120+</div>
              <div className="rp-stat-lbl">Parqueaderos</div>
            </div>
            <div>
              <div className="rp-stat-num">98%</div>
              <div className="rp-stat-lbl">Satisfacción</div>
            </div>
            <div>
              <div className="rp-stat-num">3k+</div>
              <div className="rp-stat-lbl">Usuarios</div>
            </div>
          </div>
        </div>

        <div className="rp-right">
          <p className="rp-eyebrow">Crear cuenta</p>
          <h1>Regístrate gratis</h1>
          <p className="rp-sub">Completa tus datos para comenzar</p>

          <form onSubmit={handleSubmit}>
            <div className="rp-field">
              <label className="rp-label">Nombre completo</label>
              <div className="rp-input-wrap">
                <svg className="rp-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="5" r="3" stroke="#9eb89f" strokeWidth="1.3" />
                  <path d="M2 14c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="#9eb89f" strokeWidth="1.3" strokeLinecap="round" />
                </svg>

                <input
                  className="rp-input"
                  type="text"
                  name="nombre"
                  placeholder="Tu nombre completo"
                  value={usuario.nombre}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="rp-field">
              <label className="rp-label">Correo electrónico</label>
              <div className="rp-input-wrap">
                <svg className="rp-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="1" y="3" width="14" height="10" rx="2" stroke="#9eb89f" strokeWidth="1.3" />
                  <path d="M1 5.5l7 4.5 7-4.5" stroke="#9eb89f" strokeWidth="1.3" />
                </svg>

                <input
                  className="rp-input"
                  type="email"
                  name="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={usuario.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="rp-row">
              <div className="rp-field">
                <label className="rp-label">Celular</label>
                <div className="rp-input-wrap">
                  <svg className="rp-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="4" y="1" width="8" height="14" rx="2" stroke="#9eb89f" strokeWidth="1.3" />
                    <circle cx="8" cy="12" r="0.8" fill="#9eb89f" />
                  </svg>

                  <input
                    className="rp-input"
                    type="text"
                    name="celular"
                    placeholder="3000000000"
                    value={usuario.celular}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="rp-field">
                <label className="rp-label">Método de pago</label>
                <div className="rp-input-wrap">
                  <svg className="rp-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="1" y="3" width="14" height="10" rx="2" stroke="#9eb89f" strokeWidth="1.3" />
                    <path d="M1 6h14" stroke="#9eb89f" strokeWidth="1.3" />
                    <rect x="3" y="8.5" width="3" height="1.5" rx="0.5" fill="#9eb89f" />
                  </svg>

                  <select
                    className="rp-input"
                    name="metodoPago"
                    value={usuario.metodoPago}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona método</option>
                    <option value="Efectivo">Efectivo</option>
                    <option value="Tarjeta">Tarjeta</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rp-field">
              <label className="rp-label">Contraseña</label>
              <div className="rp-input-wrap">
                <svg className="rp-input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="#9eb89f" strokeWidth="1.3" />
                  <path d="M5 7V5a3 3 0 016 0v2" stroke="#9eb89f" strokeWidth="1.3" />
                </svg>

                <input
                  className="rp-input rp-input-password"
                  type={mostrarContrasena ? "text" : "password"}
                  name="contrasena"
                  placeholder="••••••••"
                  value={usuario.contrasena}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="rp-eye-btn"
                  onClick={() => setMostrarContrasena(!mostrarContrasena)}
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {mostrarContrasena ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9eb89f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9eb89f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="rp-checkbox-wrap">
              <label className="rp-checkbox-label">
                <input
                  type="checkbox"
                  name="discapacidad"
                  checked={usuario.discapacidad}
                  onChange={handleChange}
                  className="rp-checkbox-input"
                />

                <span className="rp-checkbox-custom">
                  {usuario.discapacidad && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M1.5 5l2.5 2.5L8.5 2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>

                <span className="rp-checkbox-text">Tengo alguna discapacidad</span>
              </label>
            </div>

            <button className="rp-btn" type="submit">
              Crear cuenta
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {mensaje && <p className="rp-success">{mensaje}</p>}
            {error && <p className="rp-error">{error}</p>}
          </form>

          <p className="rp-login">
            ¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegistroUsuario;