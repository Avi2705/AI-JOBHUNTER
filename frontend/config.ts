// Use relative path in dev so Vite proxy handles routing to backend (port 8500).
// In production override via VITE_API_URL env var.
export const api_url: string =
  import.meta.env.VITE_API_URL ?? "/api/v1";
