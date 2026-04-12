import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Modal, ScrollView, Button } from 'react-native'
import { useState, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRouter } from "expo-router"
import { Feather } from '@expo/vector-icons'
import axios from 'axios'
import { SERVER_URL } from '../../store/config'
import { useAppDispatch } from '../../store/hooks/hook'
import { createCard } from '../../store/reducers/deck/deckSlice'
import { useLocalSearchParams } from 'expo-router'
import CustomAlert from '../../components/customAlert'
import { api } from '../../store/api/api'


async function translateWord(word: string): Promise<string> {
  try {
    const res = await axios.get(`https://lingva.ml/api/v1/en/ru/${encodeURIComponent(word)}`)
    return res.data.translation
  } catch {
    return word
  }
}

async function translateSentence(sentence: string): Promise<string> {
  try {
    const res = await axios.get(`https://lingva.ml/api/v1/en/ru/${encodeURIComponent(sentence)}`)
    return res.data.translation
  } catch {
    return sentence
  }
}

interface WordPopup {
  visible: boolean
  word: string
  translation: string
  loading: boolean
  added: boolean
}

export default function Main() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const [word, setWord] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentences, setSentences] = useState<string[]>([])
  const [translated, setTranslated] = useState<string[]>([])
  const [showRu, setShowRu] = useState(false)
  const [translating, setTranslating] = useState(false)
  const { word: paramWord } = useLocalSearchParams()
  const [alert, setAlert] = useState({ visible: false, title: '', message: '' })
  const [showed, setShowed] = useState(false)
  const [popup, setPopup] = useState<WordPopup>({
    visible: false,
    word: '',
    translation: '',
    loading: false,
    added: false
  })

  const showAlert = (title: string, message: string) => {
    setAlert({ visible: true, title, message })
  }

  useEffect(() => {
    fetch(SERVER_URL).catch(() => { })
  }, [])

  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('accessToken')
      if (!token) router.replace('/auth/login')
    }
    checkAuth()
  }, [])

  useEffect(() => {
    if (paramWord && typeof paramWord == 'string') {
      setWord(paramWord)
      generate(paramWord)
    }
  }, [paramWord])

  useEffect(() => {
    if (sentences.length > 0 && !loading && showed == false) {
      showAlert('Внимание', 'Предложения могут создаваться некорректные из-за малой базы данных')
      setShowed(true)
    }
  }, [sentences, loading])

  const generate = async (customWord?: string) => {
    const wordC = customWord || word
    if (!wordC.trim()) return
    try {
      setLoading(true)
      setSentences([])
      let response
      try {
        response = await api.post('https://spider94-text-generator.hf.space/cards/generate', {
          word: wordC.trim().toLowerCase()
        })
      } catch (err) {
        await new Promise(r => setTimeout(r, 3000))
        response = await api.post('https://spider94-text-generator.hf.space/cards/generate', {
          word: wordC.trim().toLowerCase()
        })
      }
      setSentences(response.data.sentences)
    } catch (err) {
      console.log('Ошибка', err)
    } finally {
      setLoading(false)
    }
  }

  const wordPress = async (tappedWord: string) => {
    const clean = tappedWord.replace(/[^a-zA-Z]/g, '').toLowerCase()
    if (!clean) return

    setPopup({ visible: true, word: clean, translation: '', loading: true, added: false })
    const translation = await translateWord(clean)
    setPopup(p => ({ ...p, translation, loading: false }))
  }

  const translateAll = async () => {
    if (showRu) {
      setShowRu(false)
      return
    }
    if (translated.length > 0) {
      setShowRu(true)
      return
    }
    setTranslating(true)
    const results = await Promise.all(sentences.map(sentence => translateSentence(sentence)))
    setTranslated(results)
    setShowRu(true)
    setTranslating(false)
  }

  const addToDeck = async () => {
    if (!popup.word || !popup.translation) return
    try {
      setLoading(true)
      const result = await dispatch(createCard({
        word: popup.word,
        translation: popup.translation
      }))

      if (createCard.fulfilled.match(result)) {
        setPopup(p => ({ ...p, added: true }))
        setTimeout(() => setPopup(p => ({ ...p, visible: false })), 1000)
      }
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const renderE = (sentence: string) => {
    const words = sentence.split(' ')
    return (
      <View style={styles.bigSentenceCard}>
        {words.map((word, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => wordPress(word)}
            activeOpacity={0.7}
            style={styles.wordButton}
          >
            <Text style={styles.bigWord}>{word}</Text>
          </TouchableOpacity>
        ))}
      </View>
    )
  }

  const renderR = (sentence: string) => {
    const words = sentence.split(' ')
    return (
      <View style={styles.bigSentenceCard}>
        {words.map((word, i) => (
          <View key={i} style={[styles.wordButton, styles.wordButtonRu]}>
            <Text style={[styles.bigWord, styles.bigWordRu]}>{word}</Text>
          </View>
        ))}
      </View>
    )
  }


  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Добро пожаловать</Text>
      <Text style={styles.logo}>
        Sub<Text style={styles.logoAccent}>Lingo</Text>
      </Text>
      <Text style={styles.section}>ГЕНЕРАЦИЯ ПРЕДЛОЖЕНИЙ</Text>
      <View style={styles.inputRow}>
        <View style={styles.inputWrapper}>
          <Feather name="book-open" size={18} color="#9CA3AF" />
          <TextInput
            style={styles.input}
            placeholder="Введите слово..."
            placeholderTextColor="#9CA3AF"
            value={word}
            onChangeText={setWord}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {word.length > 0 && (
            <TouchableOpacity onPress={() => { setWord(''); setSentences([]) }}>
              <Feather name="x" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.generateBtn, loading && styles.generateBtnDisabled]}
          onPress={() => generate()}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#0F172A" size="small" />
            : <Feather name="zap" size={20} color="#0F172A" />
          }
        </TouchableOpacity>
      </View>
      {sentences.length > 0 && (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.resultWord}>{word}</Text>
          <Text style={styles.hint}>Нажми на слово чтобы узнать перевод</Text>
          <TouchableOpacity
            style={styles.toggleBtn}
            onPress={translateAll}
            disabled={translating}
          >
            {translating ? (
              <ActivityIndicator color="#F59E0B" size="small" />
            ) : (
              <>
                <Feather name={showRu ? 'eye-off' : 'eye'} size={15} color="#F59E0B" />
                <Text style={styles.toggleText}>
                  {showRu ? 'Показать английский' : 'Перевести предложения'}
                </Text>
              </>
            )}
          </TouchableOpacity>
          {(showRu ? translated : sentences).map((sentence, index) => (
            <View key={index} style={{ marginBottom: 12 }}>
              {showRu
                ? renderR(sentence)
                : renderE(sentence)
              }
            </View>
          ))}

          <View style={{ height: 30 }} />
        </ScrollView>
      )}
      {sentences.length < 1 && !loading && (
        <View style={styles.emptyBlock}>
          <Text style={styles.emptyText}>Предложения ещё не созданы</Text>
          <Text style={styles.smallText}>
            Сгенерируйте предложения с любым словом на ваш вкус
          </Text>
        </View>
      )}
      <Modal
        visible={popup.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setPopup(p => ({ ...p, visible: false }))}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setPopup(p => ({ ...p, visible: false }))}
        />
        <View style={styles.popupSheet}>
          <View style={styles.popupHandle} />
          {popup.loading ? (
            <View style={styles.popupLoading}>
              <ActivityIndicator color="#F59E0B" />
              <Text style={styles.popupLoadingText}>Переводим...</Text>
            </View>
          ) : popup.added ? (
            <View style={styles.popupSuccess}>
              <Feather name='check-circle' size={41} color="#F59E0B" />
              <Text style={styles.popupSuccessText}>Добавлено в колоду!</Text>
            </View>
          ) : (
            <>
              <View style={styles.popupWordRow}>
                <Text style={styles.popupWord}>{popup.word}</Text>
                <View style={styles.popupLangBadge}>
                  <Text style={styles.popupLangText}>EN</Text>
                </View>
              </View>

              <View style={styles.popupTranslationRow}>
                <Text style={styles.popupTranslation}>{popup.translation}</Text>
                <View style={styles.popupLangBadge}>
                  <Text style={styles.popupLangText}>RU</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={addToDeck}>
                {loading
                  ? <ActivityIndicator color="#0F172A" size="small" />
                  : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Feather name="plus" size={18} color="#0F172A" />
                    <Text style={styles.addBtnText}>Добавить в колоду</Text>
                  </View>
                }
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, visible: false }))}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 20,
    paddingTop: 60
  },
  bigSentenceCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    borderWidth: 1,
    borderColor: '#334155'
  },

  wordButton: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155'
  },

  bigWord: {
    color: '#E2E8F0',
    fontSize: 18,
    lineHeight: 26
  },
  welcome: {
    color: '#9CA3AF',
    fontSize: 14
  },
  logo: {
    fontSize: 34,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 24
  },
  logoAccent: {
    color: '#F59E0B'
  },
  section: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 12
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
    borderWidth: 1,
    borderColor: '#334155'
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 16
  },
  generateBtn: {
    width: 52,
    height: 52,
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  generateBtnDisabled: {
    opacity: 0.6
  },
  resultWord: {
    color: 'white',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6
  },
  hint: {
    color: '#475569',
    fontSize: 12,
    marginBottom: 14
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)'
  },
  popupSheet: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: '#334155'
  },
  popupHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20
  },
  popupWordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  popupWord: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white'
  },
  popupTranslationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20
  },
  popupTranslation: {
    fontSize: 18,
    color: '#9CA3AF',
    fontStyle: 'italic'
  },
  popupLangBadge: {
    backgroundColor: '#334155',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3
  },
  popupLangText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '700'
  },
  addBtn: {
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  addBtnText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '700'
  },
  popupLoading: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 20
  },
  popupLoadingText: {
    color: '#9CA3AF',
    fontSize: 14
  },
  popupSuccess: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 20
  },
  popupSuccessIcon: {
    fontSize: 40
  },
  popupSuccessText: {
    color: '#22C55E',
    fontSize: 18,
    fontWeight: '700'
  },
  emptyBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40
  },
  emptyText: {
    fontSize: 19,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8
  },
  smallText: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 22
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(245,158,11,0.1)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.2)'
  },
  toggleText: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '600'
  },
  wordButtonRu: {
    backgroundColor: 'rgba(245,158,11,0.08)',
    borderColor: 'rgba(245,158,11,0.2)'
  },
  bigWordRu: {
    color: '#F59E0B'
  },
})