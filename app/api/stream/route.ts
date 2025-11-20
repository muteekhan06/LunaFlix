import { NextResponse } from 'next/server'
import FallbackEngine from '../../../lib/fallback/FallbackEngine'
import Archive from '../../../lib/streams/archive'
import YouTube from '../../../lib/streams/youtube'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const title = url.searchParams.get('title') || url.searchParams.get('q') || ''
  if (!title) return NextResponse.json({ error: 'missing title' }, { status: 400 })

  const sources = [
    {
      name: 'archive',
      fetch: async () => ({ provider: 'archive', data: await Archive.findArchiveStreams(title) })
    },
    {
      name: 'youtube',
      fetch: async () => ({ provider: 'youtube', data: await YouTube.findYouTubeStreams(title) })
    }
    // Additional sources (pluto, tubi RSS) can be added here
  ]

  try {
    const res = await FallbackEngine.get(sources)
    const { provider, data } = res as any
    // Normalize streams into unified array
    const streams = (data || []).map((s: any) => {
      if (provider === 'youtube') return { source: 'youtube', id: s.url, url: `https://www.youtube.com/watch?v=${s.url}`, quality: s.quality, title: s.title }
      return { source: s.source || provider, url: s.url, quality: s.quality || 'unknown', title: s.title }
    })
    return NextResponse.json({ streams })
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 502 })
  }
}
