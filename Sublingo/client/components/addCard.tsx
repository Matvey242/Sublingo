import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, Modal, ActivityIndicator, Alert
} from 'react-native'
import { useState } from 'react'
import { Feather } from '@expo/vector-icons'
import { useAppDispatch, useAppSelector } from '../store/hooks/hook'
import { createCard } from '../store/reducers/deck/deckSlice'
import CustomAlert from './customAlert'

interface Props {
  visible: boolean
  onClose: () => void
}

export default function addCard({ visible, onClose }: Props) {
  const dispatch = useAppDispatch()
  const { status } = useAppSelector(state => state.deck)
  const [word, setWord] = useState('')
  const [translation, setTranslation] = useState('')
  const [alert, setAlert] = useState({ visible: false, title: '', message: '' })

  const showAlert = (title: string, message: string) => {
    setAlert({ visible: true, title, message })
  }

  const create = async () => {
    if (!word.trim() || !translation.trim()) {
      showAlert('Ошибка', 'Заполните все поля')
      return
    }
    const result = await dispatch(createCard({ word: word.trim(), translation: translation.trim() }))
    if (createCard.fulfilled.match(result)) {
      setWord('')
      setTranslation('')
      onClose()
    }
  }

  const close = () => {
    setWord('')
    setTranslation('')
    onClose()
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={close}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={close}
      />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Новая карточка</Text>
          <TouchableOpacity style={styles.closeBtn} onPress={close}>
            <Feather name="x" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>
        <Text style={styles.label}>Слово</Text>
        <View style={styles.inputWrapper}>
          <Feather name="book-open" size={16} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Введите слово на английском..."
            placeholderTextColor="#475569"
            value={word}
            onChangeText={setWord}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {word.length > 0 && (
            <TouchableOpacity onPress={() => setWord('')}>
              <Feather name="x-circle" size={16} color="#475569" />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.label}>Перевод</Text>
        <View style={styles.inputWrapper}>
          <Feather name="globe" size={16} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Введите перевод на русском..."
            placeholderTextColor="#475569"
            value={translation}
            onChangeText={setTranslation}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {translation.length > 0 && (
            <TouchableOpacity onPress={() => setTranslation('')}>
              <Feather name="x-circle" size={16} color="#475569" />
            </TouchableOpacity>
          )}
        </View>
        {(word || translation) && (
          <View style={styles.preview}>
            <Text style={styles.previewLabel}>Превью</Text>
            <View style={styles.previewCard}>
              <Text style={styles.previewWord}>
                {word || '...'}
              </Text>
              <Text style={styles.previewTranslation}>
                {translation || '...'}
              </Text>
              <View style={styles.previewBadge}>
                <Text style={styles.previewBadgeText}>new</Text>
              </View>
            </View>
          </View>
        )}
        <View style={styles.buttons}>
          <TouchableOpacity style={styles.cancelBtn} onPress={close}>
            <Text style={styles.cancelText}>Отмена</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.createBtn,
              (!word.trim() || !translation.trim()) && styles.createBtnDisabled
            ]}
            onPress={create}
            disabled={status == 'loading'}
          >
            {status == 'loading' ? (
              <ActivityIndicator color="#0F172A" />
            ) : (
              <Text style={styles.createText}>Создать</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert(a => ({ ...a, visible: false }))}
      />
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)'
  },
  sheet: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: '#1E293B'
  },
  handle: {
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
    alignItems: 'center',
    marginBottom: 24
  },
  title: {
    color: 'white',
    fontSize: 22,
    fontWeight: '700'
  },
  closeBtn: {
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 10
  },
  label: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 18,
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
  preview: {
    marginBottom: 18
  },
  previewLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  previewCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 4
  },
  previewWord: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },
  previewTranslation: {
    color: '#9CA3AF',
    fontSize: 13
  },
  previewBadge: {
    marginTop: 6,
    backgroundColor: 'rgba(224,92,92,0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  previewBadgeText: {
    color: '#E05C5C',
    fontSize: 11,
    fontWeight: '600'
  },
  buttons: {
    flexDirection: 'row',
    gap: 10
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center'
  },
  cancelText: {
    color: '#9CA3AF',
    fontWeight: '600',
    fontSize: 15
  },
  createBtn: {
    flex: 1.5,
    backgroundColor: '#F59E0B',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center'
  },
  createBtnDisabled: {
    opacity: 0.5
  },
  createText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 15
  }
})