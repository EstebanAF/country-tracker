import { Text, TouchableOpacity, View } from 'react-native'
import Screen from '../../components/Screen'
import { useSettings } from '../../components/SettingsContext'
import { useAuth } from '../../components/AuthContext'
import { ensureLocationPermissionsAsync } from '../../constants/location'
import { router } from 'expo-router'

export default function Settings() {
  const {
    mapShape,
    setMapShape,
    showFlags,
    setShowFlags,
    backgroundTracking,
    setBackgroundTracking
  } = useSettings()
  const { isAuthenticated, logout } = useAuth()

  const isCircle = mapShape === 'circle'

  return (
    <Screen>
      <View className="px-4 py-2 gap-6">
        <Text className="text-2xl font-bold">Settings</Text>

        <View>
          <Text className="text-lg font-semibold mb-2">Map shape</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              className={`px-4 py-2 rounded-lg ${isCircle ? 'bg-blue-600' : 'bg-gray-200'}`}
              onPress={() => setMapShape('circle')}>
              <Text className={isCircle ? 'text-white font-semibold' : 'text-black font-semibold'}>
                Circle
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`px-4 py-2 rounded-lg ${!isCircle ? 'bg-blue-600' : 'bg-gray-200'}`}
              onPress={() => setMapShape('rounded')}>
              <Text className={!isCircle ? 'text-white font-semibold' : 'text-black font-semibold'}>
                Rounded square
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View>
          <Text className="text-lg font-semibold mb-2">Flags</Text>
          <TouchableOpacity
            className={`px-4 py-2 rounded-lg ${showFlags ? 'bg-blue-600' : 'bg-gray-200'}`}
            onPress={() => setShowFlags(!showFlags)}>
            <Text className={showFlags ? 'text-white font-semibold' : 'text-black font-semibold'}>
              {showFlags ? 'Hide flags' : 'Show flags'}
            </Text>
          </TouchableOpacity>
        </View>

        <View>
          <Text className="text-lg font-semibold mb-2">Background tracking</Text>
          <TouchableOpacity
            disabled={!isAuthenticated}
            className={`px-4 py-2 rounded-lg ${backgroundTracking ? 'bg-blue-600' : 'bg-gray-200'} ${
              !isAuthenticated ? 'opacity-50' : ''
            }`}
            onPress={() => setBackgroundTracking(!backgroundTracking)}>
            <Text
              className={
                backgroundTracking ? 'text-white font-semibold' : 'text-black font-semibold'
              }>
              {backgroundTracking ? 'Disable daily tracking' : 'Enable daily tracking'}
            </Text>
          </TouchableOpacity>
          {!isAuthenticated && (
            <Text className="text-xs text-gray-600 mt-1">Login required to enable tracking.</Text>
          )}
        </View>

        <View>
          <Text className="text-lg font-semibold mb-2">Permissions</Text>
          <TouchableOpacity
            className="px-4 py-2 rounded-lg bg-blue-600"
            onPress={() => ensureLocationPermissionsAsync().catch(() => {})}>
            <Text className="text-white font-semibold">Ensure location permissions</Text>
          </TouchableOpacity>
        </View>

        {isAuthenticated && (
          <View>
            <Text className="text-lg font-semibold mb-2">Session</Text>
            <TouchableOpacity
              className="px-4 py-2 rounded-lg bg-gray-200"
              onPress={async () => {
                await logout()
                router.replace('/(auth)/login')
              }}>
              <Text className="font-semibold text-center">Logout</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Screen>
  )
}
