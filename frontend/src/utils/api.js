import axios from "axios";
import { getToken } from "./token";

const BASE = import.meta.env.VITE_API_URL || "";
export const API_BASE = `${BASE}/api`;

const API = axios.create({ baseURL: API_BASE });

API.interceptors.request.use((cfg) => {
  const token = getToken();
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || "";
    const isAuthForm = url.startsWith("/auth/login") || url.startsWith("/auth/register");
    if (err.response?.status === 401 && !isAuthForm && getToken()) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(err);
  }
);

export const imageUrl = (id) => (id ? `${API_BASE}/images/${id}` : null);
export const errMsg = (err, fallback = "Something went wrong") => err?.response?.data?.message || fallback;
export const isCanceled = (err) => axios.isCancel(err) || err?.code === "ERR_CANCELED";

export default API;
