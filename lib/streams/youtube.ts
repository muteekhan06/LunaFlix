const YOUTUBE_KEY = process.env.YOUTUBE_API_KEY || process.env.NEXT_PUBLIC_YOUTUBE_API_KEY

export async function findYouTubeStreams(title: string) {
  if (!YOUTUBE_KEY) throw new Error('YouTube API key missing')
  const q = encodeURIComponent(title)
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=5&q=${q}&key=${YOUTUBE_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`youtube status ${res.status}`)
  const json = await res.json()
  const items = json.items || []
  const streams = items.map((it: any) => ({ source: 'youtube', url: it.id.videoId, quality: '1080p', title: it.snippet.title }))
  return streams
}

export default { findYouTubeStreams }
