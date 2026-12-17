import { useSyncExternalStore } from 'react'

// ばあちゃんの声と、完成のときの音楽。Higgsfield で作った（作り方は tools/granny-dance/README.md）
// 音は、はじめは出さない。上のバーのスピーカーを押した人にだけ出す（電車の中などで急に鳴らないように）
const files = import.meta.glob<string>('../../../audio/*.mp3', { eager: true, import: 'default' })
const byName = new Map(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.mp3'.length), url]),
)

export type SoundName =
  | 'add-1'
  | 'add-2'
  | 'add-3'
  | 'add-4'
  | 'kaibashira'
  | 'mamefu'
  | 'judging'
  | 'real'
  | 'ok'
  | 'irreplaceable'
  | 'completion'
  | 'jingle'

const KEY = 'kozuyu-sound'
const listeners = new Set<() => void>()
let on = readSaved()

function readSaved() {
  try {
    return localStorage.getItem(KEY) === 'on'
  } catch {
    return false
  }
}

export function setSoundOn(next: boolean) {
  on = next
  try {
    localStorage.setItem(KEY, next ? 'on' : 'off')
  } catch {
    // 保存できなくても、開いている間は覚えておく
  }
  if (!next) {
    current?.pause()
    music?.pause()
  }
  listeners.forEach((listener) => listener())
}

export function useSoundOn() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => on,
    () => false,
  )
}

// 声は 1 つずつ。前の声が終わる前に次を鳴らすときは、前を止める（重なると聞き取れない）
let current: HTMLAudioElement | null = null

export function playSound(name: SoundName, volume = 1) {
  const url = byName.get(name)
  if (!on || !url) return
  current?.pause()
  const audio = new Audio(url)
  audio.volume = volume
  current = audio
  void audio.play().catch(() => {
    // 自動再生が止められたときは鳴らさない
  })
}

// 音楽は声とは別に鳴らす（お祝いの音楽の上に、ばあちゃんの声を重ねる）
let music: HTMLAudioElement | null = null

export function playMusic(name: SoundName, volume = 0.6) {
  const url = byName.get(name)
  if (!on || !url) return
  music?.pause()
  const audio = new Audio(url)
  audio.volume = volume
  music = audio
  void audio.play().catch(() => {})
}

// 画面を離れるときに止める
export function stopAll() {
  current?.pause()
  music?.pause()
}

const ADD_LINES: SoundName[] = ['add-1', 'add-2', 'add-3', 'add-4']
let lastAdd = -1

// 材料をお椀に入れたときのひとこと。豆麩と干し貝柱には決まったせりふ、ほかは同じせりふが続かないように選ぶ
export function playAddLine(id: string | null, random = Math.random) {
  if (id === 'kaibashira' || id === 'mamefu') return playSound(id)
  const choices = ADD_LINES.map((_, i) => i).filter((i) => i !== lastAdd)
  lastAdd = choices[Math.floor(random() * choices.length)]
  playSound(ADD_LINES[lastAdd])
}
