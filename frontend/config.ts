// API base URL — set VITE_API_URL in your .env to override in production
// Default fallback matches the backend PORT=8500 in backend/.env
export const api_url: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:8500/api/v1";
