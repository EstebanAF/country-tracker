import { Text, TouchableOpacity, View, Image, TextInput, ScrollView } from 'react-native'
import Screen from '../../components/Screen'
import '../../global.css'
import { useAuth } from '../../components/AuthContext'
import { ensureLocationPermissionsAsync, getCurrentPositionAsync } from '../../constants/location'
import { useEffect, useMemo, useState } from 'react'
import { useVisits } from '../../components/VisitsContext'
import { COUNTRY_COORDINATES } from '../../constants/countrys'
import { inferCountryFromCoords } from '../../constants/country-utils'

function HomeHeader({ isAuthenticated, name, username }) {
  return (
    <View className="items-center mt-1 mb-2">
      <Text className="text-4xl font-extrabold text-blue-700">Country Tracker</Text>
      {isAuthenticated && (
        <Text className="text-base text-gray-700 mt-1">
          Welcome {name || username}, keep exploring the world!
        </Text>
      )}
    </View>
  )
}

function ProgressSection({ visitedUniqueCount, totalCountries, progressPct }) {
  return (
    <View>
      <Text className="text-center text-gray-700">
        Complete all flags: {visitedUniqueCount}/{totalCountries}
      </Text>
      <View className="w-full h-3 bg-gray-200 rounded-full mt-1">
        <View style={{ width: `${progressPct}%` }} className="h-3 bg-blue-600 rounded-full" />
      </View>
    </View>
  )
}

