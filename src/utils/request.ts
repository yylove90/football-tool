import axios from 'axios'

const isDev = import.meta.env.DEV

const request = axios.create({
  baseURL: isDev ? '/api' : (import.meta.env.VITE_API_BASE_URL || 'https://api.football-data.org/v4'),
  timeout: 10000,
  headers: isDev ? {} : {
    'X-Auth-Token': import.meta.env.VITE_FOOTBALL_API_KEY
  }
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

export default request
