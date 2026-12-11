export const API =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://misiones-back-production.up.railway.app");

export const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const apiFetch = async (path, options = {}) => {
  const token = getToken();
  const url = /^https?:\/\//i.test(path) ? path : `${API}${path}`;
  const headers = new Headers(options.headers || {});

  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    if (token) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("auth:expired"));
    } else {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
  }

  return response;
};
