import { Platform } from 'react-native'

export const SERVER_URL = Platform.select({
  android: 'http://10.0.2.2:3000',
  ios: 'http://localhost:3000'
})