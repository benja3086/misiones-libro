import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch, TOKEN_KEY } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let activo = true;

    const verificarSesion = async () => {
      if (!localStorage.getItem(TOKEN_KEY)) {
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch("/me");
        const data = await res.json().catch(() => ({}));
        if (activo) setUser(res.ok ? data.user : null);
      } catch (error) {
        console.error("Error verificando sesión:", error);
        if (activo) setUser(null);
      } finally {
        if (activo) setLoading(false);
      }
    };

    verificarSesion();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    const manejarSesionVencida = () => setUser(null);
    window.addEventListener("auth:expired", manejarSesionVencida);
    window.addEventListener("auth:unauthorized", manejarSesionVencida);
    return () => {
      window.removeEventListener("auth:expired", manejarSesionVencida);
      window.removeEventListener("auth:unauthorized", manejarSesionVencida);
    };
  }, []);

  const login = useCallback(async (username, password) => {
    let res;
    try {
      res = await apiFetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
    } catch {
      const esVistaPrevia =
        window.location.hostname.endsWith(".vercel.app") &&
        window.location.hostname !== "tiendamisiones.vercel.app";
      throw new Error(
        esVistaPrevia
          ? `No se pudo conectar con Railway. Falta autorizar este dominio de prueba en CORS: ${window.location.origin}`
          : "No se pudo conectar con el servidor. Probá de nuevo.",
      );
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Error al iniciar sesión");
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/logout", { method: "POST" });
    } catch {
      // Se elimina la sesión local aunque el servidor no responda.
    }

    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// useAuth is exported alongside its provider by design.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider.");
  }
  return context;
};
