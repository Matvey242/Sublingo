import { configureStore } from '@reduxjs/toolkit'
import deckReducer from './reducers/deck/deckSlice'
import authReducer from './reducers/auth/authSlice'

export const store = configureStore({
    reducer: {
        deck: deckReducer,
        auth: authReducer
    }
})

export type RootState = ReturnType<typeof store.getState>

export type AppDispatch = typeof store.dispatch