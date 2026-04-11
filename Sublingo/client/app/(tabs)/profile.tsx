import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useState } from 'react'
import { useAppSelector, useAppDispatch } from '../../store/hooks/hook'
import { logout } from '../../store/reducers/auth/authSlice'

const levels = ['Новичок', 'Студент', 'Знаток', 'Эксперт', 'Мастер']

export default function ProfileScreen() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const [showEmail, setShowEmail] = useState(false)
  const { cards } = useAppSelector(state => state.deck)
  const user = useAppSelector(state => state.auth.user)

  const newCount = cards.filter(c => c.status == 'new').length
  const doneCount = cards.filter(c => c.status == 'done').length

  const xp = doneCount * 10
  const level = Math.min(Math.floor(doneCount / 5), levels.length - 1)
  const xpForNext = (level + 1) * 50
  const xpProgress = Math.min((xp % 50) / 50, 1)
  const avatarLetter = user?.username?.[0].toUpperCase()

  const logoutButton = async () => {
    dispatch(logout())
    router.replace('/auth/login')
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{avatarLetter}</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>{level + 1}</Text>
            </View>
          </View>
          <Text style={styles.username}>{user?.username ?? 'Пользователь'}</Text>
          <Text style={styles.levelLabel}>{levels[level]}</Text>
          <View style={styles.xpRow}>
            <Text style={styles.xpText}>{xp} XP</Text>
            <Text style={styles.xpText}>{xpForNext} XP</Text>
          </View>
          <View style={styles.xpBar}>
            <View style={[styles.xpFill, { width: `${xpProgress * 100}%` }]} />
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{cards.length}</Text>
            <Text style={styles.statLabel}>Всего слов</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: '#22C55E' }]}>{doneCount}</Text>
            <Text style={styles.statLabel}>Выучено</Text>
          </View>
        </View>
        <Text style={styles.section}>ПРОГРЕСС</Text>
        <View style={styles.progressBlock}>
          <View style={styles.progressRow}>
            <View style={styles.progressLeft}>
              <Text style={styles.progressLabel}>Новые слова</Text>
            </View>
            <Text style={styles.progressValue}>{newCount}</Text>
          </View>
          <View style={styles.progressDivider} />
          <View style={styles.progressRow}>
            <View style={styles.progressLeft}>
              <Text style={styles.progressLabel}>Выучено</Text>
            </View>
            <Text style={[styles.progressValue, { color: '#22C55E' }]}>{doneCount}</Text>
          </View>
          <View style={styles.progressDivider} />
          <View style={styles.progressRow}>
            <View style={styles.progressLeft}>
              <Text style={styles.progressLabel}>Уровень</Text>
            </View>
            <Text style={[styles.progressValue, { color: '#F59E0B' }]}>
              {levels[level]}
            </Text>
          </View>
        </View>
        <Text style={styles.section}>МОЙ АККАУНТ</Text>
        <View style={styles.infoBlock}>
          <View style={styles.infoRow}>
            <View style={styles.infoLeft}>
              <Feather name="mail" size={16} color="#9CA3AF" />
              <View>
                <Text style={styles.infoLabel}>Почта</Text>
                <Text style={styles.infoValue}>
                  {showEmail ? `${user?.email}` : '••••••••••••'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setShowEmail(!showEmail)}>
              <Feather
                name={showEmail ? 'eye-off' : 'eye'}
                size={18}
                color="#9CA3AF"
              />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.btnDanger} onPress={logoutButton}>
            <Feather name="log-out" size={16} color="#EF4444" />
            <Text style={styles.btnDangerText}>Выйти</Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A'
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#1E293B'
  },
  avatarText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#0F172A'
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    backgroundColor: '#3B82F6',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#0F172A'
  },
  levelBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700'
  },
  username: {
    fontSize: 26,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2
  },
  levelLabel: {
    fontSize: 13,
    color: '#F59E0B',
    fontWeight: '600',
    marginBottom: 14
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 6
  },
  xpText: {
    fontSize: 11,
    color: '#9CA3AF'
  },
  xpBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden'
  },
  xpFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 3
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-around'
  },
  statBox: {
    alignItems: 'center',
    flex: 1
  },
  statNum: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white'
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#334155'
  },
  section: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 10,
    paddingHorizontal: 20
  },
  progressBlock: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 24,
    paddingHorizontal: 16
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14
  },
  progressLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  progressLabel: {
    fontSize: 14,
    color: 'white'
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9CA3AF'
  },
  progressDivider: {
    height: 1,
    backgroundColor: '#334155'
  },
  infoBlock: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  infoLabel: {
    fontSize: 11,
    color: '#9CA3AF'
  },
  infoValue: {
    fontSize: 14,
    color: 'white',
    marginTop: 2
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 24
  },
  btnDanger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#EF444430'
  },
  btnDangerText: {
    color: '#EF4444',
    fontWeight: '600',
    fontSize: 14
  },
  btnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingVertical: 14
  },
  btnSecondaryText: {
    color: '#9CA3AF',
    fontWeight: '600',
    fontSize: 13
  }
})