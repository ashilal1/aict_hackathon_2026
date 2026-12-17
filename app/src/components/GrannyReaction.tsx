import { useEffect, useRef, useState } from 'react'
import { GRANNY_FRONT, GRANNY_REACTIONS, loadVideo, type ReactionVerdict } from '../lib/granny'

// 反応の動画の、動き出すあたりから見せる（最初の止まっている所は飛ばす）
const START_AT = 0.5

const LABEL: Record<ReactionVerdict, { text: string; className: string }> = {
  real: { text: '本物だ！', className: 'bg-tertiary text-white' },
  ok: { text: '代わりでも、うめえぞ', className: 'bg-secondary text-white' },
  irreplaceable: { text: 'これは、会津で', className: 'bg-primary text-white' },
}

// 判定の結果のカードをめくるたびに、丸い窓のばあちゃんが反応する（うなずく・親指を立てる・首を振る）
// reaction が変わるたびに、その判定の動画を頭から流す。key が同じ判定の連続でも流し直す
export function GrannyReaction({
  reaction,
  turn,
  hidden,
}: {
  reaction: ReactionVerdict | null
  turn: number
  hidden: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !reaction) return
    let stopped = false
    void loadVideo(GRANNY_REACTIONS[reaction]).then(async (src) => {
      if (stopped || !src) return
      if (video.src !== src) video.src = src
      video.currentTime = START_AT
      video.playbackRate = 1.3
      try {
        await video.play()
        if (!stopped) setPlaying(true)
      } catch {
        // 再生できなければ顔の画像のまま
      }
    })
    return () => {
      stopped = true
    }
  }, [reaction, turn])

  const label = reaction ? LABEL[reaction] : null

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+104px)] z-40 flex flex-col items-center transition-[opacity,transform] duration-500 ease-standard md:right-[max(2.5rem,calc((100vw-64rem)/2+2.5rem))] ${
        hidden ? 'translate-y-4 scale-75 opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative h-28 w-28 overflow-hidden rounded-full bg-white shadow-[0_10px_30px_rgb(30_34_53/28%)] ring-4 ring-tertiary-container md:h-36 md:w-36">
        {/* 動画が来るまでは顔の画像。全身の画像から、反応の動画と同じあたりを切り出す */}
        <img
          src={GRANNY_FRONT}
          alt=""
          className={`absolute max-w-none ${playing ? 'invisible' : ''}`}
          style={{ width: '360%', left: '-130%', top: '-6%' }}
        />
        <video ref={videoRef} muted playsInline className="absolute inset-0 h-full w-full object-cover" />
      </div>
      {label && (
        <span
          key={turn}
          className={`pop-in -mt-3 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap shadow-md ${label.className}`}
        >
          {label.text}
        </span>
      )}
    </div>
  )
}
