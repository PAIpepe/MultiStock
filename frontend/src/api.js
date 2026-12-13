export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "multistock_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Eroare server: ${res.status}`);
  }

  return res.status === 204 ? null : res.json();
}

// Autentificare
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// Stocuri și categorii
export function fetchStocuri() {
  return request("/stocuri");
}

export function fetchStoc(id) {
  return request(`/stocuri/${id}`);
}

export function fetchCategorii() {
  return request("/categorii");
}

export function createStoc(stoc) {
  return request("/stocuri", { method: "POST", body: JSON.stringify(stoc) });
}

export function updateStoc(id, changes) {
  return request(`/stocuri/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
}

export function transferStoc(id, payload) {
  return request(`/stocuri/${id}/transfer`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteStoc(id) {
  return request(`/stocuri/${id}`, { method: "DELETE" });
}