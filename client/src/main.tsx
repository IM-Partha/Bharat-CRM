import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Provider } from "react-redux"
import axios from "axios"

import { Toaster } from "@/components/ui/sonner"
import { API_BASE_URL } from "@/lib/api"
import { store } from "@/store/store"
import "./index.css"
import App from "./App.tsx"

axios.defaults.baseURL = API_BASE_URL

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
      <Toaster />
    </Provider>
  </StrictMode>
)
