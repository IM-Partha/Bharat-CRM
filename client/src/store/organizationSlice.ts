import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface Organization {
  id: string | number
  name: string
  email: string
  phone?: string | null
  status: "ACTIVE" | "INACTIVE"
  created_at?: string
}

interface OrganizationState {
  organizations: Organization[]
  selectedOrg: Organization | null
  loading: boolean
  error: string
}

const initialState: OrganizationState = {
  organizations: [],
  selectedOrg: null,
  loading: false,
  error: "",
}

const organizationSlice = createSlice({
  name: "organization",
  initialState,
  reducers: {
    setOrganizations: (state, action: PayloadAction<Organization[]>) => {
      state.organizations = action.payload
      if (!state.selectedOrg && action.payload.length > 0) {
        state.selectedOrg = action.payload[0]
      }
    },
    setSelectedOrg: (state, action: PayloadAction<Organization | null>) => {
      state.selectedOrg = action.payload
    },
    updateOrgStatus: (
      state,
      action: PayloadAction<{ id: string | number; status: "ACTIVE" | "INACTIVE" }>
    ) => {
      const org = state.organizations.find((o) => o.id === action.payload.id)
      if (org) {
        org.status = action.payload.status
      }
      if (state.selectedOrg?.id === action.payload.id) {
        state.selectedOrg.status = action.payload.status
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload
    },
  },
})

export const {
  setOrganizations,
  setSelectedOrg,
  updateOrgStatus,
  setLoading,
  setError,
} = organizationSlice.actions
export default organizationSlice.reducer
