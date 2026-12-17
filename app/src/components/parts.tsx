import type { ReactNode } from 'react'
import { GRANNY_FRONT } from '../lib/granny'
import type { RowVerdict } from '../lib/buildResult'
import akabeko from '../../../images/akabeko.webp'
import { flyIntoBowl } from '../lib/flyIntoBowl'

// 正面の全身画像。front.webp は 1150px 四方で、人物は左 373・上 53 の位置に 403×1076 で入っている
export function GrannyFigure({ height = 132 }: { height?: number }) {
  const scale = height / 1076
  return (
    <div className="relative shrink-0 overflow-hidden" style={{ width: 403 * scale, height }}>
      <img
        src={GRANNY_FRONT}
        alt="こづゆばあちゃん"
        className="absolute max-w-none"
        style={{ width: 1150 * scale, left: -373 * scale, top: -53 * scale }}
      />
    </div>
  )
}

// 丸い顔アイコン。全身の画像から顔と肩のあたりを切り出す
export function GrannyAvatar({ size = 44 }: { size?: number }) {
  const width = size * 2.6
  return (
    <span
      aria-hidden
      className="relative block shrink-0 overflow-hidden rounded-full bg-tertiary-container ring-2 ring-tertiary ring-offset-2 ring-offset-surface"
      style={{ width: size, height: size }}
    >
      <img
        src={GRANNY_FRONT}
        alt=""
        className="absolute max-w-none"
        style={{ width, left: size / 2 - width * 0.513, top: size * 0.04 }}
      />
    </span>
  )
}

// ばあちゃんのひとこと。会話のように、顔アイコンの横に吹き出しを出す
export function GrannySays({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <GrannyAvatar />
      <p className="rounded-[6px_22px_22px_22px] bg-surface-low px-4 py-2.5 text-[15px] leading-[1.7] font-bold text-pretty">
        {children}
      </p>
    </div>
  )
}

// 画面の題。上に小さな一言（どの作り方か等）を添えられる
export function PageTitle({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <div>
      {eyebrow && <p className="text-xs font-bold tracking-[0.08em] text-tertiary">{eyebrow}</p>}
      <h1 className="mt-1 font-mincho text-[30px] leading-[1.35] font-bold md:text-[38px]">{children}</h1>
    </div>
  )
}

// まとまりの見出し
export function SectionTitle({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="mb-3">
      <h2 className="font-mincho text-[21px] leading-[1.45] font-bold">{children}</h2>
      {note && <p className="mt-0.5 text-[13px] leading-relaxed text-on-surface-variant">{note}</p>}
    </div>
  )
}

