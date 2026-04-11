import { StatusBar } from 'expo-status-bar'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Animated
} from 'react-native'
import { useRouter } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { useState, useEffect } from 'react'
import CustomAlert from '../../components/customAlert'
import { registerUser } from '../../store/reducers/auth/authSlice'
import { useAppDispatch } from '../../store/hooks/hook'

const ValidEmail = (email: string) =>
  /^[^\s()<>@,;:\/]+@\w[\w\.-]+\.[a-z]{2,}$/i.test(email)

export default function Register() {
  const dispatch = useAppDispatch()
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rePassword, setRePassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [keyboardHeight] = useState(new Animated.Value(0))
  const [alert, setAlert] = useState({
    visible: false,
    title: '',
    message: ''
  })

  const showAlert = (title: string, message: string) => {
    setAlert({ visible: true, title, message })
  }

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

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem('accessToken')
      if (token) router.replace('/main')
    }
    checkToken()
  }, [])

  const register = async () => {
    if (!name || !password || !email) {
      showAlert('Ошибка', 'Заполните все поля')
      return
    }

    if (password !== rePassword) {
      showAlert('Ошибка', 'Пароли не совпадают')
      return
    }

    if (password.length < 5) {
      showAlert('Ошибка', 'Пароль должен содержать более 5 символов')
      return
    }

    if (!ValidEmail(email)) {
      showAlert('Ошибка', 'Введите корректную почту')
      return
    }

    setLoading(true)

    const result = await dispatch(
      registerUser({ username: name, password, email })
    )

    if (registerUser.fulfilled.match(result)) {
      await AsyncStorage.setItem(
        'accessToken',
        result.payload.accessToken
      )
      await AsyncStorage.setItem(
        'refreshToken',
        result.payload.refreshToken
      )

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
        <Text style={styles.formTitle}>Регистрация</Text>
        <View style={styles.inputWrapper}>
          <Feather name="user" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Никнейм"
            placeholderTextColor="#475569"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
        </View>
        <View style={styles.inputWrapper}>
          <Feather name="mail" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="E-mail"
            placeholderTextColor="#475569"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
        </View>
        <View style={styles.inputWrapper}>
          <Feather name="lock" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Пароль"
            placeholderTextColor="#475569"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
        </View>
        <View style={styles.inputWrapper}>
          <Feather name="lock" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Повторите пароль"
            placeholderTextColor="#475569"
            secureTextEntry
            style={styles.input}
            value={rePassword}
            onChangeText={setRePassword}
          />
        </View>
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={register}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#0F172A" />
          ) : (
            <Text style={styles.buttonText}>
              Создать аккаунт
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.bottomText}>
          Уже есть аккаунт?
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/auth/login')}
        >
          <Text style={styles.bottomLink}>Войти</Text>
        </TouchableOpacity>
      </View>
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        onClose={() =>
          setAlert(a => ({ ...a, visible: false }))
        }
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
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24
  },
  logoBlock: {
    alignItems: 'center',
    marginBottom: 32
  },
  logo: {
    fontSize: 42,
    fontWeight: 'bold',
    color: 'white'
  },
  logoAccent: {
    color: '#F59E0B'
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
    fontWeight: '700'
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 10
  },
  input: {
    flex: 1,
    color: 'white'
  },
  button: {
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: {
    color: '#0F172A',
    fontWeight: '700'
  },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    gap: 6
  },
  bottomText: {
    color: '#9CA3AF'
  },
  bottomLink: {
    color: '#F59E0B',
    fontWeight: '600'
  }
})