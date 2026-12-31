import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface AuthUser {
  id: string | number
  name: string
  email: string
  role: "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE" | string
  organization_id: string | number | null
}

interface AuthState {
  user: AuthUser | null
  token: string | null
}

const savedUser = localStorage.getItem("user")

const initialState: AuthState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  token: localStorage.getItem("token"),
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: AuthUser; token: string }>
    ) => {
      state.user = action.payload.user
      state.token = action.payload.token
      localStorage.setItem("token", action.payload.token)
      localStorage.setItem("user", JSON.stringify(action.payload.user))
    },
    logout: (state) => {
      state.user = null
      state.token = null
      localStorage.removeItem("token")
      localStorage.removeItem("user")
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
