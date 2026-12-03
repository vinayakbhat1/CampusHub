const KEY = "token";

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);

export function setToken(token, remember) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export function clearToken() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}
