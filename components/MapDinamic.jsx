import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import MapView, { Marker } from 'react-native-maps'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { COUNTRY_COORDINATES } from '../constants/countrys'
import Constants from 'expo-constants'
import { useSettings } from './SettingsContext'

const AnimatedMap = Animated.createAnimatedComponent(MapView)

export default function MapDinamic({ listCountries }) {
  const { mapShape, showFlags } = useSettings()
  const scale = useSharedValue(1)
  const mapRef = useRef(null)
  const [countryInput, setCountryInput] = useState('')

  const [selectedCountries, setSelectedCountries] = useState([])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(scale.value) }]
  }))

  useEffect(() => {
    if (listCountries.length > 0) {
      const countries = listCountries.map((country) => country.toLowerCase().trim())
      setSelectedCountries(countries)
    } else {
      setSelectedCountries([])
    }
  }, [listCountries])

  const zoomIn = () => {
    if (mapRef.current) {
      mapRef.current.getCamera().then((camera) => {
        mapRef.current.setCamera({
          ...camera,
          zoom: camera.zoom + 1
        })
      })
    }
  }

  const zoomOut = () => {
    if (mapRef.current) {
      mapRef.current.getCamera().then((camera) => {
        mapRef.current.setCamera({
          ...camera,
          zoom: Math.max(camera.zoom - 1, 1)
        })
      })
    }
  }

  const goToCountry = async (targetCountry) => {
    const countryValue = (targetCountry || countryInput).toLowerCase().trim()
    const countryCoords = COUNTRY_COORDINATES[countryValue]

    if (countryCoords && mapRef.current) {
      try {
        const camera = await mapRef.current.getCamera()
        mapRef.current.animateCamera?.({
          ...camera,
          center: {
            latitude: countryCoords.latitude,
            longitude: countryCoords.longitude
          },
          zoom: 5
        })
        setCountryInput('')
      } catch (e) {
        console.log('Error moving to country:', e)
      }
    } else {
      console.log('No se encontraron coordenadas para el país:', countryValue)
    }
  }

  const shapeStyle = useMemo(() => {
    if (mapShape === 'circle') {
      return {
        width: 320,
        height: 320,
        borderRadius: 160,
        borderWidth: 2
      }
    }
    return {
      width: 340,
      height: 340,
      borderRadius: 24,
      borderWidth: 2
    }
  }, [mapShape])

  return (
    <View
      className="w-full h-full justify-start items-center mt-10"
      style={{ paddingBottom: Constants?.platform?.ios ? 150 : 0 }}>
      <Text className="text-2xl font-bold text-center">Your countries Visited</Text>
      <Animated.View
        className={`overflow-hidden border-blue-600 shadow-xl shadow-black/50 mt-10 ${
          mapShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
        }`}
        style={[shapeStyle, animatedStyle]}>
        <AnimatedMap
          ref={mapRef}
          style={{ flex: 1 }}
          initialRegion={{
            latitude: 0,
            longitude: 0,
            latitudeDelta: 60,
            longitudeDelta: 60
          }}
          onRegionChange={() => (scale.value = 1.1)}
          onRegionChangeComplete={() => (scale.value = 1)}>
          {showFlags &&
            selectedCountries.map((country) => {
              const coords = COUNTRY_COORDINATES[country]
              if (!coords) return null
              return (
                <Marker
                  key={country}
                  coordinate={{ latitude: coords.latitude, longitude: coords.longitude }}
                  title={coords.name}>
                  <Image
                    source={{ uri: coords.flag }}
                    style={{ width: 30, height: 20, borderRadius: 3 }}
                  />
                </Marker>
              )
            })}
        </AnimatedMap>
      </Animated.View>

      <View className="mt-10 w-11/12 items-center">
        <View className="flex-row mb-2 w-full">
          <TextInput
            className="flex-1 bg-white px-4 py-2 rounded-lg border border-gray-300 mr-2"
            placeholder="Enter country name"
            value={countryInput}
            onChangeText={setCountryInput}
            onSubmitEditing={() => goToCountry(countryInput)}
            placeholderTextColor="#888"
          />
          <TouchableOpacity
            className="bg-blue-600 px-5 py-2 rounded-lg justify-center"
            onPress={() => goToCountry(countryInput)}>
            <Text className="text-white font-bold">Find Country</Text>
          </TouchableOpacity>
        </View>

        <Text className="text-lg font-bold text-center my-4 ">Your countries Visited: </Text>
        <ScrollView>
          <View className="flex-row flex-wrap justify-center mb-2 gap-1">
            {selectedCountries.map((country) => {
              const coords = COUNTRY_COORDINATES[country]
              const label = coords?.name ?? country
              return (
                <TouchableOpacity
                  key={country}
                  className="flex-row bg-blue-600 px-3 py-1.5 rounded-full items-center mr-1 mb-1"
                  onPress={() => goToCountry(country)}>
                  <Text className="text-white text-xs mr-1">{label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  )
}
