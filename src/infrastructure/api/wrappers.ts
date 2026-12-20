import { BASE_URL } from '@/infrastructure/config/env';

/** Добавляет baseUrl */
export function apiUrl(endpoint: string) {
  return new URL(endpoint, `http://${BASE_URL}`).toString();
}

/** Добавляет baseUrl */
export function fetchApi(endpoint: string, init?: RequestInit) {
  return fetch(apiUrl(endpoint), init);
}
