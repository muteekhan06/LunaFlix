'use client'
import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'

type Props = { params: { type: string; id: string } }

interface StreamSource {
  source: string
  url: string
  quality?: string
}

export default function WatchPage({ params }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const hlsRef = useRef<Hls | null>(null)
  const { type, id } = params
  
  const [streams, setStreams] = useState<StreamSource[]>([])
  const [selectedStream, setSelectedStream] = useState<StreamSource | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [metadata, setMetadata] = useState<any>(null)

  // Fetch metadata to get the title
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const res = await fetch(`/api/metadata?type=${type}&id=${id}`)
        if (res.ok) {
          const data = await res.json()
          setMetadata(data)
        }
      } catch (err) {
        console.error('Failed to fetch metadata:', err)
      }
    }
    fetchMetadata()
  }, [type, id])

  // Fetch available streams
  useEffect(() => {
    const fetchStreams = async () => {
      if (!metadata?.title) return

      setLoading(true)
      setError(null)
      
      try {
        const title = encodeURIComponent(metadata.title)
        const res = await fetch(`/api/stream?title=${title}`)
        
        if (!res.ok) {
          throw new Error('Failed to fetch streams')
        }

        const data = await res.json()
        
        if (data.streams && data.streams.length > 0) {
          setStreams(data.streams)
          setSelectedStream(data.streams[0])
        } else {
          setError('No streams available for this title')
        }
      } catch (err) {
        console.error('Stream fetch error:', err)
        setError('Failed to load streams. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    if (metadata) {
      fetchStreams()
    }
  }, [metadata])

  // Initialize HLS player
  useEffect(() => {
    if (!selectedStream || !videoRef.current) return

    const video = videoRef.current

    // For YouTube streams, use iframe instead
    if (selectedStream.source === 'YouTube') {
      // YouTube handling would go here
      return
    }

    // For HLS streams
    if (selectedStream.url.includes('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
        })
        
        hls.loadSource(selectedStream.url)
        hls.attachMedia(video)
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          video.play().catch(err => console.error('Autoplay prevented:', err))
        })

        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS Error:', data)
          if (data.fatal) {
            setError('Failed to load video stream')
          }
        })

        hlsRef.current = hls

        return () => {
          hls.destroy()
        }
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        video.src = selectedStream.url
        video.play().catch(err => console.error('Autoplay prevented:', err))
      }
    } else {
      // For direct MP4 or other formats
      video.src = selectedStream.url
      video.play().catch(err => console.error('Autoplay prevented:', err))
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [selectedStream])

  if (loading && !metadata) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Back button */}
        <button 
          onClick={() => window.history.back()}
          className="mb-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
        >
          ← Back
        </button>

        {/* Video player */}
        <div className="bg-black rounded-lg overflow-hidden shadow-2xl">
          {selectedStream?.source === 'YouTube' ? (
            <iframe
              className="w-full aspect-video"
              src={`https://www.youtube.com/embed/${selectedStream.url}?autoplay=1`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              ref={videoRef}
              controls
              className="w-full aspect-video bg-black"
              poster={metadata?.backdrop_path ? `https://image.tmdb.org/t/p/original${metadata.backdrop_path}` : undefined}
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>

        {/* Metadata */}
        {metadata && (
          <div className="mt-6 text-white">
            <h1 className="text-3xl font-bold mb-2">{metadata.title}</h1>
            {metadata.overview && (
              <p className="text-gray-300 mb-4">{metadata.overview}</p>
            )}
            {metadata.release_date && (
              <p className="text-gray-400">Release Date: {metadata.release_date}</p>
            )}
            {metadata.vote_average && (
              <p className="text-gray-400">Rating: {metadata.vote_average}/10</p>
            )}
          </div>
        )}

        {/* Stream selector */}
        {streams.length > 1 && (
          <div className="mt-6">
            <h3 className="text-white font-semibold mb-3">Available Streams:</h3>
            <div className="flex flex-wrap gap-2">
              {streams.map((stream, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedStream(stream)}
                  className={`px-4 py-2 rounded-lg transition ${
                    selectedStream === stream
                      ? 'bg-[#00D4FF] text-black'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {stream.source} {stream.quality ? `(${stream.quality})` : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="mt-6 text-center text-gray-400">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#00D4FF]"></div>
            <p className="mt-2">Loading streams...</p>
          </div>
        )}
      </div>
    </main>
  )
}
