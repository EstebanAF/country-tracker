import { COUNTRY_COORDINATES } from './countrys'

export function inferCountryFromCoords(latitude, longitude) {
  let nearest = null
  let nearestKey = null
  let nearestDist = Number.POSITIVE_INFINITY
  for (const key of Object.keys(COUNTRY_COORDINATES)) {
    const c = COUNTRY_COORDINATES[key]
    const dLat = c.latitude - latitude
    const dLon = c.longitude - longitude
    const dist = dLat * dLat + dLon * dLon
    if (dist < nearestDist) {
      nearestDist = dist
      nearest = c
      nearestKey = key
    }
  }
  if (!nearest) return null
  return { slug: nearestKey, meta: nearest }
}

export function buildNameLowerToSlugMap() {
  const map = new Map()
  for (const [slug, v] of Object.entries(COUNTRY_COORDINATES)) {
    const nameLower = (v.name || '').toLowerCase()
    if (nameLower) map.set(nameLower, slug)
  }
  return map
}

