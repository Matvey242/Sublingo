import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { loginUserAPI, registerUserAPI, checkAuthAPI } from './authAPI'
import type { User } from './authAPI'
import AsyncStorage from '@react-native-async-storage/async-storage'
import axios from 'axios'

interface AuthState {
  user: User | null
  status: string | null
}

const initialState: AuthState = {
  user: null,
  status: null
}

export const loginUser = createAsyncThunk<User, { username: string; password: string }>(
  'auth/loginUser',
  async (payload, thunkAPI) => {
    try {
      const user = await loginUserAPI(payload)
      await AsyncStorage.setItem('accessToken', user.accessToken)
      await AsyncStorage.setItem('refreshToken', user.refreshToken)
      return user
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return thunkAPI.rejectWithValue(
          error.response?.data?.message ?? 'Ошибка сервера'
        )
      }
      return thunkAPI.rejectWithValue('Неизвестная ошибка')
    }
  }
)

export const registerUser = createAsyncThunk<User, { username: string; email: string; password: string }>(
  'auth/registerUser',
  async (payload, thunkAPI) => {
    try {
      const user = await registerUserAPI(payload)
      await AsyncStorage.setItem('accessToken', user.accessToken)
      await AsyncStorage.setItem('refreshToken', user.refreshToken)
      return user
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return thunkAPI.rejectWithValue(
          error.response?.data?.message ?? 'Ошибка сервера'
        )
      }
      return thunkAPI.rejectWithValue('Неизвестная ошибка')
    }
  }
)

export const checkAuth = createAsyncThunk('auth/checkAuth', async () => {
  return await checkAuthAPI()
})

export const accessAuth = createAsyncThunk('auth/accessAuth', async () => {
  const token = await AsyncStorage.getItem('accessToken')
  if (!token) return null
  return await checkAuthAPI()
}
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null
      state.status = null
      AsyncStorage.removeItem('accessToken')
      AsyncStorage.removeItem('refreshToken')
    }
  },
  extraReducers: (builder) => {
    builder.addCase(loginUser.pending, (state) => {
      state.status = 'loading'
    })
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.user = action.payload
      state.status = 'success'
    })
    builder.addCase(loginUser.rejected, (state) => {
      state.status = 'error'
    })
    builder.addCase(registerUser.pending, (state) => {
      state.status = 'loading'
    })
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.user = action.payload
      state.status = 'success'
    })
    builder.addCase(registerUser.rejected, (state) => {
      state.status = 'error'
    })
    builder.addCase(checkAuth.pending, (state) => {
      state.status = 'loading'
    })
    builder.addCase(checkAuth.fulfilled, (state, action) => {
      state.user = action.payload
      state.status = 'success'
    })
    builder.addCase(checkAuth.rejected, (state) => {
      state.status = 'error'
    })
  }
})

export const { logout } = authSlice.actions
export default authSlice.reducer
