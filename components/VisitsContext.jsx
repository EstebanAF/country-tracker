import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../constants/api'
import { useAuth } from './AuthContext'
import { COUNTRY_COORDINATES } from '../constants/countrys'

const VisitsContext = createContext(null)

function buildNameLowerToSlugMap() {
  const map = new Map()
  for (const [slug, v] of Object.entries(COUNTRY_COORDINATES)) {
    const nameLower = (v.name || '').toLowerCase()
    if (nameLower) map.set(nameLower, slug)
  }
  return map
}

export function VisitsProvider({ children }) {
  const { isAuthenticated, userId } = useAuth()
  const [visits, setVisits] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const nameLowerToSlug = useMemo(() => buildNameLowerToSlugMap(), [])

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setVisits([])
      return
    }
    setLoading(true)
    setError('')
    try {
      const data = await api.getCountries({ token: undefined, user_id: userId })
      setVisits(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, userId])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addVisit = useCallback(
    async ({ countryName, latitude, longitude, date }) => {
      if (!isAuthenticated) return
      await api.addCountry({
        token: undefined,
        user_id: userId,
        date,
        country: countryName,
        latitude,
        longitude
      })
      setVisits((prev) => [{ date, country: countryName, latitude, longitude }, ...prev])
    },
    [isAuthenticated, userId]
  )

  const countriesVisitedSlugs = useMemo(() => {
    const set = new Set()
    for (const v of visits) {
      const lower = (v.country || '').toLowerCase()
      set.add(nameLowerToSlug.get(lower) || lower)
    }
    return Array.from(set)
  }, [visits, nameLowerToSlug])

  const value = useMemo(
    () => ({ visits, loading, error, refresh, addVisit, countriesVisitedSlugs }),
    [visits, loading, error, refresh, addVisit, countriesVisitedSlugs]
  )

  return <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>
}

export function useVisits() {
  const ctx = useContext(VisitsContext)
  if (!ctx) throw new Error('useVisits must be used within VisitsProvider')
  return ctx
}

