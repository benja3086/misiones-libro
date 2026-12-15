import { beforeEach, describe, expect, it, vi } from "vitest";
import { API, apiFetch, TOKEN_KEY } from "../api";

const response = (status) => ({ ok: status >= 200 && status < 300, status });

describe("apiFetch", () => {
  beforeEach(() => {
    fetch.mockResolvedValue(response(200));
  });

  it("1. Agrega el token Bearer y no lo agrega si no hay token", async () => {
    localStorage.setItem(TOKEN_KEY, "abc123");
    await apiFetch("/productos");
    expect(new Headers(fetch.mock.calls[0][1].headers).get("Authorization")).toBe("Bearer abc123");

    localStorage.removeItem(TOKEN_KEY);
    await apiFetch("/productos");
    expect(new Headers(fetch.mock.calls[1][1].headers).has("Authorization")).toBe(false);
  });

  it("2. Conserva los otros headers de la solicitud", async () => {
    localStorage.setItem(TOKEN_KEY, "xyz");
    await apiFetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    const headers = new Headers(fetch.mock.calls[0][1].headers);
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("Authorization")).toBe("Bearer xyz");
  });

  it("3. Une rutas relativas a API y respeta URLs absolutas", async () => {
    await apiFetch("/productos");
    await apiFetch("https://api.example.test/productos");
    expect(fetch.mock.calls[0][0]).toBe(`${API}/productos`);
    expect(fetch.mock.calls[1][0]).toBe("https://api.example.test/productos");
  });

  it("4. Solo un 401 con token borra sesión y dispara auth:expired", async () => {
    const expired = vi.fn();
    window.addEventListener("auth:expired", expired);
    localStorage.setItem(TOKEN_KEY, "expired");
    fetch.mockResolvedValueOnce(response(401));
    await apiFetch("/me");
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(expired).toHaveBeenCalledTimes(1);

    const unauthorized = vi.fn();
    window.addEventListener("auth:unauthorized", unauthorized, { once: true });
    fetch.mockResolvedValueOnce(response(401));
    await apiFetch("/me");
    expect(expired).toHaveBeenCalledTimes(1);
    expect(unauthorized).toHaveBeenCalledTimes(1);

    localStorage.setItem(TOKEN_KEY, "keep");
    fetch.mockResolvedValueOnce(response(403));
    await apiFetch("/productos");
    fetch.mockResolvedValueOnce(response(500));
    await apiFetch("/productos");
    expect(localStorage.getItem(TOKEN_KEY)).toBe("keep");
    expect(expired).toHaveBeenCalledTimes(1);
    window.removeEventListener("auth:expired", expired);
  });
});
