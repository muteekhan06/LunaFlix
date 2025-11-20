/**
 * Simple in-memory watchlist store for demo/local mode.
 * Production should use Supabase table instead.
 */
type Item = { id: string; user_id?: string; movie_id: string }
const store: Record<string, Item[]> = {}

export function getWatchlist(userId: string) {
  return store[userId] ?? []
}

export function addToWatchlist(userId: string, movieId: string) {
  const list = store[userId] ?? []
  if (!list.find(i => i.movie_id === movieId)) {
    list.push({ id: `${Date.now()}-${Math.random()}`, user_id: userId, movie_id: movieId })
  }
  store[userId] = list
  return list
}

export function removeFromWatchlist(userId: string, movieId: string) {
  const list = (store[userId] ?? []).filter(i => i.movie_id !== movieId)
  store[userId] = list
  return list
}

export default { getWatchlist, addToWatchlist, removeFromWatchlist }
