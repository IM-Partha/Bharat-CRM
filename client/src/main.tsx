import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import axios from "axios"

import { Toaster } from "@/components/ui/sonner"
import { store } from "@/store/store"
import "./index.css"
import App from "./App.tsx"

// In production (Vercel), set VITE_API_URL to your deployed backend URL
axios.defaults.baseURL = import.meta.env.VITE_API_URL || ""

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
      <Toaster />
    </Provider>
  </StrictMode>
)
