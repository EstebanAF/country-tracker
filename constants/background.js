import * as BackgroundFetch from 'expo-background-fetch'
import * as TaskManager from 'expo-task-manager'
import { getCurrentPositionAsync, ensureLocationPermissionsAsync } from './location'
import { api } from './api'
import { COUNTRY_COORDINATES } from './countrys'

export const TASK_DAILY_LOCATION = 'TASK_DAILY_LOCATION'

// Best-effort country resolution by nearest predefined coordinate
function inferCountryFromCoords(latitude, longitude) {
  let nearest = null
  let nearestDist = Number.POSITIVE_INFINITY
  for (const key of Object.keys(COUNTRY_COORDINATES)) {
    const c = COUNTRY_COORDINATES[key]
    const dLat = c.latitude - latitude
    const dLon = c.longitude - longitude
    const dist = dLat * dLat + dLon * dLon
    if (dist < nearestDist) {
      nearestDist = dist
      nearest = c
    }
  }
  return nearest?.name || 'Unknown'
}

TaskManager.defineTask(TASK_DAILY_LOCATION, async ({ data, error }) => {
  try {
    await ensureLocationPermissionsAsync()
    const coords = await getCurrentPositionAsync()
    const now = new Date()
    const date = now.toISOString().slice(0, 10) // YYYY-MM-DD
    const country = inferCountryFromCoords(coords.latitude, coords.longitude)

    // Require user_id passed via task options (set in register)
    const user_id = data?.user_id || data?.userId
    if (!user_id) return BackgroundFetch.BackgroundFetchResult.NoData

    await api.addCountry({
      token: undefined,
      user_id,
      date,
      country,
      latitude: coords.latitude,
      longitude: coords.longitude
    })
    return BackgroundFetch.BackgroundFetchResult.NewData
  } catch (e) {
    return BackgroundFetch.BackgroundFetchResult.Failed
  }
})

export async function registerDailyTaskAsync({ user_id }) {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_DAILY_LOCATION)
  if (!isRegistered) {
    await BackgroundFetch.registerTaskAsync(TASK_DAILY_LOCATION, {
      minimumInterval: 60 * 60 * 24, // daily
      stopOnTerminate: false,
      startOnBoot: true,
      taskData: { user_id }
    })
  }
}

export async function unregisterDailyTaskAsync() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(TASK_DAILY_LOCATION)
  if (isRegistered) {
    await BackgroundFetch.unregisterTaskAsync(TASK_DAILY_LOCATION)
  }
}

