import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../../Context/AuthContext";
import Login from "./Login";

const response = (status, data) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
});

const renderLogin = (initialEntry = "/login") => render(
  <AuthProvider>
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<div>admin-page</div>} />
      </Routes>
    </MemoryRouter>
  </AuthProvider>,
);

describe("Login", () => {
  it("13. Enter en contraseña envía el formulario", async () => {
    const user = userEvent.setup();
    fetch.mockResolvedValue(response(200, { token: "t", user: { username: "ana" } }));
    renderLogin();
    await user.type(screen.getByLabelText("Usuario"), "  ana  ");
    const password = screen.getByLabelText("Contraseña");
    await user.type(password, "clave{Enter}");
    expect(await screen.findByText("admin-page")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetch.mock.calls[0][1].body).username).toBe("ana");
  });

  it("14. Deshabilita mientras espera e ignora un segundo submit", async () => {
    const user = userEvent.setup();
    let resolveFetch;
    fetch.mockImplementation(() => new Promise((resolve) => { resolveFetch = resolve; }));
    renderLogin();
    await user.type(screen.getByLabelText("Usuario"), "ana");
    await user.type(screen.getByLabelText("Contraseña"), "clave");
    const button = screen.getByRole("button", { name: "Entrar" });
    await user.click(button);
    expect(screen.getByRole("button", { name: "Entrando..." })).toBeDisabled();
    fireEvent.submit(document.querySelector(".login-card"));
    fireEvent.submit(document.querySelector(".login-card"));
    expect(fetch).toHaveBeenCalledTimes(1);
    resolveFetch(response(200, { token: "t", user: { username: "ana" } }));
    expect(await screen.findByText("admin-page")).toBeInTheDocument();
  });

  it("15. Muestra el error del backend y conserva usuario al reintentar", async () => {
    const user = userEvent.setup();
    fetch.mockResolvedValue(response(401, { error: "Contraseña incorrecta" }));
    renderLogin();
    const username = screen.getByLabelText("Usuario");
    await user.type(username, "ana");
    await user.type(screen.getByLabelText("Contraseña"), "mala");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Contraseña incorrecta");
    expect(username).toHaveValue("ana");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("16. Login correcto navega a /admin", async () => {
    const user = userEvent.setup();
    fetch.mockResolvedValue(response(200, { token: "t", user: { username: "ana" } }));
    renderLogin();
    await user.type(screen.getByLabelText("Usuario"), "ana");
    await user.type(screen.getByLabelText("Contraseña"), "clave");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("admin-page")).toBeInTheDocument();
  });

  it("17. Usuario ya conectado va a /admin sin mostrar el formulario", async () => {
    localStorage.setItem("token", "valid");
    fetch.mockResolvedValue(response(200, { user: { username: "ana" } }));
    renderLogin();
    expect(await screen.findByText("admin-page")).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("18. El checkbox alterna la visibilidad de la contraseña", async () => {
    const user = userEvent.setup();
    renderLogin();
    const password = screen.getByLabelText("Contraseña");
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("checkbox"));
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("checkbox"));
    expect(password).toHaveAttribute("type", "password");
  });
});
