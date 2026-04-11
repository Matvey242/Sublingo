import axios from 'axios'
import { SERVER_URL } from '../../config'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { api } from '../../api/api'

const AUTH_URL = `${SERVER_URL}/auth`

export interface User {
  _id: string
  username: string
  email: string
  accessToken: string
  refreshToken: string
}

export const loginUserAPI = async (payload: { username: string, password: string }): Promise<User> => {
  return api.post(`${AUTH_URL}/login`, payload).then(res => res.data)
}

export const registerUserAPI = async (payload: { username: string, email: string, password: string }): Promise<User> => {
  return api.post(`${AUTH_URL}/register`, payload).then(res => res.data)
}

export const checkAuthAPI = async (): Promise<User> => {
  return api.get(`${AUTH_URL}/check-auth`).then(res => res.data)
}

export const refreshTokenAPI = async (): Promise<{ accessToken: string, refreshToken: string }> => {
  const refreshToken = await AsyncStorage.getItem('refreshToken')
  return api.post(`${AUTH_URL}/refresh`, {}, { headers: { Authorization: `Bearer ${refreshToken}` } }).then((res: { data: any }) => res.data)
}