const TVMAZE_BASE = 'https://api.tvmaze.com'

export async function fetchShow(id: string) {
  const res = await fetch(`${TVMAZE_BASE}/shows/${id}`)
  if (!res.ok) throw new Error(`TVmaze status ${res.status}`)
  return res.json()
}

export async function search(query: string) {
  const res = await fetch(`${TVMAZE_BASE}/search/shows?q=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error(`TVmaze status ${res.status}`)
  return res.json()
}

export default { fetchShow, search }
