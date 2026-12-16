import { describe, expect, it } from 'vitest'
import { GRANNY_DANCE, GRANNY_FRONT, GRANNY_WAITING_DANCES, pickWaitingDance } from './granny'

// 画像が git に入っていないと、手元では動いても公開先でばあちゃんが消える
describe('ばあちゃんの画像', () => {
  it('止まっているときは、まっすぐ正面の画像を使う', () => {
    expect(GRANNY_FRONT).toMatch(/front\.webp/)
  })

  it('起動の演出では、起動用の踊りの動画を使う', () => {
    expect(GRANNY_DANCE).toMatch(/dance\.mp4/)
  })

  it('待っている間の踊りは 3 本あり、起動用とは別のもの', () => {
    expect(GRANNY_WAITING_DANCES).toHaveLength(3)
    expect(GRANNY_WAITING_DANCES).not.toContain(GRANNY_DANCE)
  })
})

describe('待っている間の踊りのえらび方', () => {
  it('同じ踊りが 2 回続かない', () => {
    let prev = pickWaitingDance()
    for (let i = 0; i < 50; i++) {
      const next = pickWaitingDance()
      expect(next).not.toBe(prev)
      prev = next
    }
  })

  it('3 本ともえらばれる', () => {
    const seen = new Set(Array.from({ length: 60 }, () => pickWaitingDance()))
    expect(seen.size).toBe(3)
  })
})
