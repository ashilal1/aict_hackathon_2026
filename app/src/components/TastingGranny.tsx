import { useEffect, useRef, useState } from 'react'
import { GRANNY_TASTING, loadVideo } from '../lib/granny'

// 1 本流し終えてから次を流すまでの間。止まっている間は最後の 1 枚（食べているところ）のまま
const REST_MS = 1800

// 食べた人の評価の画面で、左上のばあちゃんがこづゆをおいしそうに食べる
// 最初に赤べこが右から歩いてきて横に寄り、そのあとは食べて味わう動きをくり返す
// 動きを減らす設定や、動画を流せないときは、食べている 1 枚の画像
export function TastingGranny() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [still, setStill] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let stopped = false
    let timer = 0
    let url = GRANNY_TASTING.arrive

    const next = async () => {
      const src = await loadVideo(url)
      if (stopped) return
      if (!src) return setStill(true)
      video.src = src
      url = GRANNY_TASTING.loop
      video.play().catch(() => !stopped && setStill(true))
    }
    const onEnded = () => {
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
  }, [still])

  return (
    <div
      role="img"
      aria-label="こづゆをおいしそうに食べるこづゆばあちゃんと、寄ってきた赤べこ"
      className="relative h-[150px] w-[110px] shrink-0 md:h-[190px] md:w-[139px]"
    >
      {/* 背景が白い素材なので、乗算で画面の地の色になじませる */}
      {still ? (
        <img src={GRANNY_TASTING.still} alt="" className="h-full w-full mix-blend-multiply" />
      ) : (
        <video ref={videoRef} muted playsInline className="h-full w-full mix-blend-multiply" />
      )}
    </div>
  )
}
