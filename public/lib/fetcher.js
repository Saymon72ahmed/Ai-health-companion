// Robust fetch wrapper for the browser.
// Defaults to same-origin (the host/port serving the page).
// To point at another backend (e.g., localhost:5000), set:
//   <script>window.API_BASE = "http://localhost:5000";</script>

function computeBase() {
  const hint = (typeof window !== "undefined" && window.API_BASE) ? String(window.API_BASE).trim() : "";
  const base = hint || (typeof window !== "undefined" ? window.location.origin : "");
  return base.replace(/\/+$/, ""); // strip trailing slash
}

function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;           // absolute URL passed in
  const base = computeBase();                             // e.g. http://localhost:4000
  if (!base) return path;                                 // fallback (SSR or unusual env)
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}

export async function api(path, { method = "GET", body, headers = {}, timeoutMs = 15000 } = {}) {
  const url = buildUrl(path);
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  const h = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  // Timeout guard to avoid hanging fetches
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: h,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch (err) {
    clearTimeout(t);
    // Normalize common network errors into a clear message
    const msg = err?.name === "AbortError"
      ? "Request timed out"
      : (err?.message || "Network error");
    throw new Error(`${msg}: ${url}`);
  }
  clearTimeout(t);

  // Try to extract server message if available
  if (!res.ok) {
    let serverMsg = "";
    try {
      const j = await res.json();
      serverMsg = j?.error || j?.message || "";
    } catch {}
    const msg = serverMsg || `HTTP ${res.status} ${res.statusText}`;
    throw new Error(`${msg} (${url})`);
  }

  // Some endpoints may return 204
  if (res.status === 204) return null;

  // Parse JSON (gracefully handle empty)
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Optional: quick helper when you need to change base at runtime.
export function setApiBase(newBase) {
  if (typeof window !== "undefined") window.API_BASE = newBase;
}
