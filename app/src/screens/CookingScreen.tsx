import { useEffect, useState } from 'react'
import type { Template } from '../data/types'
import { cookingStepsFor, withPreparation, type EffortLevel } from '../lib/effort'
import { formatClock, minutesIn } from '../lib/cookingTimer'
import { ActionBar, BekoProgress, PrimaryButton } from '../components/parts'
import { CookingGranny } from '../components/CookingGranny'

type Props = {
  template: Template
  checked: Set<string>
  extras: Set<string>
  effort: EffortLevel
  tips: string[]
  onComplete: () => void
}

// 料理中は手がふさがるので、画面が暗くならないようにする（対応しているブラウザだけ）
function useKeepAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    let stopped = false
    const request = async () => {
      try {
        lock = (await navigator.wakeLock?.request('screen')) ?? null
        if (stopped) void lock?.release()
      } catch {
        // 省電力モードなどで断られたら、ふつうに進める
      }
    }
    // 別のアプリから戻ると外れるので、戻ったらもう一度頼む
    const onVisible = () => {
      if (document.visibilityState === 'visible') void request()
    }
    void request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release()
    }
  }, [])
}

// 「レンジに12分」のような手順に付けるタイマー。赤べこが残り時間の上を歩く
function StepTimer({ minutes }: { minutes: number }) {
  const total = minutes * 60
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (endsAt === null) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [endsAt])

  const left = endsAt === null ? total : Math.max(0, (endsAt - now) / 1000)
  const done = endsAt !== null && left === 0

  useEffect(() => {
    if (done) navigator.vibrate?.([200, 100, 200])
  }, [done])

  if (endsAt === null) {
    return (
      <button
        type="button"
        onClick={() => {
          setNow(Date.now())
          setEndsAt(Date.now() + total * 1000)
        }}
        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-secondary-container px-5 text-[15px] font-bold text-on-secondary-container transition-transform duration-200 ease-standard active:scale-[0.98]"
      >
        <svg
          aria-hidden
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 2M9 2h6" strokeLinecap="round" />
        </svg>
        {minutes}分のタイマーをかける
      </button>
    )
  }

  return (
    <div
      role="timer"
      aria-live={done ? 'assertive' : 'off'}
      className={`rounded-3xl px-5 pt-3 pb-4 ${done ? 'bg-primary-container text-on-primary-container' : 'bg-secondary-container text-on-secondary-container'}`}
    >
      <div className="flex items-baseline justify-between">
        <p className="font-mincho text-[40px] leading-none font-bold tabular-nums">{formatClock(left)}</p>
        <button
          type="button"
          onClick={() => setEndsAt(null)}
          className="min-h-10 rounded-full px-3 text-sm font-bold underline"
        >
          {done ? 'もう一回' : 'やめる'}
        </button>
      </div>
      {done ? (
        <p className="mt-2 text-[15px] font-bold">時間だぞ！様子を見てけさい</p>
      ) : (
        <BekoProgress value={1 - left / total} label="タイマーの残り" />
      )}
    </div>
  )
}

export function CookingScreen({ template, checked, extras, effort, tips, onComplete }: Props) {
  useKeepAwake()
  const [step, setStep] = useState(0)
  // 手順を 1 つ終えるたびに増やす。ばあちゃんが親指を立てる合図
  const [cheer, setCheer] = useState(0)
  const steps = cookingStepsFor(withPreparation(template.steps, checked, extras), effort)
  const currentTip = tips[step % tips.length]
  const isLast = step === steps.length - 1
  const minutes = minutesIn(steps[step])

  return (
    <>
      <div className="mx-auto grid w-full max-w-4xl flex-1 content-start gap-6 px-5 pt-6 pb-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-x-10 md:px-10 md:pt-10">
        <div className="flex flex-col gap-5">
          <CookingGranny cheer={cheer}>
            {isLast ? 'もう少しだ。焦らず仕上げっせ' : '一つずつ進めりゃ大丈夫だ'}
          </CookingGranny>

          <div>
            <div className="mb-1 flex items-center justify-between text-[13px] font-bold">
              <span className="tracking-[0.08em] text-tertiary">{effort.shortLabel}</span>
              <span className="text-on-surface-variant tabular-nums">
                {step + 1} / {steps.length}
              </span>
            </div>
            <BekoProgress value={(step + 1) / steps.length} label="手順の進み具合" />
          </div>

          {/* key で手順ごとに作り直し、入ってくる動きとタイマーを毎回はじめからにする */}
          <section key={step} className="enter flex flex-col gap-4 rounded-[32px] bg-surface-low p-6">
            <p className="text-xs font-bold tracking-[0.08em] text-primary">手順 {step + 1}　いまやること</p>
            <p className="text-[24px] leading-[1.6] font-bold md:text-[28px]">{steps[step]}</p>
            {minutes && <StepTimer minutes={minutes} />}
          </section>
        </div>

        <aside className="rounded-3xl bg-tertiary-container px-5 py-4 text-on-tertiary-container md:mt-[4.5rem] md:self-start">
          <p className="mb-1 text-xs font-bold tracking-[0.08em] text-tertiary">こづゆばあちゃんの豆知識</p>
          <p className="text-[15px] leading-[1.75]">{currentTip}</p>
        </aside>
      </div>

      <ActionBar>
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((value) => value - 1)}
            className="min-h-12 shrink-0 rounded-full px-3 text-[15px] font-bold text-secondary hover:bg-surface-mid"
          >
            戻る
          </button>
        )}
        <PrimaryButton
          onClick={() => {
            if (isLast) return onComplete()
            setStep((value) => value + 1)
            setCheer((value) => value + 1)
          }}
        >
          {isLast ? 'できたぞ！' : 'できた、次さ行くべ'}
        </PrimaryButton>
      </ActionBar>
    </>
  )
}
