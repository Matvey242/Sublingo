import { StatusBar } from 'expo-status-bar'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  StyleSheet, Text, View, TextInput,
  TouchableOpacity, ActivityIndicator,
  KeyboardAvoidingView,
  Animated,
  Keyboard
} from 'react-native'
import { useRouter } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { useState, useEffect } from 'react'
import CustomAlert from '../../components/customAlert'
import { loginUser } from '../../store/reducers/auth/authSlice'
import { useAppDispatch } from '../../store/hooks/hook'


export default function Login() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [keyboardHeight] = useState(new Animated.Value(0))
  const [alert, setAlert] = useState({ visible: false, title: '', message: '' })

  const showAlert = (title: string, message: string) => {
    setAlert({ visible: true, title, message })
  }

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem('accessToken')
      if (token) router.replace('/main')
    }
    checkToken()
  }, [])

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      Animated.timing(keyboardHeight, {
        toValue: e.endCoordinates.height + 20,
        duration: 130,
        useNativeDriver: false
      }).start()
    })

    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      Animated.timing(keyboardHeight, {
        toValue: 0,
        duration: 130,
        useNativeDriver: false
      }).start()
    })

    return () => {
      showSub.remove()
      hideSub.remove()
    }
  }, [])

  const auth = async () => {
    if (!name || !password) {
      showAlert('Ошибка', 'Заполните все поля')
      return
    }
    setLoading(true)
    const result = await dispatch(loginUser({ username: name, password }))
    if (loginUser.fulfilled.match(result)) {
      await AsyncStorage.setItem('accessToken', result.payload.accessToken)
      await AsyncStorage.setItem('refreshToken', result.payload.refreshToken)
      router.replace('/main')
    } else {
      showAlert('Ошибка', result.payload as string)
    }
    setLoading(false)
  }

  return (
    <Animated.View style={[styles.container, { marginBottom: keyboardHeight }]}>
      <StatusBar style="light" />
      <View style={styles.logoBlock}>
        <Text style={styles.logo}>
          Sub<Text style={styles.logoAccent}>Lingo</Text>
        </Text>
      </View>
      <View style={styles.form}>
        <Text style={styles.formTitle}>Вход в аккаунт</Text>
        <View style={styles.inputWrapper}>
          <Feather name="user" size={18} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            placeholder="Никнейм"
            placeholderTextColor="#475569"
            style={styles.input}
            value={name}
            onChangeText={setName}
            autoCapitalize="none"
          />
        </View>
        <View style={styles.inputWrapper}>
          <Feather name="lock" size={18} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            placeholder="Пароль"
            placeholderTextColor="#475569"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
        </View>
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={auth}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#0F172A" />
            : <Text style={styles.buttonText}>Войти</Text>
          }
        </TouchableOpacity>
      </View>
      <View style={styles.bottom}>
        <Text style={styles.bottomText}>Нет аккаунта?</Text>
        <TouchableOpacity onPress={() => router.push('/auth/register')}>
          <Text style={styles.bottomLink}>Зарегистрироваться</Text>
        </TouchableOpacity>
      </View>
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, visible: false }))}
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 24,
    justifyContent: 'center'
  },
  logoBlock: {
    alignItems: 'center',
    marginBottom: 48
  },
  logo: {
    fontSize: 42,
    fontWeight: 'bold',
    color: 'white'
  },
  logoAccent: {
    color: '#F59E0B'
  },
  logoSub: {
    color: '#9CA3AF',
    fontSize: 14,
    marginTop: 6
  },
  form: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    gap: 14,
    borderWidth: 1,
    borderColor: '#334155'
  },
  formTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#334155'
  },
  inputIcon: {
    marginRight: 10
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 15
  },
  button: {
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '700'
  },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 28
  },
  bottomText: {
    color: '#9CA3AF',
    fontSize: 15
  },
  bottomLink: {
    color: '#F59E0B',
    fontSize: 15,
    fontWeight: '600'
  }
})