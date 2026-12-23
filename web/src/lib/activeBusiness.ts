/**
 * The admin pages all need a "which business are we managing right now" answer.
 * AppShell sets it from `GET /api/me/businesses`; it is cleared on sign-out.
 */

const KEY = 'loyainiti.activeBusinessId';

export function getActiveBusinessId(): string | null {
  return localStorage.getItem(KEY);
}

export function setActiveBusinessId(id: string): void {
  localStorage.setItem(KEY, id);
}

export function clearActiveBusinessId(): void {
  localStorage.removeItem(KEY);
}
