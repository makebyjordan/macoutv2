const API_BASE = '/api';

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'same-origin',
    ...options,
  });

  const contentType = response.headers.get('content-type');
  const payload = contentType && contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const error = typeof payload === 'string' ? { error: payload } : payload;
    throw new Error(error?.error ?? 'Error al comunicarse con el servidor');
  }

  return payload;
}

export async function fetchProducts() {
  return apiFetch('/products');
}

export async function createProduct(product) {
  return apiFetch('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });
}

export async function updateProduct(id, product) {
  return apiFetch(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  });
}

export async function deleteProduct(id) {
  return apiFetch(`/products/${id}`, { method: 'DELETE' });
}

export async function fetchTestimonials() {
  return apiFetch('/testimonials');
}

export async function createTestimonial(data) {
  return apiFetch('/testimonials', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteTestimonial(id) {
  return apiFetch(`/testimonials/${id}`, { method: 'DELETE' });
}

export async function fetchTransactions() {
  return apiFetch('/transactions');
}

export async function createTransaction(data) {
  return apiFetch('/transactions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateTransaction(id, data) {
  return apiFetch(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteTransaction(id) {
  return apiFetch(`/transactions/${id}`, { method: 'DELETE' });
}
