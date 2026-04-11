import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native'
import { useState, useEffect, useRef } from 'react'
import { Feather } from '@expo/vector-icons'
import type { ICard } from '../store/reducers/deck/deckAPI'
import { useAppDispatch } from '../store/hooks/hook'
import { updateCardStatus } from '../store/reducers/deck/deckSlice'

interface Props {
  visible: boolean
  cards: ICard[]
  onClose: () => void
}

interface Question {
  card: ICard
  options: string[]
  correct: string
  type: 'choice' | 'input' | 'rus'
}

interface Answer {
  cardId: string
  correct: boolean
}

function generateQuestions(cards: ICard[]): Question[] {
  if (cards.length < 2) return []

  return cards.map((card, i) => {
    const types: ('choice' | 'input' | 'rus')[] = ['choice', 'input', 'rus']
    const type = types[i % 3]

    if (type == 'rus') {
      const wrong = cards
      .filter(c => c._id !== card._id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(c => c.word)

      const options = [...wrong, card.word].sort(() => Math.random() - 0.5)
      return { card, options, correct: card.word, type }
    }
    const wrong = cards
      .filter(c => c._id !== card._id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(c => c.translation)

    const options = [...wrong, card.translation].sort(() => Math.random() - 0.5)

    return { card, options, correct: card.translation, type }
  })
}

export default function Quiz({ visible, cards, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [questions, setQuestions] = useState<Question[]>([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [inputChecked, setInputChecked] = useState(false)
  const [inputCorrect, setInputCorrect] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [answers, setAnswers] = useState<Answer[]>([])
  const fadeAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    if (visible) {
      setQuestions(generateQuestions(cards))
      setCurrent(0)
      setSelected(null)
      setInputValue('')
      setInputChecked(false)
      setInputCorrect(false)
      setScore(0)
      setFinished(false)
      setAnswers([])
    }
  }, [visible])

  if (!visible) return null

  if (cards.length < 2) {
    return (
      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.center}>
          <Feather name='book' size={64} color='#F59E0B' />
          <Text style={styles.title}>Нужно минимум 2 слова</Text>
          <Text style={styles.subtitle}>Добавь больше слов в колоду</Text>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Закрыть</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    )
  }

  const question = questions[current]
  const isLast = current == questions.length - 1
  const percent = Math.round((score / questions.length) * 100)

   const next = (isCorrect: boolean) => {
    const newAnswers = [...answers, { cardId: question.card._id, correct: isCorrect }]
    setAnswers(newAnswers)

    setTimeout(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0, 
          duration: 150, 
          useNativeDriver: true 
        }),
        Animated.timing(fadeAnim, { 
          toValue: 1, 
          duration: 150, 
          useNativeDriver: true 
        })
      ]).start()

      if (isLast) {
        newAnswers.forEach(({ cardId, correct }) => {
          dispatch(updateCardStatus({
            id: cardId,
            status: correct ? 'done' : 'learning'
          }))
        })
        setFinished(true)
      } else {
        setCurrent(c => c + 1)
        setSelected(null)
        setInputValue('')
        setInputChecked(false)
        setInputCorrect(false)
      }
    }, 1200)
  }

  const answer = (option: string) => {
    if (selected) return
    setSelected(option)
    const isCorrect = option == question.correct
    if (isCorrect) setScore(s => s + 1)
    next(isCorrect)
  }

  const input = () => {
    if (inputChecked) return
    const isCorrect = inputValue.trim().toLowerCase() == question.correct.toLowerCase()
    setInputChecked(true)
    setInputCorrect(isCorrect)
    if (isCorrect) setScore(s => s + 1)
    next(isCorrect)
  }

  const restart = () => {
    setQuestions(generateQuestions(cards))
    setCurrent(0)
    setSelected(null)
    setInputValue('')
    setInputChecked(false)
    setInputCorrect(false)
    setScore(0)
    setFinished(false)
    setAnswers([])
  }

  const optionStyle = (option: string) => {
    if (!selected) return styles.option
    if (option == question.correct) return [styles.option, styles.optionGreen]
    if (option == selected) return [styles.option, styles.optionRed]
    return [styles.option, styles.optionFade]
  }

  const optionTextStyle = (option: string) => {
    if (!selected) return styles.optionText
    if (option == question.correct) return [styles.optionText, { color: '#22C55E' }]
    if (option == selected) return [styles.optionText, { color: '#EF4444' }]
    return [styles.optionText, { color: '#475569' }]
  }

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
      <View style={{ flex: 1 }}>
        <View style={styles.container}>
          {finished ? (
            <ScrollView
            contentContainerStyle={[styles.center, { flexGrow: 1 }]}
            keyboardShouldPersistTaps="handled"
            >
              <Feather
                name={percent >= 80 ? 'award' : percent >= 50 ? 'trending-up' : 'refresh-cw'}
                size={64}
                color={percent >= 80 ? '#F59E0B' : percent >= 50 ? '#22C55E' : '#9CA3AF'}
              />
              <Text style={styles.title}>Тест завершён!</Text>
              <Text style={styles.bigScore}>{score}/{questions.length}</Text>
              <Text style={styles.subtitle}>{percent}% правильных ответов</Text>

              <View style={styles.statsBlock}>
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: '#22C55E' }]}>{score}</Text>
                  <Text style={styles.statLabel}>Верно</Text>
                </View>
                <View style={styles.line} />
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: '#EF4444' }]}>
                    {questions.length - score}
                  </Text>
                  <Text style={styles.statLabel}>Ошибки</Text>
                </View>
                <View style={styles.line} />
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: '#F59E0B' }]}>
                    {questions.length}
                  </Text>
                  <Text style={styles.statLabel}>Вопросов</Text>
                </View>
              </View>
              <View style={styles.statusResult}>
                <Text style={styles.statusResultTitle}>Статусы обновлены</Text>
                <View style={styles.statusResultRow}>
                  <View style={styles.statusResultItem}>
                    <View style={[styles.statusDot, { backgroundColor: '#22C55E' }]} />
                    <Text style={styles.statusResultText}>
                      {score} слов - <Text style={{ color: '#22C55E' }}>Знаю</Text>
                    </Text>
                  </View>
                  <View style={styles.statusResultItem}>
                    <View style={[styles.statusDot, { backgroundColor: '#F59E0B' }]} />
                    <Text style={styles.statusResultText}>
                      {questions.length - score} слов - <Text style={{ color: '#F59E0B' }}>Учится</Text>
                    </Text>
                  </View>
                </View>
              </View>
              <View style={styles.row}>
                <TouchableOpacity style={styles.restartBtn} onPress={restart}>
                  <Feather name="refresh-cw" size={16} color="#0F172A" />
                  <Text style={styles.restartText}>Ещё раз</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.exitBtn} onPress={onClose}>
                  <Text style={styles.exitText}>Выйти</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          ) : (
            <>
              <View style={styles.header}>
                <TouchableOpacity onPress={onClose}>
                  <Feather name="x" size={22} color="#9CA3AF" />
                </TouchableOpacity>
                <Text style={styles.counter}>{current + 1} / {questions.length}</Text>
                <Text style={styles.scoreText}>{score}</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[
                  styles.progressFill,
                  { width: `${(current / questions.length) * 100}%` }
                ]} />
              </View>
              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>
                  {question?.type == 'choice' ? 'Выбери перевод' : 'Напиши перевод'}
                </Text>
              </View>
              <Animated.View style={[styles.middle, { opacity: fadeAnim }]}>
                <View style={styles.questionCard}>
                  <Text style={styles.questionLabel}>Как переводится?</Text>
                  <Text style={styles.questionWord}>{question?.type == 'rus' ? question?.card.translation : question?.card.word}</Text>
                </View>
                {(question?.type == 'choice' || question?.type == 'rus') && (
                  <View style={styles.optionList}>
                    {question?.options.map((option, i) => (
                      <TouchableOpacity
                        key={i}
                        style={optionStyle(option)}
                        onPress={() => answer(option)}
                        disabled={!!selected}
                      >
                        <View style={styles.optionLeft}>
                          <View style={styles.optionBadge}>
                            <Text style={styles.optionBadgeText}>
                              {['A', 'B', 'C', 'D'][i]}
                            </Text>
                          </View>
                          <Text style={optionTextStyle(option)}>{option}</Text>
                        </View>
                        {selected && option == question.correct && (
                          <Feather name="check-circle" size={18} color="#22C55E" />
                        )}
                        {selected && option == selected && option !== question.correct && (
                          <Feather name="x-circle" size={18} color="#EF4444" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                {question?.type == 'input' && (
                <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={80}
                >
                  <View style={styles.inputBlock}>
                    <View style={[
                      styles.inputWrapper,
                      inputChecked && (inputCorrect ? styles.inputGreen : styles.inputRed)
                    ]}>
                      <TextInput
                        style={styles.input}
                        placeholder="Введи перевод..."
                        placeholderTextColor="#475569"
                        value={inputValue}
                        onChangeText={setInputValue}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!inputChecked}
                        onSubmitEditing={input}
                      />
                      {inputChecked && (
                        <Feather
                          name={inputCorrect ? 'check-circle' : 'x-circle'}
                          size={20}
                          color={inputCorrect ? '#22C55E' : '#EF4444'}
                        />
                      )}
                    </View>
                    {inputChecked && !inputCorrect && (
                      <View style={styles.correctAnswer}>
                        <Text style={styles.correctAnswerLabel}>Правильный ответ:</Text>
                        <Text style={styles.correctAnswerText}>{question.correct}</Text>
                      </View>
                    )}
                    <TouchableOpacity
                      style={[styles.checkBtn, inputChecked && styles.checkBtnDisabled]}
                      onPress={input}
                      disabled={inputChecked || !inputValue.trim()}
                    >
                      <Text style={styles.checkBtnText}>
                        {inputChecked ? 'Следующий...' : 'Проверить'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  </KeyboardAvoidingView>
                )}
              </Animated.View>
            </>
          )}
        </View>
        </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 20,
    paddingTop: 60
  },
  center: {
    flexGrow: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 12
  },
  title: {
    color: 'white',
    fontSize: 22,
    fontWeight: '800'
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 14
  },
  button: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginTop: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: '600'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  counter: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600'
  },
  scoreText: {
    color: '#22C55E',
    fontSize: 14,
    fontWeight: '700'
  },
  progressBar: {
    height: 4,
    backgroundColor: '#1E293B',
    borderRadius: 2,
    marginBottom: 12,
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 2
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20
  },
  typeText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5
  },
  middle: {
    flex: 1
  },
  questionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#334155'
  },
  questionLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 12
  },
  questionWord: {
    color: 'white',
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center'
  },
  optionList: {
    gap: 10
  },
  option: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#334155'
  },
  optionGreen: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.1)'
  },
  optionRed: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239,68,68,0.1)'
  },
  optionFade: {
    opacity: 0.4
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  optionBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center'
  },
  optionBadgeText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '700'
  },
  optionText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '500'
  },
  inputBlock: {
    gap: 12
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.5,
    borderColor: '#334155'
  },
  inputGreen: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.1)'
  },
  inputRed: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239,68,68,0.1)'
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 16
  },
  correctAnswer: {
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)'
  },
  correctAnswerLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    marginBottom: 4
  },
  correctAnswerText: {
    color: '#22C55E',
    fontSize: 16,
    fontWeight: '600'
  },
  checkBtn: {
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkBtnDisabled: {
    opacity: 0.5
  },
  checkBtnText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 16
  },
  bigScore: {
    color: '#F59E0B',
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 60
  },
  statsBlock: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    width: '100%',
    justifyContent: 'space-around',
    marginVertical: 8
  },
  statBox: {
    alignItems: 'center'
  },
  statNum: {
    fontSize: 24,
    fontWeight: '800'
  },
  statLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2
  },
  line: {
    width: 1,
    backgroundColor: '#334155'
  },
  statusResult: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    gap: 10
  },
  statusResultTitle: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1
  },
  statusResultRow: {
    gap: 8
  },
  statusResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  statusResultText: {
    color: 'white',
    fontSize: 14
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    width: '100%'
  },
  restartBtn: {
    flex: 1.5,
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  restartText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 15
  },
  exitBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  exitText: {
    color: '#9CA3AF',
    fontWeight: '600',
    fontSize: 15
  }
})