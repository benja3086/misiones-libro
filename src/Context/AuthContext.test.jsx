import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";
import { API } from "../api";

const ok = (data = {}) => ({
  ok: true,
  status: 200,
  json: async () => data,
});

const failure = (status, data = {}) => ({
  ok: false,
  status,
  json: async () => data,
});

const Probe = () => {
  const { user, loading, login, logout } = useAuth();
  return (
    <div>
      <p>Loading: {String(loading)}</p>
      <p>User: {user?.username || "none"}</p>
      <button onClick={() => login("ana", "secret").catch((error) => window.dispatchEvent(new CustomEvent("login-error", { detail: error.message })))}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const mountProbe = () => render(<AuthProvider><Probe /></AuthProvider>);

describe("AuthContext", () => {
  it("5. Sin token termina loading, deja user null y no consulta el servidor", async () => {
    mountProbe();
    expect(await screen.findByText("Loading: false")).toBeInTheDocument();
    expect(screen.getByText("User: none")).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("6. Con token carga el usuario de /me", async () => {
    localStorage.setItem("token", "valid-token");
    fetch.mockResolvedValue(ok({ user: { username: "ana" } }));
    mountProbe();
    expect(await screen.findByText("User: ana")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      `${API}/me`,
      expect.objectContaining({ headers: expect.any(Headers) }),
    );
  });

  it("7. /me 401 deja user null y apiFetch borra el token", async () => {
    localStorage.setItem("token", "expired");
    fetch.mockResolvedValue(failure(401, { error: "No autorizado" }));
    mountProbe();
    expect(await screen.findByText("Loading: false")).toBeInTheDocument();
    expect(screen.getByText("User: none")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("8. Un error de red deja user null, conserva token y termina loading", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("token", "still-valid");
    fetch.mockRejectedValue(new Error("offline"));
    mountProbe();
    expect(await screen.findByText("Loading: false")).toBeInTheDocument();
    expect(screen.getByText("User: none")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("still-valid");
    expect(consoleError).toHaveBeenCalled();
  });

  it("9. Login exitoso guarda el token y actualiza el usuario", async () => {
    fetch.mockResolvedValue(ok({ user: { username: "ana" }, token: "new-token" }));
    mountProbe();
    await screen.findByText("Loading: false");
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(await screen.findByText("User: ana")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("new-token");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ username: "ana", password: "secret" });
  });

  it("9a. Login 401 usa el mensaje del backend y no guarda token", async () => {
    fetch.mockResolvedValue(failure(401, { error: "Credenciales incorrectas" }));
    const onError = vi.fn();
    window.addEventListener("login-error", (event) => onError(event.detail), { once: true });
    mountProbe();
    await screen.findByText("Loading: false");
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => expect(onError).toHaveBeenCalledWith("Credenciales incorrectas"));
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("9b. Error de red de login muestra el mensaje de conexión", async () => {
    fetch.mockRejectedValue(new Error("offline"));
    const onError = vi.fn();
    window.addEventListener("login-error", (event) => onError(event.detail), { once: true });
    mountProbe();
    await screen.findByText("Loading: false");
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => expect(onError).toHaveBeenCalledWith("No se pudo conectar con el servidor. Probá de nuevo."));
  });

  it("9c. Respuesta de login no JSON usa el error genérico", async () => {
    fetch.mockResolvedValue({ ok: false, status: 500, json: async () => { throw new Error("invalid json"); } });
    const onError = vi.fn();
    window.addEventListener("login-error", (event) => onError(event.detail), { once: true });
    mountProbe();
    await screen.findByText("Loading: false");
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => expect(onError).toHaveBeenCalledWith("Error al iniciar sesión"));
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("10. Logout borra token y usuario aunque falle la solicitud", async () => {
    localStorage.setItem("token", "valid");
    fetch.mockResolvedValueOnce(ok({ user: { username: "ana" } }));
    fetch.mockRejectedValueOnce(new Error("offline"));
    mountProbe();
    await screen.findByText("User: ana");
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    await waitFor(() => expect(screen.getByText("User: none")).toBeInTheDocument());
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("11. auth:expired limpia user y al desmontar quita el listener", async () => {
    localStorage.setItem("token", "valid");
    fetch.mockResolvedValue(ok({ user: { username: "ana" } }));
    const removeListener = vi.spyOn(window, "removeEventListener");
    const view = mountProbe();
    await screen.findByText("User: ana");
    act(() => window.dispatchEvent(new Event("auth:expired")));
    expect(screen.getByText("User: none")).toBeInTheDocument();
    act(() => window.dispatchEvent(new Event("auth:unauthorized")));
    view.unmount();
    expect(removeListener).toHaveBeenCalledWith("auth:expired", expect.any(Function));
    expect(removeListener).toHaveBeenCalledWith("auth:unauthorized", expect.any(Function));
  });

  it("12. useAuth fuera de AuthProvider lanza un error claro", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Outside = () => {
      useAuth();
      return null;
    };
    expect(() => render(<Outside />)).toThrow("useAuth debe usarse dentro de un AuthProvider.");
  });
});
