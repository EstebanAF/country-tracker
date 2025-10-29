import * as Location from 'expo-location'
import Constants from 'expo-constants'
import { Platform } from 'react-native'

export async function ensureLocationPermissionsAsync() {
  const fg = await Location.requestForegroundPermissionsAsync()
  if (fg.status !== 'granted') throw new Error('Foreground location permission denied')

  const isExpoGo = Constants?.appOwnership === 'expo'
  // Background permission requires a custom/dev build; skip on Expo Go
  if (!isExpoGo) {
    try {
      await Location.requestBackgroundPermissionsAsync()
    } catch (_) {
      // Ignore; foreground is enough for current location
    }
  }
  return true
}

export async function getCurrentPositionAsync() {
  try {
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced
    })
    return coords
  } catch (_) {
    const last = await Location.getLastKnownPositionAsync().catch(() => null)
    if (last?.coords) return last.coords
    throw new Error('Location unavailable')
  }
}
