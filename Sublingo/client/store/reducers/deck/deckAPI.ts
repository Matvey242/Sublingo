import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SERVER_URL } from '../../config'

export interface ICard {
  _id: string
  userId: string
  word: string
  translation: string
  status: 'new' | 'learning' | 'done'
  createdAt: string
  updatedAt: string
}

const CARD_URL = `${SERVER_URL}/cards`

const getConfig = async () => {
  const token = await AsyncStorage.getItem('accessToken')
  return {
    headers: { Authorization: `Bearer ${token}` }
  }
}

export const fetchCardsAPI = async () => {
  const config = await getConfig()
  return axios.get(CARD_URL, config).then(res => res.data.cards)
}

export const createCardAPI = async (payload: { word: string, translation: string }): Promise<ICard> => {
  const config = await getConfig()
  return axios.post(CARD_URL, payload, config).then(res => res.data)
}

export const updateCardStatusAPI = async ( id: string, status: 'new' | 'learning' | 'done' ): Promise<ICard> => {
  const config = await getConfig()
  return axios.patch(`${CARD_URL}/${id}/status`, { status }, config).then(res => res.data)
}

export const deleteCardAPI = async (id: string): Promise<void> =>  {
  const config = await getConfig()
  return axios.delete(`${CARD_URL}/${id}`, config).then(res => res.data)
}