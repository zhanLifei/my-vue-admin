import axios from 'axios'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
)

export function errorMessage(error, fallback = '请求失败') {
  return error?.response?.data?.message || error?.message || fallback
}

export default request
