import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useAppDispatch } from '../store/hooks/hook'
import { updateCardStatus, deleteCard } from '../store/reducers/deck/deckSlice'
import type { ICard } from '../store/reducers/deck/deckAPI'
import { useRouter } from 'expo-router'

interface Props {
  card: ICard | null
  visible: boolean
  onClose: () => void
}

const statuses = {
  new: { label: 'Новое', color: '#E05C5C', bg: 'rgba(224,92,92,0.15)' },
  learning: { label: 'Учится', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' },
  done: { label: 'Знаю', color: '#22C55E', bg: 'rgba(34,197,94,0.15)' }
}

export default function CardDetail({ card, visible, onClose }: Props) {
  const dispatch = useAppDispatch()
  const router = useRouter()

  if (!card) return null

  const changeStatus = (status: 'new' | 'learning' | 'done') => {
    dispatch(updateCardStatus({ id: card._id, status }))
    setTimeout(() => onClose(), 250)
  }

  const remove = () => {
    dispatch(deleteCard(card._id))
    onClose()
  }

  const currentStatus = statuses[card.status]

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
      <View style={styles.container}>
        <View style={styles.line} />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.wordBlock}>
              <Text style={styles.word}>{card.word}</Text>
              <View style={[styles.statusBadge, { backgroundColor: currentStatus.bg }]}>
                <Text style={[styles.statusLabel, { color: currentStatus.color }]}>
                  {currentStatus.label}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Feather name="x" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
          <View style={styles.middle}>
            <Text style={styles.sectionTitle}>ПЕРЕВОД</Text>
            <View style={styles.translationBlock}>
              <Text style={styles.translation}>{card.translation}</Text>
            </View>
          </View>
          <Text style={styles.sectionTitle}>СТАТУС</Text>
          <View style={styles.statusBlock}>
            {(Object.entries(statuses) as [
              'new' | 'learning' | 'done',
              typeof statuses.new
            ][]).map(([key, config]) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.statusButton,
                  { borderColor: config.color },
                  card.status == key && { backgroundColor: config.bg }
                ]}
                onPress={() => changeStatus(key)}
              >
                <View style={[styles.dot, { backgroundColor: config.color }]} />
                <Text style={[styles.statusText, { color: config.color }]}>
                  {config.label}
                </Text>
                {card.status == key && (
                  <Feather name="check" size={14} color={config.color} />
                )}
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.date}>
            <Feather name="calendar" size={14} color="#475569" />
            <Text style={styles.dateText}>
              Добавлено {new Date(card.createdAt).toLocaleDateString('ru-RU')}
            </Text>
          </View>
          <View style={styles.down}>
            <TouchableOpacity style={styles.generateButton} onPress={() => {
              router.replace({ pathname: '/main', params: { word: card.word } }) 
              onClose()
            }}
            >
              <Feather name="zap" size={16} color="rgb(90, 214, 111)" />
              <Text style={styles.generateText}>Создать предложения</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={remove}>
              <Feather name="trash-2" size={16} color="#EF4444" />
              <Text style={styles.deleteText}>Удалить карточку</Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 20 }} />
        </ScrollView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)'
  },
  container: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '80%'
  },
  line: {
    width: 40,
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20
  },
  wordBlock: {
    flex: 1,
    gap: 8
  },
  word: {
    fontSize: 32,
    fontWeight: '800',
    color: 'white'
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700'
  },
  closeButton: {
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 10
  },
  middle: {
    marginBottom: 20
  },
  sectionTitle: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 8
  },
  translationBlock: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155'
  },
  translation: {
    fontSize: 20,
    color: 'white',
    fontWeight: '500'
  },
  statusBlock: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: 'transparent'
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600'
  },
  date: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24
  },
  dateText: {
    color: '#475569',
    fontSize: 12
  },
  down: {
    gap: 10
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)'
  },
  deleteText: {
    color: '#EF4444',
    fontWeight: '600',
    fontSize: 15
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(68, 239, 154, 0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(68, 239, 154, 0.2)',
    paddingVertical: 14,
  },
  generateText: {
    color: 'rgb(90, 214, 111)',
    fontWeight: '600',
    fontSize: 15
  }
})