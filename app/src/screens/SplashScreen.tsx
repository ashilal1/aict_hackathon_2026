import { useEffect, useRef, useState } from 'react'
import { GRANNY_FRONT, loadDanceVideo } from '../lib/granny'

// アプリを開くたびに出す起動の演出。光の粒 → ばあちゃんのブレイクダンス → 正面で止まってキラン → 題名 → 説明へ
// どこをタップしても飛ばせる

// 光の粒が広がって、ばあちゃんが出てくるまで
const INTRO_MS = 450
// 動画がこの時間でそろわなければ、踊らずにキランから始める
const LOAD_WAIT_MS = 1500
// 再生が止まってしまっても、動画の長さにこの時間を足したら先へ進める
const STALL_MS = 1500
// 正面で止まってから、キランが光り終わるまで
const KIRAN_MS = 750
// 題名を見せておく時間
const TITLE_MS = 900
// 全体が消えるまで
const LEAVE_MS = 350

type Phase = 'intro' | 'dance' | 'kiran' | 'title' | 'leave'

type Props = {
  onDone: () => void
}

// 4 つの角がある光。目の機械のあたりに出す
function Sparkle({ className, style }: { className: string; style: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`absolute ${className}`} style={style}>
      <defs>
        <radialGradient id="kiran-fill">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="45%" stopColor="#fff6d8" />
          <stop offset="100%" stopColor="#e8c46a" />
        </radialGradient>
      </defs>
      <path
        d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z"
        fill="url(#kiran-fill)"
      />
    </svg>
  )
}

export function SplashScreen({ onDone }: Props) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const videoRef = useRef<HTMLVideoElement>(null)
  const [phase, setPhase] = useState<Phase>('intro')

  useEffect(() => {
    let stopped = false
    const timers: number[] = []
    const wait = (ms: number) => new Promise<void>((resolve) => timers.push(window.setTimeout(resolve, ms)))
    const element = videoRef.current

    // 踊れたら踊り終わるまで待つ。踊れなければすぐ戻る
    const dance = async () => {
      if (reduceMotion || !element) return
      const src = await Promise.race([loadDanceVideo(), wait(LOAD_WAIT_MS).then(() => null)])
      if (stopped || !src) return
      element.src = src
      try {
        // 省電力モードなどで自動再生できない端末では、踊らずに進める
        await element.play()
      } catch {
        return
      }
      if (stopped) return
      setPhase('dance')
      const limit = (Number.isFinite(element.duration) ? element.duration * 1000 : 3000) + STALL_MS
      await Promise.race([
        new Promise((resolve) => element.addEventListener('ended', resolve, { once: true })),
        wait(limit),
      ])
    }

    const run = async () => {
      await wait(reduceMotion ? 0 : INTRO_MS)
      await dance()
      if (stopped) return
      setPhase('kiran')
      await wait(reduceMotion ? 0 : KIRAN_MS)
      if (stopped) return
      setPhase('title')
      await wait(TITLE_MS)
      if (stopped) return
      setPhase('leave')
      await wait(LEAVE_MS)
      if (!stopped) onDone()
    }
    void run()

    return () => {
      stopped = true
      timers.forEach(clearTimeout)
      element?.pause()
    }
  }, [reduceMotion, onDone])

  const dancing = phase === 'dance'
  const shown = phase === 'kiran' || phase === 'title' || phase === 'leave'

  return (
    <button
      type="button"
      onClick={onDone}
      aria-label="こづゆばあちゃんの台所。タップで始める"
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-kinari transition-opacity duration-300 ${
        phase === 'leave' ? 'opacity-0' : ''
      }`}
    >
      {/* 背中の金色の光。最初は小さな粒で、ばあちゃんが出るころに広がる */}
      <div
        aria-hidden
        className="splash-halo pointer-events-none absolute aspect-square w-[min(120vw,46rem)] rounded-full"
      />

      <div className="relative aspect-square w-[min(112vw,36rem)]">
        <img
          src={GRANNY_FRONT}
          alt=""
          className={`splash-pop absolute inset-0 h-full w-full object-contain ${dancing ? 'invisible' : ''}`}
        />
        {/* 動画の背景は白。multiply で重ねると白が消えて、後ろの生成りと光が見える */}
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-hidden
          className={`absolute inset-0 h-full w-full object-contain mix-blend-multiply ${dancing ? '' : 'opacity-0'}`}
        />
        {shown && !reduceMotion && (
          <>
            <Sparkle className="kiran w-[22%]" style={{ left: '41%', top: '6%' }} />
            <Sparkle className="kiran w-[9%] [animation-delay:120ms]" style={{ left: '58%', top: '3%' }} />
            <Sparkle className="kiran w-[7%] [animation-delay:220ms]" style={{ left: '38%', top: '22%' }} />
          </>
        )}
      </div>

      <div
        className={`mt-2 text-center transition-all duration-500 ${
          phase === 'title' || phase === 'leave' ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        <p className="text-3xl font-bold text-ai md:text-4xl">こづゆばあちゃんの台所</p>
        <p className="mt-2 text-sm font-bold text-kincha-dark md:text-base">
          代用でここまで。残りは、会津で。
        </p>
      </div>

      <p className="absolute bottom-6 text-xs text-sumi/70">タップで飛ばすべ</p>
    </button>
  )
}
