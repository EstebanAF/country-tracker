import { View } from 'react-native'
import Screen from '../../components/Screen'
import MapInteractive from '../../components/MapDinamic'
import { useVisits } from '../../components/VisitsContext'
export default function Map() {
  const { countriesVisitedSlugs } = useVisits()

  return (
    <Screen>
      <View className="flex-1 w-full h-full justify-center items-center">
        <MapInteractive listCountries={countriesVisitedSlugs} />
      </View>
    </Screen>
  )
}
