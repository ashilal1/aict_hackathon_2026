import { useCallback, useEffect, useMemo, useState } from 'react'
import type { KozuyuData, Part, RecognizedFood } from '../data/types'
import type { Result, Row, RowVerdict } from '../lib/buildResult'
import {
  ActionBar,
  GrannySays,
  PageTitle,
  PrimaryButton,
  SectionTitle,
  VerdictTag,
} from '../components/parts'
import { TriviaModal } from '../components/TriviaModal'
import { FoundFoods } from '../components/FoundFoods'
import { PhotoReader } from '../components/PhotoReader'
import { IngredientPicker } from '../components/IngredientPicker'
import { GrannyReaction } from '../components/GrannyReaction'
import type { ReactionVerdict } from '../lib/granny'
import { playSound } from '../lib/sound'

// カードを 1 枚めくるごとの間。ばあちゃんの反応が見えるだけの長さを取る
const FIRST_REVEAL_MS = 450
const REVEAL_MS = 1300
// 全部めくり終えてから、反応の窓を引っ込めるまで
const REACTION_LINGER_MS = 2400

const SECTION_LABEL: Record<Part['section'], string> = { dashi: 'だし', gu: '具' }

// 上のまとめに出す順番。大事なもの（本物・代用）を先に
const SUMMARY: { verdict: RowVerdict; label: string; className: string }[] = [
  { verdict: 'real', label: '本物', className: 'bg-tertiary-container text-on-tertiary-container' },
  { verdict: 'ok', label: '代用OK', className: 'bg-secondary-container text-on-secondary-container' },
  {
    verdict: 'irreplaceable',
    label: '代わりがきかねえ',
    className: 'bg-primary-container text-on-primary-container',
  },
  { verdict: 'omit', label: '省略', className: 'bg-surface-mid text-on-surface-variant' },
]

type Props = {
  data: KozuyuData
  result: Result
  foods: RecognizedFood[]
  checked: Set<string>
  extras: Set<string>
  onToggle: (id: string) => void
  onToggleExtra: (name: string) => void
  onRemove: (ids: string[]) => void
  onRecognized: (foods: RecognizedFood[]) => void
  onNext: () => void
  onEditInput: () => void
}

