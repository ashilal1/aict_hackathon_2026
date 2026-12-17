import { useEffect, useState, type ChangeEvent } from 'react'
import type { RecognizedFood } from '../data/types'
import { MAX_PHOTOS, recognizePhotos } from '../lib/photo'
import { WaitingDance } from './WaitingDance'

type Status =
  | { kind: 'idle' }
  | { kind: 'reading' }
  | { kind: 'done'; count: number }
  | { kind: 'error'; message: string }

// input: 材料入力の画面。add: 結果を見たあとに、足りない材料を撮り足す
type Mode = 'input' | 'add'

const COPY: Record<Mode, { button: string; lead: string; none: string }> = {
  input: {
    button: '写真で材料を撮るべ',
    lead: '撮った写真から、材料を見つけてやっからな',
    none: 'これっつうもんが見つかんねがった。下の「＋ 材料を足すべ」から選んでけさい',
  },
  add: {
    button: '写真でもう一回撮るべ',
    lead: '撮り忘れた材料があったら、もう一回撮ってけさい',
    none: 'これっつうもんが見つかんねがった。下の「材料を足すべ」から選んでけさい',
  },
}

type Props = {
  onRecognized: (foods: RecognizedFood[]) => void
  mode?: Mode
}

// 写真を撮る（えらぶ）と、写っている食材を AI がすべて書き出す
// 見つかった食材は FoundFoods に並び、使うかどうかは使う人が選ぶ
export function PhotoReader({ onRecognized, mode = 'input' }: Props) {
  const copy = COPY[mode]
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [previews, setPreviews] = useState<string[]>([])

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  const onChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])].slice(0, MAX_PHOTOS)
    event.target.value = ''
    if (files.length === 0) return
    setPreviews(files.map((file) => URL.createObjectURL(file)))
    setStatus({ kind: 'reading' })
    try {
      const foods = await recognizePhotos(files)
      onRecognized(foods)
      setStatus({ kind: 'done', count: foods.length })
    } catch (error) {
      setStatus({ kind: 'error', message: (error as Error).message })
    }
  }

  const reading = status.kind === 'reading'

  return (
    <div>
      {/* 点線の枠はやめ、朱の薄い面のタイルにする。押すとカメラ（PC はファイル選択）が開く */}
      <label
        className={`flex w-full cursor-pointer items-center text-left transition-[transform,opacity] duration-200 ease-standard ${
          mode === 'input'
            ? 'gap-4 rounded-[32px] bg-primary-container p-4 text-on-primary-container md:p-5'
            : 'min-h-12 justify-center gap-2 rounded-2xl bg-secondary-container px-4 text-on-secondary-container'
        } ${reading ? 'pointer-events-none opacity-50' : 'active:scale-[0.98]'} has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-secondary`}
      >
        <span
          aria-hidden
          className={`flex shrink-0 items-center justify-center ${
            mode === 'input' ? 'h-14 w-14 rounded-[20px] bg-primary' : 'h-6 w-6'
          }`}
        >
          <svg
            width={mode === 'input' ? 26 : 20}
            height={mode === 'input' ? 26 : 20}
            viewBox="0 0 24 24"
            fill="none"
            stroke={mode === 'input' ? '#fff' : 'currentColor'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
        </span>
        <span className="flex flex-col gap-0.5">
          <span className={`font-bold ${mode === 'input' ? 'text-[17px]' : 'text-[15px]'}`}>
            {reading ? 'こづゆばあちゃんが写真を見てっぞ…' : copy.button}
          </span>
          {mode === 'input' && (
            <span className="text-[13px] leading-relaxed opacity-80">
              {copy.lead}（{MAX_PHOTOS} 枚まで）
            </span>
          )}
        </span>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="sr-only"
          onChange={onChange}
          disabled={reading}
        />
      </label>
      {mode === 'add' && <p className="mt-1.5 text-center text-xs text-on-surface-variant">{copy.lead}</p>}

      {/* 写真を読んでいる間（数秒〜十数秒）は、ばあちゃんが踊って待つ */}
      {reading && (
        <div
          role="status"
          className="enter mt-3 flex flex-col items-center rounded-[32px] bg-tertiary-container/60 px-4 pt-2 pb-4"
        >
          <WaitingDance className="h-48" />
          <p className="text-[15px] font-bold text-on-tertiary-container">
            こづゆばあちゃんが写真を見てっぞ…
          </p>
        </div>
      )}

      {previews.length > 0 && (
        <div className="mt-3 flex justify-center gap-2">
          {previews.map((url) => (
            <img key={url} src={url} alt="" className="h-16 w-16 rounded-2xl object-cover shadow-sm" />
          ))}
        </div>
      )}

      {status.kind === 'done' && (
        <p className="mt-3 text-sm leading-relaxed" role="status">
          {status.count > 0 ? (
            <>
              <span className="font-bold">写真から {status.count} 個の食材を見つけたぞ。</span>
              「見つかった材料」から、使うもんを選んでけさい
            </>
          ) : (
            copy.none
          )}
        </p>
      )}
      {status.kind === 'error' && (
        <p className="mt-3 text-sm leading-relaxed text-primary" role="alert">
          {status.message}
        </p>
      )}
    </div>
  )
}
