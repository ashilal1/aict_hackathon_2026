import { useEffect, useRef, useState } from 'react'
import { BekoProgress } from '../components/parts'
import { GRANNY_FRONT, loadVideo, pickWaitingDance } from '../lib/granny'
import { playSound } from '../lib/sound'

// 動画がこの時間でそろわなければ、回さずに正面の画像のまま進める
const LOAD_WAIT_MS = 2500
// 踊り終わって正面で止まり、少し間を置いて結果へ進む
const HOLD_MS = 700
// 動画の長さが読めなかったときの踊りの時間
const DANCE_MS = 3400
// 再生が止まってしまっても、この時間を過ぎたら先へ進める
const STALL_MS = 1500

type Props = {
  line: string
  // 見てもらっている材料（材料の判定のときだけ出す）
  labels?: string[]
  // 待っている間に出す、こづゆの話（kozuyu.json の cookingTips）
  tips?: string[]
  onDone: () => void
}

// M3 Expressive の「クッキー」の形（12 の山）
const COOKIE = (() => {
  const points: string[] = []
  for (let deg = 0; deg < 360; deg += 2) {
    const a = (deg * Math.PI) / 180
    const r = 90 + 8 * Math.cos(12 * a)
    points.push(`${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`)
  }
  return `M${points.join('L')}Z`
})()

