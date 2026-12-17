import { useEffect, useRef } from 'react'
import { BOWL_PICTURE } from '../lib/ingredients'
import { setBowlTarget } from '../lib/flyIntoBowl'

// お椀と、入っている材料の数。最後に入れた 3 つの絵がお椀からのぞく
export function BowlTray({ count, pictures }: { count: number; pictures: string[] }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    setBowlTarget(element)
    return () => setBowlTarget(null, element)
  }, [])

  const peek = pictures.slice(-3)

  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <div ref={ref} className="relative h-16 w-[72px]">
        {peek.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt=""
            aria-hidden
            className="pop-in absolute h-8 w-8 object-contain"
            style={{ left: 8 + i * 16, top: i === 1 ? -2 : 4, rotate: `${(i - 1) * 14}deg` }}
          />
        ))}
        {BOWL_PICTURE && (
          <img
            src={BOWL_PICTURE}
            alt=""
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-12 w-full object-contain"
          />
        )}
      </div>
      <p className="text-xs leading-tight text-on-surface-variant">
        <span className="block font-mincho text-2xl font-bold text-on-surface">{count}</span>
        つの材料で
      </p>
    </div>
  )
}
