import { describe, expect, it } from 'vitest'
import {
  cookingStepsFor,
  effortById,
  effortFor,
  wantsAuthenticButLacksDashi,
  withPreparation,
} from './effort'

describe('出汁にかける時間ごとの仮手順', () => {
  const recipeSteps = ['前の晩に、干し貝柱を水に浸けて戻す', '具を小さく切る', '鍋で煮る']

  it('選んだ出汁工程を最初に出す', () => {
    const effort = effortById('quick')
    expect(cookingStepsFor(recipeSteps, effort)[0]).toBe(effort.dashiMethod)
  })

  it('既存の前日工程と、新しい出汁工程を重複させない', () => {
    const steps = cookingStepsFor(recipeSteps, effortById('careful'))
    expect(steps.filter((step) => step.includes('前の晩に')).length).toBe(0)
    expect(steps).toHaveLength(recipeSteps.length)
  })
})

describe('材料から決まる出汁の取り方', () => {
  it('干し貝柱が無ければ、レンジのレシピなので出汁を別に取らない', () => {
    expect(effortFor(new Set(['dashinomoto']))).toBe('quick')
    expect(effortFor(new Set(['hotate_can']))).toBe('quick')
    expect(effortFor(new Set())).toBe('quick')
  })

  it('干し貝柱を選んでいれば、前日から取る', () => {
    expect(effortFor(new Set(['kaibashira']))).toBe('careful')
  })

  it('本格的を選んで干し貝柱が無いときだけ、そのことを伝える', () => {
    expect(wantsAuthenticButLacksDashi('authentic', 'quick')).toBe(true)
    expect(wantsAuthenticButLacksDashi('authentic', 'careful')).toBe(false)
    expect(wantsAuthenticButLacksDashi('easy', 'quick')).toBe(false)
  })
})

describe('材料ごとの下ごしらえ', () => {
  const steps = ['具を小さく切る', '鍋で煮る']

  it('里芋を選んだら、下ゆでを手順の前に足す', () => {
    expect(withPreparation(steps, new Set(['satoimo']))[0]).toContain('下ゆで')
  })

  it('麩を選んだら、最後に入れる手順を足す', () => {
    for (const id of ['mamefu', 'fu']) {
      expect(withPreparation(steps, new Set([id])).at(-1)).toContain('最後に麩を入れて')
    }
  })

  it('里芋も麩もなければ、手順は変えない', () => {
    expect(withPreparation(steps, new Set(['ninjin']))).toEqual(steps)
  })

  it('自分で足す食材は、具を扱う手順の前に一言添える', () => {
    const recipe = ['水を入れる', '具を小さく切る', '煮る']
    const result = withPreparation(recipe, new Set(), ['大根', '卵'])
    expect(result).toHaveLength(4)
    expect(result[1]).toContain('自分で足す大根・卵も')
    expect(result[2]).toBe('具を小さく切る')
  })

  it('具の手順が無ければ、最初に添える', () => {
    expect(withPreparation(['煮る'], new Set(), ['大根'])[0]).toContain('自分で足す大根も')
  })
})
