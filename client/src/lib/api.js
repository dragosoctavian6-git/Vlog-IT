const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const FILES_URL = API_URL.replace(/\/api\/?$/, '');

export function fileUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${FILES_URL}${path}`;
}

export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });

  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Cererea nu a putut fi procesata.');
  return data;
}