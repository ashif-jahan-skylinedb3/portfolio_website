export const api = async (url, { method = "GET", body, signal } = {}) => {
  const isFile = body instanceof Blob;
  const res = await fetch(url, {
    method,
    signal,
    headers: body ? { "Content-Type": isFile ? body.type : "application/json" } : undefined,
    body: isFile || !body ? body : JSON.stringify(body),
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message ?? "Something went wrong");
    error.status = res.status;
    throw error;
  }
  return data;
};
