import koboshi from '../../../images/okiagari-koboshi.webp'

// 起き上がり小法師と、朱・金・藍の紙が降ってくる。一度降ったら消える（key を変えるとまた降る）
// 位置や速さは描くたびに変わらないよう、決まった式で散らす
const PIECES = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1
  return {
    left: r(1) * 100,
    delay: r(2) * 700,
    duration: 2200 + r(3) * 1400,
    drift: (r(4) - 0.5) * 160,
    spin: (r(5) - 0.5) * 900,
    koboshi: i % 4 === 0,
    size: i % 4 === 0 ? 30 + r(6) * 16 : 8 + r(6) * 8,
    color: ['#a8321f', '#e8d5a3', '#b8862b', '#24305a', '#e2553c'][i % 5],
  }
})

export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {PIECES.map((piece, i) => {
        const style = {
          left: `${piece.left}%`,
          width: piece.size,
          height: piece.koboshi ? piece.size : piece.size * 1.6,
          animationDelay: `${piece.delay}ms`,
          animationDuration: `${piece.duration}ms`,
          '--drift': `${piece.drift}px`,
          '--spin': `${piece.spin}deg`,
        } as React.CSSProperties
        return piece.koboshi ? (
          <img key={i} src={koboshi} alt="" className="confetti object-contain" style={style} />
        ) : (
          <span key={i} className="confetti rounded-[2px]" style={{ ...style, background: piece.color }} />
        )
      })}
    </div>
  )
}