export function RecommendationScreen({
  data,
  result,
  foods,
  checked,
  extras,
  onToggle,
  onToggleExtra,
  onRemove,
  onRecognized,
  onNext,
  onEditInput,
}: Props) {
  const [selectedRow, setSelectedRow] = useState<Row | null>(null)
  const [showOmitted, setShowOmitted] = useState(false)
  const closeModal = useCallback(() => setSelectedRow(null), [])

  // 「なくても作れっぞ」の行は 1 行にたたむ。大事な行が埋もれないように
  const shown = useMemo(() => result.rows.filter((row) => row.verdict !== 'omit'), [result.rows])
  const omitted = useMemo(() => result.rows.filter((row) => row.verdict === 'omit'), [result.rows])
  const count = (verdict: RowVerdict) => result.rows.filter((row) => row.verdict === verdict).length

  // 1 枚ずつめくり、めくるたびにばあちゃんが反応する。動きを減らす設定では全部いっぺんに見せる
  const [reduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [revealed, setRevealed] = useState(reduceMotion ? Infinity : 0)
  const [reaction, setReaction] = useState<{ verdict: ReactionVerdict | null; turn: number }>({
    verdict: null,
    turn: 0,
  })
  const [reactionDone, setReactionDone] = useState(reduceMotion)
  const total = shown.length + (omitted.length > 0 ? 1 : 0)
  const [spoken] = useState(() => new Set<RowVerdict>())

  useEffect(() => {
    if (revealed === Infinity) return
    if (revealed >= total) {
      // めくり終えたら少し待って反応の窓を引っ込める。あとで行が増えたら、その行もめくって反応する
      const timer = window.setTimeout(() => setReactionDone(true), REACTION_LINGER_MS)
      return () => window.clearTimeout(timer)
    }
    const timer = window.setTimeout(
      () => {
        const row = shown[revealed]
        if (row && row.verdict !== 'omit') {
          const verdict = row.verdict
          setReaction((prev) => ({ verdict, turn: prev.turn + 1 }))
          // 声は判定ごとに最初の 1 回だけ（毎回だとうるさい）
          if (!spoken.has(verdict)) {
            spoken.add(verdict)
            playSound(verdict)
          }
        }
        setRevealed((value) => value + 1)
        // めくったカードが画面の外なら、見える所まで送る（下の帯に隠れないよう scroll-mb を付けてある）
        const index = revealed
        requestAnimationFrame(() =>
          document
            .querySelector(`[data-reveal="${index}"]`)
            ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
        )
      },
      revealed === 0 ? FIRST_REVEAL_MS : REVEAL_MS,
    )
    return () => window.clearTimeout(timer)
  }, [revealed, total, shown, spoken])

  return (
    <>
      <div className="mx-auto grid w-full max-w-4xl flex-1 content-start gap-7 px-5 pt-6 pb-10 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-x-12 md:px-10 md:pt-10">
        <div className="flex flex-col gap-5">
          <div className="enter flex flex-col gap-5">
            <PageTitle eyebrow="判定の結果">本物と、今日の代わり</PageTitle>
            <GrannySays>{result.template ? data.lines.recommendation : data.lines.noTemplate}</GrannySays>
          </div>

          {/* まとめ。何がそろって何が足りないかを、最初にひと目で */}
          <ul
            aria-label="判定のまとめ"
            className="enter grid grid-cols-4 gap-2"
            style={{ animationDelay: '80ms' }}
          >
            {SUMMARY.map((item) => (
              <li
                key={item.verdict}
                className={`flex flex-col items-center justify-center rounded-2xl px-1 py-2.5 text-center ${item.className}`}
              >
                <span className="font-mincho text-[28px] leading-none font-bold">{count(item.verdict)}</span>
                <span className="mt-1.5 text-[11px] leading-tight font-bold">{item.label}</span>
              </li>
            ))}
          </ul>

          {/* 1 枚ずつめくって見せる */}
          <ul className="flex flex-col gap-2.5 [perspective:1200px]">
            {shown.map((row, i) => (
              <li
                key={row.partId}
                data-reveal={i}
                className={`scroll-mt-24 scroll-mb-36 rounded-3xl bg-surface-low p-4 ${i < revealed ? 'flip-in' : 'invisible'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-[0.08em] text-on-surface-variant">
                    {SECTION_LABEL[row.section]}
                  </span>
                  <VerdictTag verdict={row.verdict} />
                </div>
                <p className="mt-1 font-mincho text-[19px] font-bold">{row.original}</p>
                {row.verdict !== 'real' && (
                  <p className="mt-0.5 text-[15px] font-bold">
                    <span className="text-on-surface-variant">今日は　</span>
                    {row.text}
                  </p>
                )}
                {row.note && (
                  <p className="mt-1.5 text-[13px] leading-relaxed text-on-surface-variant">{row.note}</p>
                )}
                {(row.trivia || row.usedIds.length > 0) && (
                  <div className="mt-3 flex items-center justify-between gap-2">
                    {row.trivia ? (
                      <button
                        type="button"
                        onClick={() => setSelectedRow(row)}
                        className="min-h-9 rounded-full bg-tertiary-container px-3.5 text-[13px] font-bold text-on-tertiary-container"
                      >
                        豆知識
                      </button>
                    ) : (
                      <span />
                    )}
                    {row.usedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onRemove(row.usedIds)}
                        aria-label={`${row.original}の行に使った材料を外す`}
                        className="min-h-9 rounded-full px-3 text-[13px] font-bold text-on-surface-variant hover:bg-surface-mid"
                      >
                        外す
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}

            {omitted.length > 0 && (
              <li
                data-reveal={shown.length}
                className={`scroll-mb-36 rounded-3xl border border-outline/70 px-4 py-3 ${shown.length < revealed ? 'flip-in' : 'invisible'}`}
              >
                <button
                  type="button"
                  aria-expanded={showOmitted}
                  onClick={() => setShowOmitted((value) => !value)}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <span>
                    <span className="block text-xs font-bold text-on-surface-variant">
                      なくても作れっぞ（{omitted.length}）
                    </span>
                    <span className="mt-0.5 block text-[15px] font-bold">
                      {omitted.map((row) => row.original).join('・')}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={`text-secondary transition-transform ${showOmitted ? 'rotate-180' : ''}`}
                  >
                    ▾
                  </span>
                </button>
                {showOmitted && (
                  <ul className="mt-2 divide-y divide-outline/50">
                    {omitted.map((row) => (
                      <li key={row.partId} className="py-2 text-[13px] leading-relaxed">
                        <span className="font-bold">{row.original}</span>
                        <span className="text-on-surface-variant">　{row.text}</span>
                        {row.note && <span className="block text-on-surface-variant">{row.note}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )}
          </ul>

          {extras.size > 0 && (
            <section>
              <SectionTitle note="本来のこづゆの材料ではねえから、味を見ながら使ってけさい">
                自分で足すもの
              </SectionTitle>
              <p className="font-bold">{[...extras].join('・')}</p>
            </section>
          )}
        </div>

        <div className="flex flex-col gap-7 md:sticky md:top-28 md:self-start">
          <section>
            <SectionTitle note="気になるひと手間だけ、好きに取り入れてけさい">
              もっとうまぐするには？
            </SectionTitle>
            <ul className="flex flex-col gap-2">
              {data.enhancements.map((item) => {
                const on = checked.has(item.pantryId)
                return (
                  <li key={item.id} className="rounded-3xl bg-surface-low p-4">
                    <p className="font-bold">{item.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-on-surface-variant">{item.reason}</p>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onToggle(item.pantryId)}
                      className={`mt-3 min-h-10 rounded-full px-4 text-sm font-bold transition-colors duration-200 ease-standard ${
                        on ? 'bg-secondary text-white' : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {on ? '✓ 取り入れたぞ' : '取り入れるべ'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section>
            <SectionTitle>材料を足す・外す</SectionTitle>
            <div className="flex flex-col gap-3">
              <FoundFoods
                foods={foods}
                pantry={data.pantry}
                checked={checked}
                extras={extras}
                onToggle={onToggle}
                onToggleExtra={onToggleExtra}
              />
              <IngredientPicker pantry={data.pantry} checked={checked} onToggle={onToggle} />
              <PhotoReader onRecognized={onRecognized} mode="add" />
            </div>
          </section>
        </div>
      </div>

      <ActionBar>
        <button
          type="button"
          onClick={onEditInput}
          className="min-h-12 shrink-0 rounded-full px-3 text-[15px] font-bold text-secondary hover:bg-surface-mid"
        >
          選び直す
        </button>
        <PrimaryButton onClick={onNext}>今日のこづゆを見るべ</PrimaryButton>
      </ActionBar>

      {!reduceMotion && (
        <GrannyReaction
          reaction={reaction.verdict}
          turn={reaction.turn}
          hidden={reactionDone || !reaction.verdict}
        />
      )}

      {selectedRow && <TriviaModal row={selectedRow} onClose={closeModal} />}
    </>
  )
}
