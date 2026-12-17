import { useEffect, useRef, useState } from 'react'
import { GRANNY_FRONT, loadVideo, pickWaitingDance } from '../lib/granny'

// 待っている間、ばあちゃんが踊り続ける。1 本踊り終わるたびに、別の踊りをえらんで続ける
// どの踊りも最初と最後が正面の画像と同じ形なので、つなぎ目で止まった画像を挟んでも跳ばない
// 動きを減らす設定や、自動再生できない端末では、正面の画像のまま
export function WaitingDance({ className = '' }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const element = videoRef.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stopped = false

    const next = async () => {
      // 次の動画を読み込む間は、正面の画像を見せておく（動画の中身が空になって消えるのを防ぐ）
      setPlaying(false)
      const src = await loadVideo(pickWaitingDance())
      if (stopped || !src) return
      element.src = src
      try {
        await element.play()
        if (!stopped) setPlaying(true)
      } catch {
        // 再生できなければ正面の画像のまま
      }
    }

    element.addEventListener('ended', next)
    void next()
    return () => {
      stopped = true
      element.removeEventListener('ended', next)
      element.pause()
    }
  }, [])

  return (
    <div className={`relative aspect-square ${className}`}>
      <img
        src={GRANNY_FRONT}
        alt="こづゆばあちゃんが踊りながら待っている"
        className={`h-full w-full object-contain ${playing ? 'invisible' : ''}`}
      />
      {/* 動画の背景は白。multiply で重ねると白が消えて、後ろの色が見える */}
      <video
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        aria-hidden
        className={`absolute inset-0 h-full w-full object-contain mix-blend-multiply ${playing ? '' : 'opacity-0'}`}
      />
    </div>
  )
}
