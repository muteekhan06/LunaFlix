const OMDB_KEY = process.env.OMDB_API_KEY || process.env.NEXT_PUBLIC_OMDB_KEY
const OMDB_BASE = 'http://www.omdbapi.com/'

export async function fetchById(id: string) {
  if (!OMDB_KEY) throw new Error('OMDb key missing')
  const res = await fetch(`${OMDB_BASE}?i=${encodeURIComponent(id)}&apikey=${OMDB_KEY}`)
  if (!res.ok) throw new Error(`OMDb status ${res.status}`)
  return res.json()
}

export async function search(query: string) {
  if (!OMDB_KEY) throw new Error('OMDb key missing')
  const res = await fetch(`${OMDB_BASE}?s=${encodeURIComponent(query)}&apikey=${OMDB_KEY}`)
  if (!res.ok) throw new Error(`OMDb status ${res.status}`)
  return res.json()
}

export default { fetchById, search }
