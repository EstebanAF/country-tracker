import { Text, TouchableOpacity, View } from 'react-native'
import Screen from '../../components/Screen'
import { useSettings } from '../../components/SettingsContext'

export default function Settings() {
  const { mapShape, setMapShape, showFlags, setShowFlags } = useSettings()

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
      </View>
    </Screen>
  )
}
