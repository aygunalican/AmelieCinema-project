import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App'
import { LangProvider } from './store/LangContext'
import { store } from './store'
import './assets/sass/_theme.scss'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <LangProvider>
        <App />
      </LangProvider>
    </Provider>
  </StrictMode>,
)