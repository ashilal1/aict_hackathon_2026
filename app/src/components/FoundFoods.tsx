import { Chip } from './parts'
import type { PantryItem, RecognizedFood } from '../data/types'
import { ingredientPicture } from '../lib/ingredients'

type Props = {
  foods: RecognizedFood[]
  pantry: PantryItem[]
  checked: Set<string>
  extras: Set<string>
  onToggle: (id: string) => void
  onToggleExtra: (name: string) => void
}

// 写真で見つかった食材と手で足した材料をすべて並べ、使うものを押して選ぶ
// AI は選ばない。kozuyu.json に無い食材も「自分で足すもの」として選べる
export function FoundFoods({ foods, pantry, checked, extras, onToggle, onToggleExtra }: Props) {
  const fromPicker: RecognizedFood[] = pantry
    .filter((item) => checked.has(item.id) && !foods.some((food) => food.pantryId === item.id))
    .map((item) => ({ name: item.label, pantryId: item.id }))
  const rows = [...foods, ...fromPicker]

  if (rows.length === 0) return null

  return (
    <ul className="flex flex-wrap gap-2">
      {rows.map(({ name, pantryId }) => {
        const label = pantryId ? pantry.find((item) => item.id === pantryId)?.label : undefined
        const on = pantryId ? checked.has(pantryId) : extras.has(name)
        return (
          <li key={name}>
            <Chip
              on={on}
              picture={ingredientPicture(pantryId)}
              onClick={() => (pantryId ? onToggle(pantryId) : onToggleExtra(name))}
            >
              {name}
              {/* こづゆの材料と名前が違うときは、どの材料として使うかを小さく添える。材料に無いものは「自分で足す」 */}
              {pantryId ? (
                label && label !== name && <span className="text-xs font-medium opacity-70">（{label}）</span>
              ) : (
                <span className="text-xs font-medium opacity-70">自分で足す</span>
              )}
            </Chip>
          </li>
        )
      })}
    </ul>
  )
}
