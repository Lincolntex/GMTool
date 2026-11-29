import { api } from './api';

/** Adds the participant token required by player room routes. */
export function participantApi<T>(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('x-participant-token', token);
  return api<T>(path, { ...init, headers });
}
