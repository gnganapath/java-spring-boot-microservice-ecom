const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const PRODUCTS_PATH = import.meta.env.VITE_PRODUCTS_PATH || '/products';
const ORDERS_PATH = import.meta.env.VITE_ORDERS_PATH || '/orders';

async function request(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('application/json') ? response.json() : null;
}

function getList(payload, candidates) {
  if (Array.isArray(payload)) return payload;
  for (const key of candidates) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  return [];
}

export async function getProducts() {
  const payload = await request(PRODUCTS_PATH);
  return getList(payload, ['products', 'content', 'data', 'items']);
}

export async function createOrder(order) {
  return request(ORDERS_PATH, {
    method: 'POST',
    body: JSON.stringify(order),
  });
}
