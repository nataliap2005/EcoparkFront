import { useState } from "react";
import { listarUsuarios } from "../services/usuarioService";
import "../styles/login.css";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState("");
  const [mostrarAviso, setMostrarAviso] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    // El correo se normaliza a minúsculas y sin espacios antes de enviarse,
    // sin importar cómo lo haya escrito la persona.
    const emailNormalizado = email.trim().toLowerCase().replace(/\s+/g, "");

    try {
      const usuarios = await listarUsuarios();

      const usuarioEncontrado = usuarios.find(
        (u) => u.email?.trim().toLowerCase() === emailNormalizado && u.contrasena === contrasena
      );

      if (!usuarioEncontrado) {
        setError("Correo o contraseña incorrectos");
        return;
      }

      // No guardamos la contraseña en el navegador.
      const { contrasena: _contrasena, ...usuarioSinContrasena } =
        usuarioEncontrado;

      localStorage.setItem("usuario", JSON.stringify(usuarioSinContrasena));

      const idRol = Number(
        usuarioEncontrado?.rol?.idRol ?? usuarioEncontrado?.rol ?? 0
      );

      // Validación por rol
      if (idRol === 1) {
        navigate("/home-cliente", { replace: true });
      } else if (idRol === 2) {
        navigate("/dashboard", { replace: true });
      } else if (idRol === 3) {
        navigate("/parqueadero-admin", { replace: true });
      } else {
        setError("Rol no autorizado");
      }
    } catch (err) {
      setError("Error al iniciar sesión");
      console.error(err);
    }
  };

  return (
    <div className="lp-root">
      <header className="lp-header">
        <div className="lp-logo-mark">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 3C6 3 3 6 3 10C7 10 10 8 10 8C10 8 13 10 17 10C17 6 14 3 10 3Z"
              fill="white"
              opacity="0.9"
            />
            <path
              d="M10 8C10 8 7 10 3 10C3 13.5 5 16 8 17L10 13L12 17C15 16 17 13.5 17 10C13 10 10 8 10 8Z"
              fill="white"
              opacity="0.6"
            />
          </svg>
        </div>
        <span className="lp-logo-text">EcoPark</span>
      </header>

      <div className="lp-body">
        <div className="lp-left">
          <div className="lp-left-overlay"></div>
          <div className="lp-left-circles"></div>

          <div className="lp-left-tag">
            <svg width="8" height="8" viewBox="0 0 8 8">
              <circle cx="4" cy="4" r="4" fill="#a5d6a7" />
            </svg>
            Plataforma de parqueaderos
          </div>

          <h2>Gestión inteligente de parqueaderos</h2>
          <p>
            Busca, reserva y administra espacios de parqueo desde un solo lugar.
          </p>

          <div className="lp-stats">
            <div>
              <div className="lp-stat-num">120+</div>
              <div className="lp-stat-lbl">Parqueaderos</div>
            </div>
            <div>
              <div className="lp-stat-num">98%</div>
              <div className="lp-stat-lbl">Satisfacción</div>
            </div>
            <div>
              <div className="lp-stat-num">3k+</div>
              <div className="lp-stat-lbl">Usuarios</div>
            </div>
          </div>
        </div>

        <div className="lp-right">
          <p className="lp-eyebrow">Bienvenido de vuelta</p>
          <h1>Inicia sesión</h1>
          <p className="lp-sub">Accede a tu cuenta para continuar</p>

          <form onSubmit={handleLogin}>
            <div className="lp-field">
              <label className="lp-label">Correo electrónico</label>
              <div className="lp-input-wrap">
                <svg
                  className="lp-input-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <rect
                    x="1"
                    y="3"
                    width="14"
                    height="10"
                    rx="2"
                    stroke="#9eb89f"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M1 5.5l7 4.5 7-4.5"
                    stroke="#9eb89f"
                    strokeWidth="1.3"
                  />
                </svg>

                <input
                  className="lp-input"
                  type="email"
                  placeholder="tucorreo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="lp-field">
              <label className="lp-label">Contraseña</label>
              <div className="lp-input-wrap">
                <svg
                  className="lp-input-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <rect
                    x="3"
                    y="7"
                    width="10"
                    height="7"
                    rx="1.5"
                    stroke="#9eb89f"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M5 7V5a3 3 0 016 0v2"
                    stroke="#9eb89f"
                    strokeWidth="1.3"
                  />
                </svg>

                <input
                  className={`lp-input lp-input-password ${
                    error ? "lp-input-error" : ""
                  }`}
                  type={mostrarContrasena ? "text" : "password"}
                  placeholder="••••••••"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="lp-eye-btn"
                  onClick={() => setMostrarContrasena(!mostrarContrasena)}
                >
                  {mostrarContrasena ? (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#9eb89f"
                      strokeWidth="1.8"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#9eb89f"
                      strokeWidth="1.8"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  )}
                </button>
              </div>

              {error && <p className="lp-error">{error}</p>}
            </div>

            <div className="lp-forgot">
              <button
                type="button"
                className="lp-forgot-btn"
                onClick={() => setMostrarAviso(!mostrarAviso)}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {mostrarAviso && (
              <div className="lp-aviso-contrasena">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <circle
                    cx="7.5"
                    cy="7.5"
                    r="6.5"
                    stroke="#2e7d32"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M7.5 7v4M7.5 5v.5"
                    stroke="#2e7d32"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <span>
                  Para recuperar tu contraseña comunícate con el administrador al
                  correo{" "}
                  <a href="mailto:admin@ecopark.com" className="lp-aviso-link">
                    admin@ecopark.com
                  </a>
                </span>
              </div>
            )}

            <button className="lp-btn" type="submit">
              Entrar
            </button>
          </form>

          <p className="lp-register">
            ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;