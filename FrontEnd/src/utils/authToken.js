const TOKEN_KEY = 'tiffinsync_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function storeAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}
