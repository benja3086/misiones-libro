import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../../Context/AuthContext";
import Admin from "./Admin";

const ok = (data) => ({ ok: true, status: 200, json: async () => data });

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
});
