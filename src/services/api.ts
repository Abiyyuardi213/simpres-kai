export const API_BASE_URL = "https://hris-kai.devarc.site/api";
export const MOBILE_APP_KEY = "kai-mobile-2026-7d9f2b4a9c1e";

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

type ApiRequestOptions = RequestInit & {
  headers?: Record<string, string>;
};

export async function apiRequest(path: string, options: ApiRequestOptions = {}) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Mobile-App-Key": MOBILE_APP_KEY,
    ...options.headers,
  };

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
}
