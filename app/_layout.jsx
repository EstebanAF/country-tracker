import { Stack } from 'expo-router'
import '../global.css'
import { SettingsProvider } from '../components/SettingsContext'

export default function RootLayout() {
  return (
    <SettingsProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </SettingsProvider>
  )
}
