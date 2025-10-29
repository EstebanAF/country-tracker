import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as SecureStore from 'expo-secure-store'
import { api } from '../constants/api'

const KEY_USER_ID = 'USER_ID'
const KEY_USERNAME = 'USERNAME'
const KEY_NAME = 'NAME'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [userId, setUserId] = useState(null)
  const [username, setUsername] = useState(null)
  const [name, setName] = useState(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    ;(async () => {
      const [storedUserId, storedUsername, storedName] = await Promise.all([
        SecureStore.getItemAsync(KEY_USER_ID),
        SecureStore.getItemAsync(KEY_USERNAME),
        SecureStore.getItemAsync(KEY_NAME)
      ])
      if (storedUserId) setUserId(storedUserId)
      if (storedUsername) setUsername(storedUsername)
      if (storedName) setName(storedName)
      setHydrated(true)
    })()
  }, [])

  const login = useCallback(async ({ username, password }) => {
    const res = await api.login({ username, password })
    // Expecting API returns at least user_id; adapt if token provided later
    const uid = String(res.user_id ?? res.userId ?? res.id)
    setUserId(uid)
    setUsername(username)
    if (res.name) setName(res.name)
    await SecureStore.setItemAsync(KEY_USER_ID, uid)
    await SecureStore.setItemAsync(KEY_USERNAME, username)
    if (res.name) await SecureStore.setItemAsync(KEY_NAME, res.name)
    return uid
  }, [])

  const register = useCallback(async ({ name, username, password }) => {
    const res = await api.register({ name, username, password })
    const uid = String(res.user_id ?? res.userId ?? res.id)
    setUserId(uid)
    setUsername(username)
    setName(name)
    await SecureStore.setItemAsync(KEY_USER_ID, uid)
    await SecureStore.setItemAsync(KEY_USERNAME, username)
    await SecureStore.setItemAsync(KEY_NAME, name)
    return uid
  }, [])

  const logout = useCallback(async () => {
    setUserId(null)
    setUsername(null)
    setName(null)
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_USER_ID),
      SecureStore.deleteItemAsync(KEY_USERNAME),
      SecureStore.deleteItemAsync(KEY_NAME)
    ])
  }, [])

  const value = useMemo(
    () => ({
      userId,
      username,
      name,
      hydrated,
      isAuthenticated: !!userId,
      login,
      register,
      logout
    }),
    [userId, username, name, hydrated, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

