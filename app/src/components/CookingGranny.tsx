import { useEffect, useRef, useState, type ReactNode } from 'react'
import { GRANNY_COOKING, GRANNY_FRONT, GRANNY_REACTIONS, loadVideo } from '../lib/granny'

// 1 本流し終えてから次を流すまでの間。止まっている時間も少しあると、ずっと動いているよりうるさくない
const REST_MS = 1600

// 一緒に作っている間、左上の丸い窓でばあちゃんが動き続ける（鍋をかき混ぜる・身ぶりで教える を交互に）
// cheer が増えるたび（手順を 1 つ終えるたび）に、まず親指を立ててから、また動きに戻る
// 動きを減らす設定では、顔の画像のまま
export function CookingGranny({ cheer, children }: { cheer: number; children: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const turn = useRef(0)

  useEffect(() => {
    const video = videoRef.current
    if (!video || reduceMotion) return
    let stopped = false
    let timer = 0
    const queue = cheer > 0 ? [GRANNY_REACTIONS.ok] : []

    const next = async () => {
      if (stopped) return
      const url = queue.shift() ?? GRANNY_COOKING[turn.current++ % GRANNY_COOKING.length]
      const src = await loadVideo(url)
      if (stopped || !src) return
      video.src = src
      video.currentTime = 0
      try {
        await video.play()
        if (!stopped) setPlaying(true)
      } catch {
        // 再生できなければ顔の画像のまま
      }
    }
    const onEnded = () => {
      setPlaying(false)
      timer = window.setTimeout(next, REST_MS)
    }

    video.addEventListener('ended', onEnded)
    void next()
    return () => {
      stopped = true
      window.clearTimeout(timer)
      video.removeEventListener('ended', onEnded)
      video.pause()
    }
  }, [cheer, reduceMotion])

  return (
    // 手順が長くて下へ送っても、ばあちゃんは左上に見えたままにする
    <div className="sticky top-[3.75rem] z-10 -mx-5 flex items-center gap-3 bg-surface/92 px-5 py-2 backdrop-blur-md md:top-[4.25rem] md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
      <div
        aria-hidden
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-white shadow-[0_6px_18px_rgb(30_34_53/18%)] ring-4 ring-tertiary-container md:h-32 md:w-32"
      >
        {/* 動画が流れていない間は顔の画像。動画と同じあたり（上半身）を切り出す */}
        <img
          src={GRANNY_FRONT}
          alt=""
          className={`absolute max-w-none ${playing ? 'invisible' : ''}`}
          style={{ width: '360%', left: '-130%', top: '-6%' }}
        />
        <video
          ref={videoRef}
          muted
          playsInline
          className={`absolute inset-0 h-full w-full object-cover ${playing ? '' : 'opacity-0'}`}
        />
      </div>
      <p className="rounded-[6px_22px_22px_22px] bg-surface-low px-4 py-2.5 text-[15px] leading-[1.7] font-bold text-pretty">
        {children}
      </p>
    </div>
  )
}
