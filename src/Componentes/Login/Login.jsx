import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";
import "./Login.css";

const mensajesDeIngreso = [
  "Verificando tus credenciales...",
  "Cargando los datos de tu usuario...",
  "Preparando tu panel de administración...",
];

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [pasoCarga, setPasoCarga] = useState(0);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const navigate = useNavigate();
  const { login, user } = useAuth();

  useEffect(() => {
    if (user) navigate("/admin", { replace: true });
  }, [navigate, user]);

  useEffect(() => {
    if (!cargando) {
      setPasoCarga(0);
      return undefined;
    }

    const temporizador = window.setInterval(() => {
      setPasoCarga((paso) => (paso + 1) % mensajesDeIngreso.length);
    }, 1400);

    return () => window.clearInterval(temporizador);
  }, [cargando]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cargando) return;
    setError("");
    setCargando(true);
    try {
      await login(username.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  if (user) return null;

  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={handleSubmit}>
        <h2 className="login-title">Iniciar sesión</h2>
        <p className="login-sub">Ingresá tus credenciales para continuar</p>

        <div className="login-field">
          <label htmlFor="login-username">Usuario</label>
          <input
            id="login-username"
            type="text"
            placeholder="Tu usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="login-field">
          <label htmlFor="login-password">Contraseña</label>

          <div className="password-wrapper">
            <input
              id="login-password"
              type={mostrarPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <label className="container">
              <input
                type="checkbox"
                checked={mostrarPassword}
                onChange={() => setMostrarPassword((prev) => !prev)}
              />

              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="eye"
                width="1em"
                height="1em"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="eye-slash"
                width="1em"
                height="1em"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3l18 18"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.477 10.488a3 3 0 004.242 4.243"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.88 5.09A9.953 9.953 0 0112 4.5c4.638 0 8.573 3.007 9.963 7.178a1.05 1.05 0 010 .644 10.05 10.05 0 01-4.043 5.119"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.228 6.228A10.05 10.05 0 002.037 11.68a1.05 1.05 0 000 .644 10.05 10.05 0 005.119 5.119"
                />
              </svg>
            </label>
          </div>
        </div>

        {error && <p className="login-error" role="alert">{error}</p>}

        <button className="login-btn" type="submit" disabled={cargando}>
          {cargando ? "Entrando..." : "Entrar"}
        </button>
        {cargando && (
          <div className="login-loading" role="status" aria-live="polite">
            <span className="login-loading-spinner" aria-hidden="true" />
            <span key={pasoCarga} className="login-loading-message">
              {mensajesDeIngreso[pasoCarga]}
            </span>
          </div>
        )}
      </form>
    </div>
  );
};

export default Login;
