function buildQueryString(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return "";
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    query.set(key, String(value));
  }

  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Request failed (${response.status}): ${text}`);
  }

  return response.json();
}

export async function fetchCollection<T>(collection: string, params?: Record<string, string | number | boolean | undefined>) {
  return fetchJson<T>(`/api/data/${encodeURIComponent(collection)}${buildQueryString(params)}`);
}

export async function fetchDocument<T>(collection: string, id: string) {
  return fetchJson<T>(`/api/data/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`);
}

export async function createDocument<T>(collection: string, body: unknown) {
  return fetchJson<T>(`/api/data/${encodeURIComponent(collection)}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateDocument<T>(collection: string, id: string, body: unknown) {
  return fetchJson<T>(`/api/data/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function deleteDocument(collection: string, id: string) {
  return fetchJson<void>(`/api/data/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
