import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { User, Profile } from '@/types'

interface AuthState {
  user: User | null
  profile: Profile | null
  session: any | null
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  profile: null,
  session: null,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload
    },
    setProfile: (state, action: PayloadAction<Profile | null>) => {
      state.profile = action.payload
    },
    setSession: (state, action: PayloadAction<any | null>) => {
      state.session = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    logout: (state) => {
      state.user = null
      state.profile = null
      state.session = null
    },
  },
})

export const { setUser, setProfile, setSession, setLoading, setError, logout } = authSlice.actions
export default authSlice.reducer