function CurrentLocationCard({ current, locating, canAddToday, onRefresh, onAddToday, adding }) {
  return (
    <View className="mt-3 p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-lg font-semibold">Current location</Text>
        <TouchableOpacity
          className={`px-3 py-1.5 rounded-lg ${locating ? 'bg-gray-300' : 'bg-blue-600'}`}
          onPress={onRefresh}
          disabled={locating}>
          <Text className="text-white font-semibold">{locating ? 'Locating…' : 'Refresh'}</Text>
        </TouchableOpacity>
      </View>
      {current ? (
        <View className="flex-row items-center gap-2">
          {current.meta?.flag ? (
            <Image
              source={{ uri: current.meta.flag }}
              style={{ width: 32, height: 20, borderRadius: 2 }}
            />
          ) : null}
          <Text className="text-base">You are in {current.meta?.name}</Text>
        </View>
      ) : (
        <Text className="text-gray-600">
          {locating ? 'Detecting location…' : 'Location unavailable'}
        </Text>
      )}
      {canAddToday && (
        <TouchableOpacity
          disabled={adding}
          className={`mt-3 px-4 py-2 rounded-lg ${adding ? 'bg-gray-400' : 'bg-blue-600'}`}
          onPress={onAddToday}>
          <Text className="text-white font-semibold text-center">Add today</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

function AddVisitForm({
  dateStr,
  setDateStr,
  query,
  setQuery,
  countryEntries,
  nameLowerToSlug,
  adding,
  onAdd
}) {
  return (
    <View className="mt-4 p-4 rounded-2xl bg-white border border-gray-200 shadow-sm">
      <Text className="text-lg font-semibold mb-2">Add a country</Text>
      <View className="flex-row items-center gap-2 mb-2">
        <TextInput
          value={dateStr}
          onChangeText={setDateStr}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#888"
          className="w-40 bg-white px-3 py-2 rounded-lg border border-gray-300"
        />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Type country name"
          placeholderTextColor="#888"
          className="flex-1 bg-white px-3 py-2 rounded-lg border border-gray-300"
        />
        <TouchableOpacity
          disabled={adding}
          className={`px-4 py-2 rounded-lg ${adding ? 'bg-gray-400' : 'bg-blue-600'}`}
          onPress={onAdd}>
          <Text className="text-white font-semibold">Add</Text>
        </TouchableOpacity>
      </View>
      {query.trim().length > 0 && (
        <View className="mt-1 bg-white rounded-lg border border-gray-200">
          {countryEntries
            .filter((e) => e.nameLower.includes(query.trim().toLowerCase()))
            .slice(0, 6)
            .map((e) => (
              <TouchableOpacity key={e.slug} className="px-4 py-2" onPress={() => setQuery(e.name)}>
                <Text>{e.name}</Text>
              </TouchableOpacity>
            ))}
        </View>
      )}
    </View>
  )
}

function VisitsByDay({ loading, groupedByDate, nameLowerToSlug }) {
  return (
    <View className="mt-4">
      <Text className="text-lg font-semibold mb-2">Visited by day</Text>
      {loading ? (
        <Text>Loading…</Text>
      ) : groupedByDate.length === 0 ? (
        <Text>No visits yet</Text>
      ) : (
        <View>
          {groupedByDate.map((group) => (
            <View key={group.date} className="mb-3">
              <Text className="font-semibold mb-1">{group.date}</Text>
              <View className="flex-row flex-wrap gap-2">
                {group.items.map((v, idx) => {
                  const lower = (v.country || '').toLowerCase()
                  const slug = nameLowerToSlug.get(lower) || lower
                  const meta = COUNTRY_COORDINATES[slug]
                  return (
                    <View key={`${group.date}-${idx}`} className="flex-row items-center gap-2">
                      {meta?.flag ? (
                        <Image
                          source={{ uri: meta.flag }}
                          style={{ width: 24, height: 16, borderRadius: 2 }}
                        />
                      ) : null}
                      <Text>{meta?.name || v.country}</Text>
                    </View>
                  )
                })}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}
export default function Index() {
  const { name, username, isAuthenticated } = useAuth()
  const { visits, loading, addVisit } = useVisits()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [current, setCurrent] = useState(null)
  const [locating, setLocating] = useState(false)
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10))

  // visits come from global store

  const resolveLocation = async () => {
    setLocating(true)
    try {
      await ensureLocationPermissionsAsync()
      // Try immediate; if it hangs, rely on timeout cancellation by OS
      let coords = null
      try {
        coords = await getCurrentPositionAsync()
      } catch (_e) {}
      if (!coords) {
        // Fallback to last known if available (wrapped via Location.getLastKnownPositionAsync inside getCurrentPositionAsync upstream is not available here)
        // Keep current as-is if still unavailable
      }
      if (coords) {
        const info = inferCountryFromCoords(coords.latitude, coords.longitude)
        if (info) setCurrent({ ...info, latitude: coords.latitude, longitude: coords.longitude })
      }
    } finally {
      setLocating(false)
    }
  }

  useEffect(() => {
    resolveLocation()
  }, [])

  const totalCountries = useMemo(() => Object.keys(COUNTRY_COORDINATES).length, [])
  const countryEntries = useMemo(
    () =>
      Object.entries(COUNTRY_COORDINATES).map(([slug, v]) => ({
        slug,
        ...v,
        nameLower: (v.name || '').toLowerCase()
      })),
    []
  )
  const nameLowerToSlug = useMemo(() => {
    const map = new Map()
    for (const e of countryEntries) map.set(e.nameLower, e.slug)
    return map
  }, [countryEntries])
  const visitedUniqueCount = useMemo(() => {
    const set = new Set(
      visits.map((v) => {
        const lower = (v.country || '').toLowerCase()
        return nameLowerToSlug.get(lower) || lower
      })
    )
    return set.size
  }, [visits, nameLowerToSlug])
  const progressPct =
    totalCountries > 0 ? Math.min(100, Math.round((visitedUniqueCount / totalCountries) * 100)) : 0

  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const hasTodayEntry = useMemo(
    () => visits.some((v) => (v.date || '').slice(0, 10) === today),
    [visits, today]
  )

  const groupedByDate = useMemo(() => {
    const byDate = new Map()
    for (const v of visits) {
      const d = (v.date || '').slice(0, 10)
      if (!byDate.has(d)) byDate.set(d, [])
      byDate.get(d).push(v)
    }
    const dates = Array.from(byDate.keys()).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
    // Dedupe countries per day (first occurrence kept)
    return dates.map((d) => {
      const seen = new Set()
      const items = []
      for (const v of byDate.get(d)) {
        const lower = (v.country || '').toLowerCase()
        if (seen.has(lower)) continue
        seen.add(lower)
        items.push(v)
      }
      return { date: d, items }
    })
  }, [visits])

  return (
    <Screen>
      <ScrollView className="px-4 py-4" contentContainerStyle={{ gap: 12 }}>
        <HomeHeader isAuthenticated={isAuthenticated} name={name} username={username} />
        <ProgressSection
          visitedUniqueCount={visitedUniqueCount}
          totalCountries={totalCountries}
          progressPct={progressPct}
        />
        <CurrentLocationCard
          current={current}
          locating={locating}
          canAddToday={Boolean(isAuthenticated && current && !hasTodayEntry)}
          onRefresh={resolveLocation}
          onAddToday={async () => {
            setAdding(true)
            try {
              await addVisit({
                countryName: current.meta.name,
                latitude: current.latitude,
                longitude: current.longitude,
                date: today
              })
            } finally {
              setAdding(false)
            }
          }}
          adding={adding}
        />
        {isAuthenticated && (
          <AddVisitForm
            dateStr={dateStr}
            setDateStr={setDateStr}
            query={query}
            setQuery={setQuery}
            countryEntries={countryEntries}
            nameLowerToSlug={nameLowerToSlug}
            adding={adding}
            onAdd={async () => {
              const q = query.trim().toLowerCase()
              const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
              if (!q || !isValidDate) return
              const slug = nameLowerToSlug.get(q)
              const entry = slug ? countryEntries.find((e) => e.slug === slug) : null
              if (!entry) return
              setAdding(true)
              try {
                await addVisit({
                  countryName: entry.name,
                  latitude: entry.latitude,
                  longitude: entry.longitude,
                  date: dateStr
                })
                setQuery('')
              } finally {
                setAdding(false)
              }
            }}
          />
        )}
        {isAuthenticated && (
          <VisitsByDay
            loading={loading}
            groupedByDate={groupedByDate}
            nameLowerToSlug={nameLowerToSlug}
          />
        )}
      </ScrollView>
    </Screen>
  )
}
