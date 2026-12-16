import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { createAudioPractice } from './audio-practice/composition'
import { ThemeProvider } from './theme/adapters/ui/ThemeProvider'
import { createTheme } from './theme/composition'

const audioPractice = createAudioPractice()
const theme = createTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider useCases={theme}>
      <BrowserRouter>
        <App audioPractice={audioPractice} />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
