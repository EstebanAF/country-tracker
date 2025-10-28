import React, { createContext, useContext, useMemo, useState } from 'react'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [mapShape, setMapShape] = useState('circle') // 'circle' | 'rounded'
  const [showFlags, setShowFlags] = useState(true)

  const value = useMemo(
    () => ({ mapShape, setMapShape, showFlags, setShowFlags }),
    [mapShape, showFlags]
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
