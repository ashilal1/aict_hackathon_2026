import { useState } from 'react'
import type { PantryGroup, PantryItem } from '../data/types'
import { Chip } from './parts'
import { ingredientPicture } from '../lib/ingredients'

const GROUPS: PantryGroup[] = ['調味料・だし', '具']

type Props = {
  pantry: PantryItem[]
  checked: Set<string>
  onToggle: (id: string) => void
}

// 「＋ 材料を足すべ」を押すと、まだ選んでいない材料が出る。押した材料は選んだ側へ移る
// 名前は自由入力にしない。kozuyu.json にある材料だけを判定に使うため
export function IngredientPicker({ pantry, checked, onToggle }: Props) {
  const [open, setOpen] = useState(false)
  const rest = pantry.filter((item) => !checked.has(item.id))

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-12 w-full rounded-2xl bg-secondary-container text-[15px] font-bold text-on-secondary-container transition-transform duration-200 ease-standard active:scale-[0.98]"
      >
        ＋ 材料を足すべ
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {GROUPS.map((group) => {
        const items = rest.filter((item) => item.group === group)
        if (items.length === 0) return null
        return (
          <div key={group} className="enter rounded-3xl bg-surface-low p-4">
            <p className="mb-2.5 text-xs font-bold tracking-[0.08em] text-on-surface-variant">{group}</p>
            <div className="flex flex-wrap gap-2">
              {items.map((item) => (
                <Chip
                  key={item.id}
                  add
                  picture={ingredientPicture(item.id)}
                  onClick={() => onToggle(item.id)}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
          </div>
        )
      })}
      {rest.length === 0 && <p className="text-sm text-on-surface-variant">足せる材料は、もうねえな</p>}
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="min-h-11 w-full text-sm font-bold text-secondary"
      >
        閉じるべ
      </button>
    </div>
  )
}
