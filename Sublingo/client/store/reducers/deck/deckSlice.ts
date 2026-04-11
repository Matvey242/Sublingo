import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import {
  fetchCardsAPI,
  createCardAPI,
  updateCardStatusAPI,
  deleteCardAPI,
  type ICard
} from './deckAPI'

interface DeckState {
  cards: ICard[]
  status: 'idle' | 'loading' | 'success' | 'error'
}

const initialState: DeckState = {
  cards: [],
  status: 'idle',
}

export const fetchCards = createAsyncThunk<ICard[], string | undefined>(
  'deck/fetchCards',
  async () => {
    const response = await fetchCardsAPI()
    return response
  }
)

export const createCard = createAsyncThunk<ICard, { word: string; translation: string }>('deck/createCard', async (payload, thunkAPI) => {
    try {
      return await createCardAPI(payload)
    } catch (err) {
      return thunkAPI.rejectWithValue(String(err))
    }
  }
)

export const updateCardStatus = createAsyncThunk<ICard, { id: string; status: 'new' | 'learning' | 'done' }>(
  'deck/updateCardStatus',
  async ({ id, status }, thunkAPI) => {
    try {
      return await updateCardStatusAPI(id, status)
    } catch (err) {
      return thunkAPI.rejectWithValue(String(err))
    }
  }
)

export const deleteCard = createAsyncThunk<string, string>(
  'deck/deleteCard',
  async (id, thunkAPI) => {
    try {
      await deleteCardAPI(id)
      return id
    } catch (err) {
      return thunkAPI.rejectWithValue(String(err))
    }
  }
)

const deckSlice = createSlice({
  name: 'deck',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCards.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchCards.fulfilled, (state, action: PayloadAction<ICard[]>) => {
        state.status = 'success'
        state.cards = action.payload
      })
      .addCase(fetchCards.rejected, (state) => {
        state.status = 'error'
      })
      .addCase(createCard.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(createCard.fulfilled, (state, action: PayloadAction<ICard>) => {
        state.status = 'success'
        state.cards.push(action.payload)
      })
      .addCase(createCard.rejected, (state) => {
        state.status = 'error'
      })
      .addCase(updateCardStatus.fulfilled, (state, action: PayloadAction<ICard>) => {
        state.status = 'success'
        const index = state.cards.findIndex(card => card._id == action.payload._id)
        if (index !== -1) state.cards[index] = action.payload
      })
      .addCase(updateCardStatus.rejected, (state, action) => {
        state.status = 'error'
      })
      .addCase(deleteCard.fulfilled, (state, action: PayloadAction<string>) => {
        state.status = 'success'
        state.cards = state.cards.filter(card => card._id !== action.payload)
      })
      .addCase(deleteCard.rejected, (state) => {
        state.status = 'error'
      })
  }
})

export default deckSlice.reducer