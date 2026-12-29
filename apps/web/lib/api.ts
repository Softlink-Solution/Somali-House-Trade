/** Browser-side API client — session cookie is host-only on the API domain. */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
export const API_BASE = `${API_URL}/api`;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      typeof body?.message === 'string'
        ? body.message
        : Array.isArray(body?.message)
          ? body.message.join(', ')
          : res.statusText;
    throw new ApiError(res.status, msg);
  }
  return body as T;
}
