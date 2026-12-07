import { getToken } from "./session";

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export async function apiFetch(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
) {
  const { auth = false, headers, ...rest } = options;
  const token = auth ? await getToken() : null;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }

  return data;
}