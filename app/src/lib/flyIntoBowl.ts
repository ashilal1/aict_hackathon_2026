// 画面に出ているお椀。材料を選ぶと、ここをめがけて絵が飛んでくる
let target: HTMLElement | null = null

// お椀が画面に出たら登録し、消えたら外す（外すときは、自分が登録したお椀のときだけ）
export function setBowlTarget(element: HTMLElement | null, previous?: HTMLElement | null) {
  if (element || target === previous) target = element
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 押したチップから、お椀まで材料の絵を放物線で飛ばす。お椀が画面に無いとき（判定の結果の画面など）は何もしない
export function flyIntoBowl(from: Element, picture: string) {
  if (!target || reduceMotion()) return
  const start = from.getBoundingClientRect()
  const end = target.getBoundingClientRect()
  const size = 48
  const x = start.left + start.width / 2 - size / 2
  const y = start.top + start.height / 2 - size / 2
  const dx = end.left + end.width / 2 - size / 2 - x
  const dy = end.top + end.height * 0.35 - size / 2 - y

  const img = document.createElement('img')
  img.src = picture
  img.alt = ''
  img.setAttribute('aria-hidden', 'true')
  Object.assign(img.style, {
    position: 'fixed',
    left: `${x}px`,
    top: `${y}px`,
    width: `${size}px`,
    height: `${size}px`,
    zIndex: '60',
    pointerEvents: 'none',
    filter: 'drop-shadow(0 6px 8px rgb(0 0 0 / 25%))',
  })
  document.body.append(img)

  // 上へふわっと上がってから、お椀へ落ちる
  const lift = Math.min(140, Math.max(60, Math.abs(dx) * 0.4))
  const bowl = target
  img
    .animate(
      [
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
        {
          transform: `translate(${dx * 0.45}px, ${Math.min(0, dy) * 0.45 - lift}px) scale(1.2) rotate(-18deg)`,
          offset: 0.45,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.45) rotate(20deg)`, opacity: 0.85 },
      ],
      { duration: 680, easing: 'cubic-bezier(0.3, 0, 0.4, 1)' },
    )
    .finished.then(() => {
      img.remove()
      // お椀がぽよんと揺れて受け止める
      bowl.animate(
        [
          { transform: 'scale(1) rotate(0deg)' },
          { transform: 'scale(1.14, 0.9) rotate(-4deg)', offset: 0.3 },
          { transform: 'scale(0.96, 1.06) rotate(3deg)', offset: 0.6 },
          { transform: 'scale(1) rotate(0deg)' },
        ],
        { duration: 420, easing: 'ease-out' },
      )
    })
    .catch(() => img.remove())
}
