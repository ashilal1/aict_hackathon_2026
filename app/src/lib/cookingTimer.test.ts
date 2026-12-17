import { describe, expect, it } from 'vitest'
import { formatClock, minutesIn } from './cookingTimer'

describe('手順のタイマー', () => {
  it('手順の文から分数を読む', () => {
    expect(minutesIn('ラップをして、600Wのレンジに12分かけてけさい')).toBe(12)
    expect(minutesIn('弱火で約15分煮るべ')).toBe(15)
  })

  it('時間の無い手順と、一晩の待ちはタイマーにしない', () => {
    expect(minutesIn('具を小さく切ってけさい')).toBeNull()
    expect(minutesIn('前の晩に、干し貝柱を水に浸けて戻すべ')).toBeNull()
  })

  it('残り時間を分と秒で出す', () => {
    expect(formatClock(725)).toBe('12:05')
    expect(formatClock(0.2)).toBe('0:01')
    expect(formatClock(-3)).toBe('0:00')
  })
})
