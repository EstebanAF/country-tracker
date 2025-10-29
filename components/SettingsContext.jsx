import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import * as SecureStore from 'expo-secure-store'

const SettingsContext = createContext(null)

const KEY_MAP_SHAPE = 'MAP_SHAPE'
const KEY_SHOW_FLAGS = 'SHOW_FLAGS'
const KEY_BG_TRACKING = 'BG_TRACKING'

export function SettingsProvider({ children }) {
  const [mapShape, setMapShape] = useState('circle') // 'circle' | 'rounded'
  const [showFlags, setShowFlags] = useState(true)
  const [backgroundTracking, setBackgroundTracking] = useState(true)

  useEffect(() => {
    ;(async () => {
      const [shape, flags, bg] = await Promise.all([
        SecureStore.getItemAsync(KEY_MAP_SHAPE),
        SecureStore.getItemAsync(KEY_SHOW_FLAGS),
        SecureStore.getItemAsync(KEY_BG_TRACKING)
      ])
      if (shape === 'circle' || shape === 'rounded') setMapShape(shape)
      if (flags != null) setShowFlags(flags === '1')
      if (bg != null) setBackgroundTracking(bg === '1')
    })()
  }, [])

  useEffect(() => {
    SecureStore.setItemAsync(KEY_MAP_SHAPE, mapShape).catch(() => {})
  }, [mapShape])
  useEffect(() => {
    SecureStore.setItemAsync(KEY_SHOW_FLAGS, showFlags ? '1' : '0').catch(() => {})
  }, [showFlags])
  useEffect(() => {
    SecureStore.setItemAsync(KEY_BG_TRACKING, backgroundTracking ? '1' : '0').catch(() => {})
  }, [backgroundTracking])

  const value = useMemo(
    () => ({
      mapShape,
      setMapShape,
      showFlags,
      setShowFlags,
      backgroundTracking,
      setBackgroundTracking
    }),
    [mapShape, showFlags, backgroundTracking]
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