// 押して選ぶチップ。選ぶと藍の面にチェックが付く（Material 3 の filter chip）
// picture があれば材料の絵を左に出し、選んだときにその絵をお椀へ飛ばす
export function Chip({
  on,
  onClick,
  children,
  add = false,
  picture,
}: {
  on?: boolean
  onClick: () => void
  children: ReactNode
  add?: boolean
  picture?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={add ? undefined : on}
      onClick={(event) => {
        if (picture && (add || !on)) {
          flyIntoBowl(event.currentTarget.querySelector('img') ?? event.currentTarget, picture)
        }
        onClick()
      }}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-2xl border text-[15px] font-bold transition-[background-color,transform] duration-200 ease-standard active:scale-[0.97] ${
        on
          ? 'border-transparent bg-secondary-container pr-4 pl-2.5 text-on-secondary-container'
          : `border-outline bg-surface-low/60 text-on-surface hover:bg-surface-mid ${picture ? 'pr-4 pl-1.5' : 'px-4'}`
      }`}
    >
      {on && (
        <span
          aria-hidden
          className="flex h-[18px] w-[18px] items-center justify-center rounded-md bg-secondary"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5">
            <path d="M5 12l5 5L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      {picture && <img src={picture} alt="" aria-hidden className="-my-1 h-8 w-8 object-contain" />}
      {add && !picture && (
        <span aria-hidden className="text-secondary">
          ＋
        </span>
      )}
      {children}
      {add && picture && (
        <span aria-hidden className="text-secondary">
          ＋
        </span>
      )}
    </button>
  )
}

// 下に浮く帯（和紙色のガラス）。主なボタンは 1 つだけ置く
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="glass-washi sticky bottom-0 z-20 mt-auto border-t border-on-surface/10 px-5 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-10 md:pb-5">
      <div className="mx-auto flex w-full max-w-4xl items-center gap-4">{children}</div>
    </div>
  )
}

// 主なボタン（朱）。1 画面に 1 つ
export function PrimaryButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-14 flex-1 rounded-full bg-primary px-6 text-[17px] font-bold text-white shadow-[0_8px_20px_rgb(168_50_31/28%)] transition-[opacity,transform] duration-200 ease-standard active:scale-[0.98] disabled:opacity-40 disabled:shadow-none md:max-w-sm md:flex-none md:grow-0 md:basis-80 md:ml-auto"
    >
      {children}
    </button>
  )
}

export function Bubble({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-2xl bg-white px-4 py-3 text-base leading-snug font-bold text-balance shadow-sm">
      <span className="absolute top-1/2 -left-2 h-4 w-4 -translate-y-1/2 rotate-45 bg-white" aria-hidden />
      <span className="relative">{children}</span>
    </div>
  )
}

export function Card({
  title,
  className = '',
  children,
}: {
  title?: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`rounded-2xl bg-white p-4 shadow-sm md:p-6 ${className}`}>
      {title && <h2 className="mb-3 text-lg font-bold">{title}</h2>}
      {children}
    </section>
  )
}

const TAG: Record<RowVerdict, { label: string; className: string }> = {
  real: { label: '本物', className: 'bg-tertiary text-white' },
  ok: { label: '代用OK', className: 'bg-secondary text-white' },
  irreplaceable: { label: '代わりがきかねえ', className: 'bg-primary text-white' },
  omit: { label: '省略', className: 'bg-surface-high text-on-surface' },
}

export function VerdictTag({ verdict }: { verdict: RowVerdict }) {
  const tag = TAG[verdict]
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${tag.className}`}
    >
      {tag.label}
    </span>
  )
}

// 進み具合のバー。会津木綿の縞の上を、赤べこが歩く（絵は左向きなので反転する）
// tone="dark" は磐梯山の藍の上に置くとき
export function BekoProgress({
  value,
  label,
  tone = 'light',
}: {
  value: number
  label: string
  tone?: 'light' | 'dark'
}) {
  const percent = Math.round(value * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="relative pt-7"
    >
      <div
        className={`h-2.5 overflow-hidden rounded-full ${tone === 'dark' ? 'bg-white/25' : 'bg-surface-high'}`}
      >
        <div className="momen-stripe h-full rounded-full" style={{ width: `${percent}%` }} />
      </div>
      <img
        src={akabeko}
        alt=""
        className="absolute top-0 h-8 w-auto -translate-x-1/2 -scale-x-100"
        style={{ left: `clamp(22px, ${percent}%, calc(100% - 22px))` }}
      />
    </div>
  )
}

// アプリのいちばん伝えたい一言。「会津で。」を主役にして、会津へ来てもらう呼びかけとして見せる。
// 前半は前置きとして小さく、「会津で。」だけを朱色で特大にする。children には会津で手に入れるものを入れる
export function AizuSection({ children }: { children?: ReactNode }) {
  return (
    <section className="rounded-3xl bg-white px-5 pt-7 pb-6 shadow-md ring-2 ring-kincha md:px-10 md:pt-10 md:pb-8">
      <h2 className="text-center leading-none font-bold">
        <span className="block text-xl text-sumi md:text-3xl">代用でここまで。残りは、</span>
        <span className="mt-3 block text-[64px] tracking-wider text-shu md:mt-4 md:text-[112px]">
          会津で。
        </span>
      </h2>
      {children}
    </section>
  )
}
