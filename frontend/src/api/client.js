// Central HTTP client for the backend API.
//
// Token handling:
//  - The short-lived access token is kept ONLY in memory (this module variable),
//    never in localStorage, so injected scripts cannot read it from storage.
//  - It is attached to every request as "Authorization: Bearer <token>".
//  - The long-lived refresh token lives in an HttpOnly cookie set by the server.
//    When a request returns 401, the client silently asks /api/auth/refresh for a
//    new access token and retries the request once.

let accessToken = null;
let refreshPromise = null;
let onAuthLost = () => {};

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function setAccessToken(token) {
  accessToken = token;
}

// Called when the session can't be renewed (e.g. refresh token expired).
export function setAuthLostHandler(handler) {
  onAuthLost = handler;
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your internet connection and try again.', 0);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null; // non-JSON response (e.g. a proxy error page)
  }
  return { res, data };
}

function toError(res, data) {
  let message = data?.message || `Request failed (${res.status})`;
  if (data?.details?.length) message = data.details.join('. ');
  if (!data?.message && res.status >= 500) message = 'The server is unavailable right now. Please try again shortly.';
  return new ApiError(message, res.status, data?.details);
}

// Exchanges the HttpOnly refresh cookie for a new access token.
// Concurrent callers share one request. Resolves to the user, or null.
export function refreshSession() {
  refreshPromise ??= send('/auth/refresh', { method: 'POST', auth: false })
    .then(({ res, data }) => {
      if (!res.ok) {
        accessToken = null;
        return null;
      }
      accessToken = data.accessToken;
      return data.user;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

// Makes an API request and returns the parsed JSON body, or throws ApiError.
export async function api(path, options = {}) {
  let { res, data } = await send(path, options);

  if (res.status === 401 && options.auth !== false) {
    const user = await refreshSession();
    if (!user) {
      onAuthLost();
      throw new ApiError('Your session has expired. Please log in again.', 401);
    }
    ({ res, data } = await send(path, options)); // retry once with the new token
  }

  if (!res.ok) throw toError(res, data);
  return data;
}
