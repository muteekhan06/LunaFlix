"use client"
import React, { useEffect, useRef } from 'react'
import Hls from 'hls.js'

export default function VideoPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (Hls.isSupported() && src && src.endsWith('.m3u8')) {
      const hls = new Hls()
      hls.loadSource(src)
      hls.attachMedia(video)
      return () => hls.destroy()
    }
    // fallback for direct mp4
    video.src = src
  }, [src])

  return (
    <div className="w-full bg-black">
      <video ref={videoRef} controls className="w-full h-auto" />
    </div>
  )
}
