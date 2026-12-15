import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "./Context/AuthContext";
import App from "./App";

vi.mock("react-ga4", () => ({ default: { initialize: vi.fn(), send: vi.fn() } }));
vi.mock("./Componentes/LibroDetalle/LibroDetalle", () => ({ default: () => null }));
vi.mock("./Componentes/Marquesina/Marquesina", () => ({ default: () => null }));
vi.mock("./Componentes/Inicio/Inicio", () => ({ default: () => null }));
vi.mock("./Componentes/Contacto/Contacto", () => ({ default: () => null }));
vi.mock("./Componentes/Home/Home", () => ({ default: () => null }));
vi.mock("./Componentes/BotonIg/BotonIg", () => ({ default: () => null }));
vi.mock("./Componentes/Producto/Producto", () => ({ default: () => null }));
vi.mock("./Componentes/Misioneros/Misioneros", () => ({ default: () => null }));
vi.mock("./Componentes/Admin/Admin", async () => {
  const { apiFetch } = await import("./api");
  return {
    default: () => (
      <div>
        <div>admin-content</div>
        <button type="button" onClick={() => apiFetch("/ventas")}>
          Consultar ventas
        </button>
      </div>
    ),
  };
});

const ok = (data) => ({ ok: true, status: 200, json: async () => data });

const renderApp = () => render(
  <AuthProvider>
    <MemoryRouter initialEntries={["/admin"]}>
      <App />
    </MemoryRouter>
  </AuthProvider>,
);

describe("ProtectedRoute", () => {
  it("19a. Muestra Cargando mientras verifica una sesión y luego muestra Admin", async () => {
    localStorage.setItem("token", "valid");
    let resolveFetch;
    fetch.mockImplementation(() => new Promise((resolve) => { resolveFetch = resolve; }));
    renderApp();
    expect(screen.getByText("Cargando...")).toBeInTheDocument();
    resolveFetch(ok({ user: { username: "ana", role: "admin" } }));
    expect(await screen.findByText("admin-content")).toBeInTheDocument();
  });

  it("19b. Sin usuario redirige a /login", async () => {
    renderApp();
    expect(await screen.findByText("Iniciar sesión")).toBeInTheDocument();
    expect(screen.queryByText("admin-content")).not.toBeInTheDocument();
  });

  it("19c. auth:expired desde Admin redirige a /login", async () => {
    localStorage.setItem("token", "valid");
    fetch
      .mockResolvedValueOnce(ok({ user: { username: "ana", role: "admin" } }))
      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) });
    renderApp();
    expect(await screen.findByText("admin-content")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Consultar ventas" }));
    expect(await screen.findByText("Iniciar sesión")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("19d. Sesión sin token tras una acción protegida redirige a /login", async () => {
    localStorage.setItem("token", "valid");
    fetch
      .mockResolvedValueOnce(ok({ user: { username: "ana", role: "admin" } }))
      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) });
    renderApp();
    expect(await screen.findByText("admin-content")).toBeInTheDocument();
    localStorage.removeItem("token");
    fireEvent.click(screen.getByRole("button", { name: "Consultar ventas" }));
    expect(await screen.findByText("Iniciar sesión")).toBeInTheDocument();
  });
});
