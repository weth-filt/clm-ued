export function isLocalDevHost(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export function getSchoolPortalUrl(): string {
  return isLocalDevHost() ? 'http://localhost:8080' : '/school-portal';
}
