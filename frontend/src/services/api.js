import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para adicionar token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('supabase_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export const couponsAPI = {
  getAll: (params) => api.get('/coupons/', { params }),
  getById: (id) => api.get(`/coupons/${id}/`),
  save: (id) => api.post(`/coupons/${id}/save/`),
  use: (id) => api.post(`/coupons/${id}/use/`),
  getSaved: () => api.get('/coupons/saved/'),
  getUsed: () => api.get('/coupons/used/'),
  getStats: () => api.get('/coupons/stats/'),
}

export const storesAPI = {
  getAll: () => api.get('/stores/'),
  getById: (id) => api.get(`/stores/${id}/`),
}

export const categoriesAPI = {
  getAll: () => api.get('/categories/'),
  getById: (id) => api.get(`/categories/${id}/`),
}

export const usersAPI = {
  getProfileStats: () => api.get('/users/profile/stats/'),
  healthCheck: () => api.get('/users/health/'),
}

export default api
