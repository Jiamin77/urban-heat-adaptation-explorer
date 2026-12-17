const files = ['parks.geojson', 'zones.geojson', 'thermal_profiles.json', 'occupancy.json', 'interventions.json']

export async function loadParks() {
  const embedded = document.getElementById('demo-data')
  const datasets = embedded ? JSON.parse(embedded.textContent) : await Promise.all(files.map(async name => {
    const res = await fetch('./data/' + name, { credentials: 'omit' })
    if (!res.ok) throw new Error('Unable to load ' + name)
    return res.json()
  }))
  return joinParks(...datasets)
}

export function joinParks(parks, zones, thermal, occupancy, interventions) {
  return parks.features.map(({ properties, geometry }) => {
    const { id } = properties
    const parts = zones.features.filter(z => z.properties.parkId === id).map(z => {
      const matches = row => row.zone === z.properties.id
      const { visitors, minutes } = occupancy.find(matches)
      const { utci } = thermal.find(matches)
      return { ...z.properties, geometry: z.geometry, visitors, minutes, personMinutes: visitors * minutes, utci }
    })
    return {
      ...properties, geometry, zones: parts,
      peak: Math.max(...parts.map(z => z.utci)),
      total: parts.reduce((sum, z) => sum + z.personMinutes, 0),
      designs: interventions.filter(option => option.parkId === id)
    }
  })
}
