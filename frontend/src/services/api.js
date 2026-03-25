import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('agniscan_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Normalize error messages
client.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

export const authApi = {
  register: (email, password, full_name) =>
    client.post('/auth/register', { email, password, full_name }),

  login: (email, password) =>
    client.post('/auth/login', { email, password }),

  me: () => client.get('/auth/me'),
}

export const scansApi = {
  submit: (target, scan_type) =>
    client.post('/scans', { target, scan_type }),

  list: (skip = 0, limit = 50) =>
    client.get('/scans', { params: { skip, limit } }),

  get: (id) => client.get(`/scans/${id}`),
}

export default client
