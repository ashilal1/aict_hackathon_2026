import { useCallback, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import kozuyu from './data/kozuyu.json'
import type { KozuyuData, RecognizedFood } from './data/types'
import { buildResult } from './lib/buildResult'
import { loadDanceVideo, loadLaterVideos, loadWaitingDances } from './lib/granny'
import { SplashScreen } from './screens/SplashScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { CookingStyleScreen } from './screens/CookingStyleScreen'
import { InputScreen } from './screens/InputScreen'
import { JudgingScreen } from './screens/JudgingScreen'
import { ResultScreen } from './screens/ResultScreen'
import { RecommendationScreen } from './screens/RecommendationScreen'
import { CookingScreen } from './screens/CookingScreen'
import { CompletionScreen } from './screens/CompletionScreen'
import { EvaluationScreen } from './screens/EvaluationScreen'
import { effortById, effortFor } from './lib/effort'
import { COOKING_STYLES, type CookingStyleId } from './lib/cookingStyle'
import { playAddLine } from './lib/sound'
import { SoundToggle } from './components/SoundToggle'

const data = kozuyu as KozuyuData

type Screen =
  | 'splash'
  | 'onboarding'
  | 'style'
  | 'input'
  | 'ingredientJudging'
  | 'recommendation'
  | 'result'
  | 'cooking'
  | 'completion'
  | 'evaluation'

const STEP_OF: Partial<Record<Screen, { index: number; label: string }>> = {
  input: { index: 1, label: '材料' },
  ingredientJudging: { index: 2, label: '判定' },
  recommendation: { index: 2, label: '判定の結果' },
  result: { index: 3, label: '作り方' },
  cooking: { index: 3, label: '作る' },
}

export default function App() {
  const [screen, setScreenNow] = useState<Screen>('splash')
  // 画面を切り替えるときは、前の画面が退いて次の画面が入ってくる動きを付ける（View Transitions）
  // 対応していないブラウザや、動きを減らす設定のときは、そのまま切り替える
  const setScreen = useCallback((next: Screen) => {
    const change = () => flushSync(() => setScreenNow(next))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) change()
    else document.startViewTransition(change)
  }, [])
  const [style, setStyle] = useState<CookingStyleId | null>(null)
  const [checked, setChecked] = useState<Set<string>>(() => new Set())
  // 写真で見つかった食材のすべてと、そのうち pantry に無いもので使うと選んだ名前
  const [foods, setFoods] = useState<RecognizedFood[]>([])
  const [extras, setExtras] = useState<Set<string>>(() => new Set())
  const result = useMemo(() => buildResult(checked, data), [checked])
  const effort = effortById(effortFor(checked))

  useEffect(() => {
    // 起動の踊りを先に読み込み、そのあと待っている間の踊り、反応とお祝いの動画を、説明を読んでいるうちに読み込んでおく
    void loadDanceVideo().then(loadWaitingDances).then(loadLaterVideos)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const toggle = (id: string) => {
    // お椀に入れたときだけ、ばあちゃんがひとこと言う（外すときは黙っている）
    if (!checked.has(id)) playAddLine(id)
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleExtra = (name: string) =>
    setExtras((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })

  // 写真で見つかった食材は一覧に足すだけ。使うかどうかは使う人が選ぶ
  const addFoods = (found: RecognizedFood[]) =>
    setFoods((prev) => [...prev, ...found.filter((food) => !prev.some((p) => p.name === food.name))])
  const remove = (ids: string[]) => setChecked((prev) => new Set([...prev].filter((id) => !ids.includes(id))))

  const showRecommendation = useCallback(() => setScreen('recommendation'), [setScreen])
  const showOnboarding = useCallback(() => setScreen('onboarding'), [setScreen])
  const restart = () => setScreen('style')

  // 上のバーに出す進み具合。材料 → 判定 → 作り方 の 3 段
  const step = STEP_OF[screen]

  return (
    // スマホでは画面いっぱい。PC では漆と金蒔絵の背景の上に、角の丸いパネルとして出す
    // パネルの角は overflow-clip で切る（hidden だと上のバーと下の帯が画面に張り付かなくなる）
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-surface [view-transition-name:app-screen] md:my-8 md:min-h-[calc(100dvh-4rem)] md:max-w-5xl md:overflow-clip md:rounded-[32px] md:shadow-[0_0_0_1px_rgb(232_213_163/45%),0_24px_64px_rgb(0_0_0/55%)]">
      {/* 上のバー：漆色のガラス。中身がこの下を流れて透けて見える */}
      <header className="glass-urushi sticky top-0 z-30 text-kin [view-transition-name:app-header]">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-3 px-5 md:h-16 md:px-10">
          <p className="font-mincho text-base font-bold whitespace-nowrap md:text-xl md:tracking-[0.06em]">
            こづゆばあちゃんの台所
          </p>
          <div className="flex shrink-0 items-center gap-2 md:gap-5">
            {step ? (
              <p className="text-xs font-bold tracking-[0.08em] text-kin/90 md:text-sm">
                <span className="sr-only">進み具合 </span>
                {step.index} / 3　{step.label}
              </p>
            ) : (
              <p className="hidden text-sm text-kin/80 md:block">代用でここまで。残りは、会津で。</p>
            )}
            {screen !== 'splash' && <SoundToggle />}
          </div>
        </div>
        {/* 進み具合の線：会津木綿の縞 */}
        <div aria-hidden className="h-1 bg-kin/15">
          <div
            className="momen-stripe h-full transition-[width] duration-500 ease-decel"
            style={{ width: step ? `${(step.index / 3) * 100}%` : '0%' }}
          />
        </div>
      </header>
      {screen === 'splash' && <SplashScreen onDone={showOnboarding} />}
      {screen === 'onboarding' && <OnboardingScreen data={data} onDone={() => setScreen('style')} />}
      {screen === 'style' && (
        <CookingStyleScreen
          initial={style}
          onSubmit={(selected) => {
            setStyle(selected)
            setScreen('input')
          }}
        />
      )}
      {screen === 'input' && (
        <InputScreen
          data={data}
          foods={foods}
          checked={checked}
          extras={extras}
          onToggle={toggle}
          onToggleExtra={toggleExtra}
          onRecognized={addFoods}
          onSubmit={() => setScreen('ingredientJudging')}
          eyebrow={COOKING_STYLES.find((item) => item.id === style)?.label}
        />
      )}
      {screen === 'ingredientJudging' && (
        <JudgingScreen
          line={data.lines.judging}
          labels={[
            ...data.pantry.filter((item) => checked.has(item.id)).map((item) => item.label),
            ...extras,
          ]}
          tips={data.lines.cookingTips}
          onDone={showRecommendation}
        />
      )}
      {screen === 'recommendation' && (
        <RecommendationScreen
          data={data}
          result={result}
          foods={foods}
          checked={checked}
          extras={extras}
          onToggle={toggle}
          onToggleExtra={toggleExtra}
          onRemove={remove}
          onRecognized={addFoods}
          onNext={() => setScreen('result')}
          onEditInput={() => setScreen('input')}
        />
      )}
      {screen === 'result' && (
        <ResultScreen
          data={data}
          result={result}
          checked={checked}
          extras={extras}
          effort={effort}
          style={style}
          onStartCooking={() => setScreen('cooking')}
          onRestart={() => setScreen('input')}
        />
      )}
      {screen === 'cooking' && result.template && (
        <CookingScreen
          template={result.template}
          checked={checked}
          extras={extras}
          effort={effort}
          tips={data.lines.cookingTips}
          onComplete={() => setScreen('completion')}
        />
      )}
      {screen === 'completion' && (
        <CompletionScreen
          data={data}
          result={result}
          onEvaluate={() => setScreen('evaluation')}
          onRestart={restart}
        />
      )}
      {screen === 'evaluation' && <EvaluationScreen data={data} onRestart={restart} />}
    </div>
  )
}
