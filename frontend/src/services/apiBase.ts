import axios, { AxiosRequestConfig, AxiosInstance } from "axios";
import { api_url } from "../../config";

const instance: AxiosInstance = axios.create({
  baseURL: api_url,
  withCredentials: true,
});

type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

export async function apiCall<T = unknown>(
  method: HttpMethod,
  url: string,
  data: unknown = null,
  config: AxiosRequestConfig = {}
): Promise<T> {
  const requestConfig: AxiosRequestConfig = { method, url, ...config };

  // Attach Authorization header if access token is stored
  const token = localStorage.getItem("accessToken");
  if (token) {
    requestConfig.headers = { ...(requestConfig.headers || {}), Authorization: `Bearer ${token}` };
  }

  if (data !== null) {
    if (method === "get") {
      requestConfig.params = data;
    } else {
      requestConfig.data = data;
    }
  }

  try {
    const response = await instance(requestConfig);
    return response.data as T;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      // Don't log 401s — they are expected on public pages (no token)
      if (status === 401) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      } else {
        console.error("API Error:", error.response?.data ?? error.message);
      }
      throw (
        error.response?.data ?? {
          statusCode: 500,
          message: "Something went wrong",
        }
      );
    }
    throw error;
  }
}

export default instance;
