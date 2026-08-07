// ── Standard API wrapper every backend endpoint returns ──────────────────────
export interface ApiResponse<T = unknown> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
  errors?: string[];
}

export interface PaginationMeta {
  next?: { page: number; limit: number };
  prev?: { page: number; limit: number };
}

export interface PaginatedResponse<T> {
  jobs: T[];
  pagination: PaginationMeta;
  total: number;
}
