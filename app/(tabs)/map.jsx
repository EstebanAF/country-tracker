import { View } from 'react-native'
import Screen from '../../components/Screen'
import MapInteractive from '../../components/MapDinamic'

export default function Map() {
  return (
    <Screen>
      <View className="flex-1 w-full h-full justify-center items-center">
        <MapInteractive listCountries={['colombia', 'argentina', 'brazil', 'chile']} />
      </View>
    </Screen>
  )
}
