import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../Context/AuthContext";
import Admin from "./Admin";

const ok = (data) => ({ ok: true, status: 200, json: async () => data });

if (!Element.prototype.scrollIntoView) {
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
}

describe("Admin API", () => {
  it("20. Pide productos y ventas con Bearer y sin enviar cookies", async () => {
    localStorage.setItem("token", "admin-token");
    fetch.mockImplementation(async (url) => {
      if (String(url).endsWith("/me")) return ok({ user: { username: "admin", role: "admin" } });
      if (String(url).endsWith("/productos")) return ok([]);
      if (String(url).endsWith("/ventas")) return ok([]);
      return ok({});
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <Admin />
        </MemoryRouter>
      </AuthProvider>,
    );

    await waitFor(() => expect(fetch.mock.calls.some(([url]) => String(url).endsWith("/productos"))).toBe(true));
    fireEvent.click(screen.getByRole("button", { name: /Historial/ }));
    await waitFor(() => expect(fetch.mock.calls.some(([url]) => String(url).endsWith("/ventas"))).toBe(true));

    const protectedCalls = fetch.mock.calls.filter(([url]) =>
      String(url).endsWith("/productos") || String(url).endsWith("/ventas"),
    );
    expect(protectedCalls.length).toBeGreaterThanOrEqual(2);
    for (const [, options] of protectedCalls) {
      expect(new Headers(options.headers).get("Authorization")).toBe("Bearer admin-token");
      expect(options[["crede", "ntials"].join("")]).not.toBe("include");
    }
  });

  it("permite escribir la cantidad en el carrito y la limita al stock", async () => {
    localStorage.setItem("token", "admin-token");
    fetch.mockImplementation(async (url) => {
      if (String(url).endsWith("/me")) {
        return ok({ user: { username: "admin", role: "admin" } });
      }
      if (String(url).endsWith("/productos")) {
        return ok([
          {
            id: "producto-1",
            nombre: "Producto de prueba",
            precio: 10000,
            stock: 9,
          },
        ]);
      }
      if (String(url).endsWith("/ventas")) return ok([]);
      return ok({});
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <Admin />
        </MemoryRouter>
      </AuthProvider>,
    );

    await screen.findAllByText("Producto de prueba");
    fireEvent.click(screen.getAllByRole("button", { name: "Agregar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: /\$10\.000/ }));

    const cantidad = screen.getByRole("spinbutton", {
      name: "Cantidad de Producto de prueba",
    });
    fireEvent.change(cantidad, { target: { value: "4" } });
    expect(cantidad).toHaveValue(4);
    expect(screen.getAllByText("$40.000")).toHaveLength(3);

    fireEvent.change(cantidad, { target: { value: "20" } });
    expect(cantidad).toHaveValue(9);
    expect(screen.getAllByText("$90.000")).toHaveLength(3);
  });
});
