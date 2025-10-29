import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs'
import { Redirect } from 'expo-router'
import { useAuth } from '../../components/AuthContext'

export default function TabLayout() {
  const { isAuthenticated, hydrated } = useAuth()
  if (!hydrated) return null
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Label>Home</Label>
        <Icon sf="house.fill" drawable="custom_android_drawable" color="black" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="map">
        <Icon sf="map" drawable="custom_map_drawable" color="black" />
        <Label>Map</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <Icon sf="gear" drawable="custom_settings_drawable" />
        <Label>Settings</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
