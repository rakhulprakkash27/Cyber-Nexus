export const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function request(path, options) {
  const response = await fetch(`${API}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : null;
  if (!response.ok) throw new Error(data?.detail || `Request failed (${response.status})`);
  return data;
}

export const api = {
  health: () => request("/api/health"),
  dashboard: () => request("/api/dashboard"),
  network: () => request("/api/network"),
  clusters: () => request("/api/network/clusters"),
  shortestPath: (source, target) =>
    request(`/api/network/path?source=${encodeURIComponent(source)}&target=${encodeURIComponent(target)}`),
  documents: () => request("/api/documents"),
  getDocument: (id) => request(`/api/documents/${encodeURIComponent(id)}`),
  uploadDocument: (file) => {
    const body = new FormData();
    body.append("file", file);
    return request("/api/documents", { method: "POST", body });
  },
  updateDocument: (id, payload) =>
    request(`/api/documents/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  deleteDocument: (id) =>
    request(`/api/documents/${encodeURIComponent(id)}`, { method: "DELETE" }),
  pdfReportUrl: `${API}/api/reports/summary.pdf`,
  csvReportUrl: `${API}/api/reports/summary.csv`,
};
