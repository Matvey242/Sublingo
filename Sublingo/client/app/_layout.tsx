import { Stack } from 'expo-router'
import { Provider } from 'react-redux'
import { store } from '../store/store'
import { useEffect } from 'react'
import { useAppDispatch } from '../store/hooks/hook'
import { checkAuth } from '../store/reducers/auth/authSlice'

function RootLayoutNav() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(checkAuth())
  }, [])

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="auth" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutNav />
    </Provider>
  )
}