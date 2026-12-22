import { Toaster } from '@/components/ui/sonner'
import { useTheme } from './theme-context'

/** The toast host, following the current app theme. Mount once, inside ThemeProvider. */
export function ThemedToaster() {
  const { theme } = useTheme()
  return <Toaster theme={theme} position="top-right" />
}
