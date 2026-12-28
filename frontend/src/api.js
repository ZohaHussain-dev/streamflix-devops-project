// Small helper around fetch. All requests go to /api (proxied to the backend).
export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

// Placeholder poster: a colour gradient generated from the movie id (no image files needed).
export function posterStyle(id) {
  const h = (id * 53) % 360;
  return { background: `linear-gradient(155deg, hsl(${h},70%,42%), hsl(${(h + 60) % 360},65%,14%))` };
}
