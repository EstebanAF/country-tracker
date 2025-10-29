import { useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Link, router } from 'expo-router'
import Screen from '../../components/Screen'
import { useAuth } from '../../components/AuthContext'

export default function Register() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const { register } = useAuth()

  const onSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      await register({ name, username, password })
      router.replace('/(tabs)')
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Screen>
      <View className="px-4 py-6 gap-4">
        <Text className="text-3xl font-bold">Register</Text>
        {!!error && <Text className="text-red-600">{error}</Text>}
        <TextInput
          className="bg-white px-4 py-3 rounded-lg border border-gray-300"
          placeholder="Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="none"
        />
        <TextInput
          className="bg-white px-4 py-3 rounded-lg border border-gray-300"
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <TextInput
          className="bg-white px-4 py-3 rounded-lg border border-gray-300"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity
          className={`px-4 py-3 rounded-lg ${loading ? 'bg-gray-400' : 'bg-blue-600'}`}
          onPress={onSubmit}
          disabled={loading}>
          <Text className="text-white text-center font-semibold">
            {loading ? 'Loading...' : 'Register'}
          </Text>
        </TouchableOpacity>
        <Link href="/(auth)/login">
          <Text className="text-blue-600">Already have an account? Login</Text>
        </Link>
      </View>
    </Screen>
  )
}
