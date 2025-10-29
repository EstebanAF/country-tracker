import { useState } from 'react'
import { Text, TextInput, TouchableOpacity, View } from 'react-native'
import { Link, router } from 'expo-router'
import Screen from '../../components/Screen'
import { useAuth } from '../../components/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      await login({ username, password })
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
        <Text className="text-3xl font-bold">Login</Text>
        {!!error && <Text className="text-red-600">{error}</Text>}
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
            {loading ? 'Loading...' : 'Login'}
          </Text>
        </TouchableOpacity>
        <Link href="/(auth)/register">
          <Text className="text-blue-600">Create account</Text>
        </Link>
      </View>
    </Screen>
  )
}

