// Client HTTP bertipe untuk semua endpoint backend Rails.
const API = "/api/v1";

export function saveToken(token: string) { localStorage.setItem("cm_token", token); }
export function clearToken() { localStorage.removeItem("cm_token"); }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const token = localStorage.getItem("cm_token");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Permintaan ke server gagal.");
  return data as T;
}

export async function apiForm<T>(path: string, body: FormData, method = "POST"): Promise<T> {
  const token = localStorage.getItem("cm_token");
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { method, body, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Permintaan ke server gagal.");
  return data as T;
}

export const send = <T,>(path: string, body: unknown) => api<T>(path, { method: "POST", body: JSON.stringify(body) });

export async function downloadFile(path: string, filename: string) {
  const token = localStorage.getItem("cm_token");
  const response = await fetch(`${API}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!response.ok) throw new Error("File dokumen tidak dapat diunduh.");
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
