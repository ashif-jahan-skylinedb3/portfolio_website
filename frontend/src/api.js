export const api = async (url, { method = "GET", body, signal } = {}) => {
  const res = await fetch(url, {
    method,
    signal,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message ?? "Something went wrong");
    error.status = res.status;
    throw error;
  }
  return data;
};
