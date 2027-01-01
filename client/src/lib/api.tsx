import axios from "axios"

export const API_BASE_URL = "https://bharat-crm-seven.vercel.app"

export const api = axios.create({
  baseURL: API_BASE_URL,
})

export default api
