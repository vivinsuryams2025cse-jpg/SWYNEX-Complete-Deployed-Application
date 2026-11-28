import axios from 'axios'

export const SESSION_KEY = 'skillbridge.session'

const api = axios.create({
  baseURL: import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'),
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (session?.accessToken) {
      config.headers.Authorization = `${session.tokenType || 'Bearer'} ${session.accessToken}`
    }
  } catch {
    localStorage.removeItem(SESSION_KEY)
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(SESSION_KEY)
      window.dispatchEvent(new Event('skillbridge:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error) {
  const apiLocation = import.meta.env.DEV ? 'http://localhost:8080' : 'the configured API URL'
  const responseData = error.response?.data
  const fieldErrors = responseData?.data ?? responseData?.errors
  if (fieldErrors && typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
    const messages = Object.values(fieldErrors).flat().filter((message) => typeof message === 'string')
    if (messages.length) return messages.join(' ')
  }
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.'
  const proxyUnavailable = import.meta.env.DEV
    && error.response?.status === 500
    && /http proxy error|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND/i.test(String(responseData))
  if (proxyUnavailable || [502, 503, 504].includes(error.response?.status)) {
    return `The SkillBridge API at ${apiLocation} is unavailable. Start the Spring Boot backend and confirm VITE_API_BASE_URL points to it.`
  }
  if (!error.response) {
    return `Cannot connect to the SkillBridge API at ${apiLocation}. Start the Spring Boot backend and verify VITE_API_BASE_URL.`
  }
  if (typeof responseData === 'string' && responseData.trim()) return responseData
  if (responseData?.message) return responseData.message
  if (responseData?.error) return responseData.error
  if (responseData?.detail) return responseData.detail
  if (error.response.status >= 500) {
    return `The SkillBridge server could not complete the request (HTTP ${error.response.status}). Please try again later.`
  }
  return 'Something went wrong. Please try again.'
}

export default api
