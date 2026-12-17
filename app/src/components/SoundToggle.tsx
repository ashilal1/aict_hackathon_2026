import { setSoundOn, useSoundOn } from '../lib/sound'

// ばあちゃんの声と音楽を出すかどうか。はじめは消してある
export function SoundToggle() {
  const on = useSoundOn()
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? 'ばあちゃんの声を消す' : 'ばあちゃんの声を出す'}
      onClick={() => setSoundOn(!on)}
      className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-kin transition-colors duration-200 ease-standard hover:bg-kin/15"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor" strokeLinejoin="round" />
        {on ? (
          <>
            <path d="M15.5 9a4 4 0 0 1 0 6" strokeLinecap="round" />
            <path d="M18 6.5a7.5 7.5 0 0 1 0 11" strokeLinecap="round" />
          </>
        ) : (
          <path d="M16 9.5l5 5m0-5l-5 5" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}
