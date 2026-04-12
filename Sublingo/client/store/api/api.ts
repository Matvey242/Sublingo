import axios, { AxiosHeaders } from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SERVER_URL } from '../config'

export const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 15000
})


api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken')

  if (!config.headers) {
    config.headers = new AxiosHeaders()
  }

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})


api.interceptors.response.use((response) => response, async (error) => {
    const originalRequest = error.config
    if (!originalRequest) return Promise.reject(error)

    if (error.response?.status == 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken')

        const res = await axios.post(`${SERVER_URL}/auth/refresh`, {}, { headers: { Authorization: `Bearer ${refreshToken}` } })
        const { accessToken, refreshToken: newRefreshToken } = res.data

        await AsyncStorage.setItem('accessToken', accessToken)
        await AsyncStorage.setItem('refreshToken', newRefreshToken)
        
        originalRequest.headers.set('Authorization', `Bearer ${accessToken}`)
        return api(originalRequest)
      } catch (e) {
        await AsyncStorage.removeItem('accessToken')
        await AsyncStorage.removeItem('refreshToken')
      }
    }
    return Promise.reject(error)
  }
)