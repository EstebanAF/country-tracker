const DEFAULT_BASE_URL = 'https://api-react-test-xi.vercel.app'

function getBaseUrl() {
  return DEFAULT_BASE_URL
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`API ${method} ${path} failed: ${res.status} ${text}`)
  }
  // Some endpoints may return 204
  if (res.status === 204) return null
  return await res.json()
}

export const api = {
  register: (payload) => apiRequest('/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/login', { method: 'POST', body: payload }),
  addCountry: ({ token, user_id, date, country, latitude, longitude }) =>
    apiRequest('/countries', {
      method: 'POST',
      token,
      body: { user_id, date, country, latitude, longitude }
    }),
  getCountries: ({ token, user_id }) => apiRequest(`/countries/${user_id}`, { token })
}

