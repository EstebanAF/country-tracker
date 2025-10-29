import { Stack } from 'expo-router'
import '../global.css'
import { SettingsProvider, useSettings } from '../components/SettingsContext'
import { AuthProvider, useAuth } from '../components/AuthContext'
import { VisitsProvider } from '../components/VisitsContext'
import { Platform } from 'react-native'
import Constants from 'expo-constants'
import { useEffect } from 'react'
import { registerDailyTaskAsync, unregisterDailyTaskAsync } from '../constants/background'

function TaskRegistrar() {
  const { userId, isAuthenticated, hydrated } = useAuth()
  const { backgroundTracking } = useSettings()
  useEffect(() => {
    if (!hydrated) return
    ;(async () => {
      const isSupportedPlatform = Platform.OS === 'ios' || Platform.OS === 'android'
      const isExpoGo = Constants?.appOwnership === 'expo'
      if (isAuthenticated && backgroundTracking && isSupportedPlatform && !isExpoGo) {
        try {
          await registerDailyTaskAsync({ user_id: userId })
        } catch (_) {
          // best-effort; ignore registration errors in dev/Go
        }
      } else {
        try {
          await unregisterDailyTaskAsync()
        } catch (_) {}
      }
    })()
  }, [hydrated, isAuthenticated, backgroundTracking, userId])
  return null
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <VisitsProvider>
          <TaskRegistrar />
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </VisitsProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}
