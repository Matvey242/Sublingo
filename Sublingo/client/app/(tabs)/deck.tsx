import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native'
import { useState, useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '../../store/hooks/hook'
import AddCard from '../../components/addCard'
import { fetchCards } from '../../store/reducers/deck/deckSlice'
import CustomAlert from '../../components/customAlert'
import CardDetail from '../../components/cardDetails'
import type { ICard } from '../../store/reducers/deck/deckAPI'
import Quiz from '../../components/quiz'
import { Feather } from '@expo/vector-icons'

const statuses: Record<string, { color: string, bg: string, label: string }> = {
  new: { color: '#E05C5C', bg: 'rgba(224,92,92,0.12)', label: 'Новое' },
  learning: { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', label: 'Учится' },
  done: { color: '#22C55E', bg: 'rgba(34,197,94,0.12)', label: 'Знаю' }
}

export default function DeckScreen() {
  const dispatch = useAppDispatch()
  const [modalVisible, setModalVisible] = useState(false)
  const [quizVisible, setQuizVisible] = useState(false)
  const { cards } = useAppSelector(state => state.deck)
  const [alert, setAlert] = useState({ visible: false, title: '', message: '' })
  const [selectedCard, setSelectedCard] = useState<ICard | null>(null)

  const showAlert = (title: string, message: string) => {
    setAlert({ visible: true, title, message })
  }

  useEffect(() => {
    const getCards = async () => {
      try {
        await dispatch(fetchCards()).unwrap()
      } catch (err) {
        showAlert('Ошибка', String(err))
      }
    }
    getCards()
  }, [])


  const newCount = cards.filter((c: { status: string }) => c.status == 'new').length
  const learningCount = cards.filter((c: { status: string }) => c.status == 'learning').length
  const doneCount = cards.filter((c: { status: string }) => c.status == 'done').length

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Моя колода</Text>
      <Text style={styles.subtitle}>{cards.length} слов сохранено</Text>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: '#E05C5C' }]}>{newCount}</Text>
          <Text style={styles.statLabel}>Новые</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: '#F59E0B' }]}>{learningCount}</Text>
          <Text style={styles.statLabel}>Учатся</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: '#22C55E' }]}>{doneCount}</Text>
          <Text style={styles.statLabel}>Знаю</Text>
        </View>
      </View>
      <FlatList
        data={cards}
        keyExtractor={item => item._id}
        contentContainerStyle={{ gap: 15 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelectedCard(item)}>
            <View style={[styles.cardAccent, { backgroundColor: statuses[item.status].color }]} />
            <View style={[styles.iconBox, { backgroundColor: statuses[item.status].bg }]}>
              <Feather name='book-open' size={25} color='rgb(212, 212, 212)' />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.wordText}>{item.word}</Text>
              <Text style={styles.translationText}>{item.translation}</Text>
              <View style={[styles.statusTag, { backgroundColor: statuses[item.status].bg }]}>
                <View style={[styles.statusDot, { backgroundColor: statuses[item.status].color }]} />
                <Text style={[styles.statusTagText, { color: statuses[item.status].color }]}>
                  {statuses[item.status].label}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color="#334155" />
          </TouchableOpacity>
        )}
      />
      <View style={styles.buttons}>
        <TouchableOpacity onPress={() => setQuizVisible(true)} style={styles.quizButton}>
          <Text style={styles.quizButtonText}>Начать тест</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addText}>Добавить слово</Text>
        </TouchableOpacity>
      </View>
      <AddCard
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, visible: false }))}
      />
      <CardDetail
        card={selectedCard}
        visible={!!selectedCard}
        onClose={() => setSelectedCard(null)}
      />
      <Quiz
        visible={quizVisible}
        cards={cards}
        onClose={() => setQuizVisible(false)}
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
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10
  },
  backText: {
    color: '#9CA3AF',
    fontSize: 14
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    marginBottom: 20
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },
  statBox: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center'
  },
  statNum: {
    fontSize: 22,
    fontWeight: 'bold'
  },
  statLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2
  },
  contextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4
  },
  contextLine: {
    width: 2,
    height: 12,
    backgroundColor: '#F59E0B',
    borderRadius: 1
  },
  contextText: {
    color: '#475569',
    fontSize: 11,
    fontStyle: 'italic',
    flex: 1
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  quizButton: {
    backgroundColor: '#1E3A5F',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 18,
    marginBottom: 18,
    borderColor: '#2E5A8E',
    width: '49%'
  },
  quizButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700'
  },
  addButton: {
    backgroundColor: '#1E3A5F',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 18,
    marginBottom: 18,
    borderColor: '#2E5A8E',
    width: '49%'
  },
  addText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700'
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden'
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardContent: {
    flex: 1,
    gap: 3
  },
  wordText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700'
  },
  translationText: {
    color: '#9CA3AF',
    fontSize: 13
  },
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3
  },
  statusTagText: {
    fontSize: 11,
    fontWeight: '600'
  },
})