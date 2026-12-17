// 手順の文から、タイマーにかける分数を読む（「レンジに12分」「約15分」など）
// 前の晩から戻すような長い待ちは、タイマーにしない
export function minutesIn(step: string): number | null {
  if (step.includes('前の晩') || step.includes('一晩')) return null
  const match = step.match(/(\d+)\s*分/)
  if (!match) return null
  const minutes = Number(match[1])
  return minutes > 0 && minutes <= 120 ? minutes : null
}

// 残り秒を「12:05」の形にする
export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`
}
