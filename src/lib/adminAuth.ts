const ADMIN_AUTH_KEY = 'greenwaste-admin-auth';

export function hasAdminSession(): boolean {
  if (typeof window === 'undefined') return false;
  return window.sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

export function startAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
}

export function endAdminSession(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(ADMIN_AUTH_KEY);
}