export function JudgingScreen({ line, labels, tips, onDone }: Props) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const videoRef = useRef<HTMLVideoElement>(null)
  // 待っている間の踊り 3 本から、この判定で踊るものを 1 本えらぶ
  const [dance] = useState(pickWaitingDance)
  const [dancing, setDancing] = useState(false)
  const [tip] = useState(() => (tips?.length ? tips[Math.floor(Math.random() * tips.length)] : undefined))
  const [progress, setProgress] = useState(0)

  // 見始めにひとこと（音を出す設定のときだけ）
  useEffect(() => playSound('judging'), [])

  useEffect(() => {
    let stopped = false
    let raf = 0
    const element = videoRef.current

    // 踊れたら踊り、踊れなければ正面の画像のまま HOLD_MS だけ待つ
    const run = async (src: string | null) => {
      if (stopped) return
      let video = src ? element : null
      let danceMs = 0
      if (video && src) {
        video.src = src
        try {
          // 省電力モードなどで自動再生できない端末では、踊らずに進める
          await video.play()
          if (stopped) return
          danceMs = Number.isFinite(video.duration) ? video.duration * 1000 : DANCE_MS
          setDancing(true)
        } catch {
          video = null
        }
      }
      if (stopped) return
      const total = danceMs + HOLD_MS
      const start = performance.now()
      let holdStart: number | null = null
      const tick = (now: number) => {
        if (holdStart === null && (!video || video.ended || now - start > danceMs + STALL_MS)) holdStart = now
        const danced = video ? Math.min(video.currentTime * 1000, danceMs) : 0
        const held = holdStart === null ? 0 : now - holdStart
        setProgress(Math.min((danced + held) / total, 1))
        if (held < HOLD_MS) {
          raf = requestAnimationFrame(tick)
        } else {
          onDone()
        }
      }
      raf = requestAnimationFrame(tick)
    }

    if (reduceMotion) {
      void run(null)
    } else {
      const giveUp = new Promise<null>((resolve) => setTimeout(() => resolve(null), LOAD_WAIT_MS))
      void Promise.race([loadVideo(dance), giveUp]).then(run)
    }

    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      element?.pause()
    }
  }, [reduceMotion, onDone, dance])

  return (
    // ここぞで派手に（Material 3 Expressive）。明るい面のまま見せる（動画の白い背景を multiply で消すため）
    <div className="relative flex flex-1 flex-col overflow-hidden bg-[radial-gradient(60%_38%_at_50%_30%,rgb(243_228_194/95%),transparent_70%)] md:bg-[radial-gradient(40%_50%_at_30%_45%,rgb(243_228_194/95%),transparent_70%)]">
      <div className="mx-auto grid w-full max-w-4xl flex-1 content-start items-center gap-5 px-5 pt-4 pb-48 md:grid-cols-2 md:content-center md:gap-10 md:px-10 md:pb-52">
        <div className="relative mx-auto aspect-square w-full max-w-[22rem] md:max-w-md">
          {/* M3 Expressive のクッキーの形。ゆっくり回る */}
          <svg
            viewBox="-100 -100 200 200"
            aria-hidden
            className="slow-turn absolute inset-[9%] h-[82%] w-[82%]"
          >
            <path d={COOKIE} className="fill-tertiary-container" />
          </svg>
          {/* 全身が収まるように、正方形の画像をそのまま見せる。踊っている間は同じ場所に動画を重ねる */}
          <img
            src={GRANNY_FRONT}
            alt="こづゆばあちゃんが材料を見ている"
            className={`relative h-full w-full object-contain mix-blend-multiply ${dancing ? 'invisible' : ''}`}
          />
          {/* 動画の背景は白。multiply で重ねると白が消えて、後ろの形と面が見える */}
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            aria-hidden
            className={`absolute inset-0 h-full w-full object-contain mix-blend-multiply ${dancing ? '' : 'opacity-0'}`}
          />
          <p className="pop-in absolute top-[12%] -left-1 rounded-[24px_24px_24px_6px] bg-white px-4 pt-2 pb-2.5 font-mincho text-[26px] font-bold shadow-[0_10px_30px_rgb(154_107_30/22%)] md:-left-6 md:text-[32px]">
            {line}
          </p>
        </div>

        <div className="flex flex-col gap-5">
          {labels && labels.length > 0 && (
            <div className="text-center md:text-left">
              <p className="mb-2.5 text-xs font-bold tracking-[0.08em] text-tertiary">見てもらってる材料</p>
              <ul className="flex flex-wrap justify-center gap-2 md:justify-start">
                {labels.map((label, i) => (
                  <li
                    key={label}
                    className="enter inline-flex min-h-10 items-center gap-1.5 rounded-2xl bg-secondary-container pr-4 pl-2.5 text-[15px] font-bold text-on-secondary-container"
                    style={{ animationDelay: `${300 + i * 60}ms` }}
                  >
                    <span
                      aria-hidden
                      className="flex h-[18px] w-[18px] items-center justify-center rounded-md bg-secondary"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="3.5"
                      >
                        <path d="M5 12l5 5L19 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 待っている間に、こづゆの話をひとつ（長い待ちは楽しいものを見せる。Apple の Loading の考え方） */}
          {tip && (
            <div
              className="enter rounded-3xl bg-tertiary-container px-5 py-4 text-on-tertiary-container"
              style={{ animationDelay: '500ms' }}
            >
              <p className="mb-1 text-xs font-bold tracking-[0.08em] text-tertiary">
                待ってる間に、こづゆの話
              </p>
              <p className="text-[15px] leading-[1.75]">{tip}</p>
            </div>
          )}
        </div>
      </div>

      {/* 会津磐梯山の形。その上を赤べこが進む */}
      <svg
        viewBox="0 0 390 150"
        preserveAspectRatio="none"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full md:h-44"
      >
        <polygon
          points="0,150 0,92 60,64 120,46 180,18 230,34 280,14 330,46 390,70 390,150"
          className="fill-secondary"
        />
      </svg>
      <div className="absolute inset-x-6 bottom-[max(1.75rem,env(safe-area-inset-bottom))] mx-auto max-w-xl text-white">
        <BekoProgress value={progress} label="判定の進み具合" tone="dark" />
        <p className="mt-3 text-center text-[15px] font-bold">こづゆばあちゃんが材料を見てっぞ…</p>
      </div>
    </div>
  )
}
