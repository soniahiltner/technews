let authenticated = true;

export function isAuthenticatedSessionActive() {
  return authenticated;
}

export function setAuthenticatedSessionActive(active: boolean) {
  authenticated = active;
}
