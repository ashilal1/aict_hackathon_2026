import { useEffect, useRef, useState } from 'react'
import type { KozuyuData } from '../data/types'
import type { Result } from '../lib/buildResult'
import { ActionBar, GrannySays, PrimaryButton } from '../components/parts'
import { Confetti } from '../components/Confetti'
import { GRANNY_CELEBRATE, GRANNY_FRONT, loadVideo } from '../lib/granny'
import { playMusic, playSound, stopAll } from '../lib/sound'
import landscape from '../../../images/aizu-landscape.webp'
import landscapeVideo from '../../../images/aizu-landscape.mp4'

type Props = { data: KozuyuData; result: Result; onEvaluate: () => void; onRestart: () => void }

// 音楽が盛り上がったところで、ばあちゃんがひとこと
const VOICE_AT_MS = 2600

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

// お祝いの踊りを頭から流す。流せたら true
async function playDance(video: HTMLVideoElement | null) {
  if (!video) return false
  const src = await loadVideo(GRANNY_CELEBRATE)
  if (!src) return false
  if (video.src !== src) video.src = src
  video.currentTime = 0
  try {
    await video.play()
    return true
  } catch {
    return false
  }
}

// できあがりのお祝い。磐梯山と鶴ヶ城の景色が動き、ばあちゃんがばんざいして踊り、起き上がり小法師が降ってくる
// そのあとに、このアプリのいちばん伝えたい一言「会津で。」を大きく見せる
export function CompletionScreen({ data, result, onEvaluate, onRestart }: Props) {
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [copied, setCopied] = useState(false)
  const [dancing, setDancing] = useState(false)
  const [party, setParty] = useState(0)
  const danceRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    let stopped = false
    playMusic('jingle', 0.55)
    if (!reduceMotion) {
      void playDance(danceRef.current).then((ok) => {
        if (ok && !stopped) setDancing(true)
      })
    }
    const timer = window.setTimeout(() => playSound('completion'), VOICE_AT_MS)
    return () => {
      stopped = true
      window.clearTimeout(timer)
      stopAll()
    }
  }, [reduceMotion])

  // ばあちゃんを押すと、もう一回踊って紙吹雪が降る
  const celebrateAgain = () => {
    setParty((value) => value + 1)
    playMusic('jingle', 0.55)
    if (reduceMotion) return
    void playDance(danceRef.current).then((ok) => ok && setDancing(true))
  }

  const onCopy = async () => {
    if (result.memo && (await copyText(result.memo))) setCopied(true)
  }

  return (
    <>
      {!reduceMotion && <Confetti key={party} />}

      {/* 会津の景色が動く舞台。ばあちゃんは手前の生成りの丸の上で踊る */}
      <section className="relative">
        <div className="relative aspect-[16/10] overflow-hidden md:aspect-[21/8]">
          {reduceMotion ? (
            <img src={landscape} alt="" className="h-full w-full object-cover" />
          ) : (
            <video
              src={landscapeVideo}
              poster={landscape}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden
              className="h-full w-full object-cover"
            />
          )}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface"
          />
          <p className="enter absolute top-4 left-5 font-mincho text-sm font-bold tracking-[0.12em] text-white [text-shadow:0_1px_8px_rgb(0_0_0/45%)] md:top-6 md:left-10 md:text-base">
            磐梯山と鶴ヶ城
          </p>
        </div>

        <button
          type="button"
          onClick={celebrateAgain}
          aria-label="ばあちゃんにもう一回踊ってもらう"
          className="relative mx-auto -mt-28 block h-56 w-56 rounded-full bg-surface p-2 shadow-[0_-8px_30px_rgb(30_34_53/12%)] md:-mt-36 md:h-64 md:w-64"
        >
          <span className="relative block h-full w-full overflow-hidden rounded-full bg-tertiary-container/50">
            <img
              src={GRANNY_FRONT}
              alt="こづゆばあちゃんが、ばんざいして喜んでいる"
              className={`absolute inset-0 h-full w-full scale-110 object-contain mix-blend-multiply ${dancing ? 'invisible' : ''}`}
            />
            <video
              ref={danceRef}
              muted
              playsInline
              aria-hidden
              onEnded={() => setDancing(false)}
              className={`absolute inset-0 h-full w-full scale-110 object-contain mix-blend-multiply ${dancing ? '' : 'opacity-0'}`}
            />
          </span>
        </button>
      </section>

      {/* スマホは「できたぞ」→「会津で。」→ばあちゃんのひとこと の順。PC は左に「できたぞ」とひとこと、右に「会津で。」 */}
      <div className="mx-auto grid w-full max-w-4xl flex-1 content-start gap-7 px-5 pt-5 pb-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-x-12 md:px-10">
        <div className="md:pt-6">
          <div className="pop-in text-center md:text-left">
            <p className="text-xs font-bold tracking-[0.12em] text-tertiary">できあがり</p>
            <h1 className="mt-1 font-mincho text-[34px] leading-tight font-bold md:text-[42px]">
              こづゆ、できたぞ！
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              まず作ってみたことが、本場を知る最初の一歩だ。
            </p>
          </div>
        </div>
        <div className="order-last flex flex-col gap-5 md:order-none md:col-start-1 md:row-start-2">
          <GrannySays>{data.lines.completion}</GrannySays>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-12 self-center rounded-full px-5 text-[15px] font-bold text-secondary hover:bg-surface-mid md:self-start"
          >
            もう一回作るべ
          </button>
        </div>

        {/* いちばん伝えたい一言。漆の地に金で「代用でここまで。残りは、」、朱で「会津で。」 */}
        <section className="glass-urushi enter relative overflow-hidden rounded-[32px] px-6 md:col-start-2 md:row-span-2 md:row-start-1 md:self-start pt-8 pb-6 text-kin shadow-[0_18px_40px_rgb(28_13_11/35%)] md:px-9 md:pt-10">
          <div className="relative">
            <h2 className="text-center font-mincho leading-none font-bold">
              <span className="block text-lg tracking-[0.06em] md:text-xl">代用でここまで。残りは、</span>
              <span className="mt-4 block text-[64px] tracking-[0.04em] whitespace-nowrap text-[#e2553c] [text-shadow:0_2px_24px_rgb(226_85_60/35%)] min-[400px]:text-[72px] md:text-[80px]">
                会津で。
              </span>
            </h2>

            {result.aizu.length > 0 && (
              <div className="mt-8">
                <h3 className="mb-3 font-mincho text-[17px] font-bold">会津で手に入れたいもの</h3>
                <ul className="flex flex-col gap-2">
                  {result.aizu.map((item) => (
                    <li key={item.original} className="rounded-2xl bg-white/8 p-4 ring-1 ring-kin/20">
                      <p className="font-bold text-white">{item.original}</p>
                      {item.sources.length === 0 ? (
                        <p className="mt-1 text-[13px] text-kin/75">会津で買える場所は、今確かめてっとこだ</p>
                      ) : (
                        item.sources.map((source) => (
                          <div key={source.label} className="mt-1.5 text-[13px] leading-relaxed">
                            <p className="font-bold">
                              {source.label}
                              {source.publicOnly && (
                                <span className="ml-1 text-xs font-medium text-kin/70">（公開情報より）</span>
                              )}
                            </p>
                            <p className="text-kin/75">{source.how.join('／')}</p>
                          </div>
                        ))
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.memo && (
              <button
                type="button"
                onClick={onCopy}
                className="mt-5 min-h-12 w-full rounded-full bg-kin text-[15px] font-bold text-urushi transition-transform duration-200 ease-standard active:scale-[0.98]"
              >
                {copied ? '✓ 買い物メモをコピーしたぞ' : '会津で買うもんをメモするべ'}
              </button>
            )}
          </div>
        </section>
      </div>

      <ActionBar>
        <PrimaryButton onClick={onEvaluate}>食べたら、どうだったか付けてけさい</PrimaryButton>
      </ActionBar>
    </>
  )
}
