// ばあちゃんの画像と踊りの動画。ビルド時に Vite が取り込む
// 止まっているとき（顔アイコンと、踊りの前後）は、まっすぐ正面を向いた 1 枚を使う
import front from '../../../images/kozuyu-onbachan/front.webp'
// 踊りの動画は Higgsfield（Seedance 2.5）で front.webp から作った。作り方は tools/granny-dance/README.md
// どれも最初と最後の 1 枚が front.webp と同じ形なので、止まった画像と切り替えても、続けて流しても跳ばない
// 背景は白。画面では mix-blend-mode: multiply で背景に重ねる
// 起動の演出：くるくる回ってから床でウィンドミルして、正面で止まる
import dance from '../../../images/kozuyu-onbachan/dance.mp4'
// 待っている間（材料の判定・写真の読み取り）：毎回この 3 本からえらぶ
import danceA from '../../../images/kozuyu-onbachan/dance-a.mp4'
import danceB from '../../../images/kozuyu-onbachan/dance-b.mp4'
import danceC from '../../../images/kozuyu-onbachan/dance-c.mp4'
// 完成のお祝い：ばんざいして盆踊りのように回り、正面で止まる（dance.mp4 と同じく front.webp と位置がそろう）
import danceCelebrate from '../../../images/kozuyu-onbachan/dance-celebrate.mp4'
// 判定の結果への反応。上半身だけを切り出した 320px 四方（丸い窓に出す）
import reactNod from '../../../images/kozuyu-onbachan/react-nod.mp4'
import reactThumbs from '../../../images/kozuyu-onbachan/react-thumbs.mp4'
import reactShake from '../../../images/kozuyu-onbachan/react-shake.mp4'
// 一緒に作っている間：鍋をかき混ぜて匂いをかぐ／身ぶりで教えて励ます。上半身の 320px 四方
import cookA from '../../../images/kozuyu-onbachan/cook-a.mp4'
import cookB from '../../../images/kozuyu-onbachan/cook-b.mp4'
// 食べた人の評価：こづゆを食べて味わう。赤べこが右から歩いてきて（arrive）、横でうなずく（loop）。全身を縦長に切り出した 280×382
import tasteStill from '../../../images/kozuyu-onbachan/taste.webp'
import tasteArrive from '../../../images/kozuyu-onbachan/taste-arrive.mp4'
import tasteLoop from '../../../images/kozuyu-onbachan/taste-loop.mp4'

export const GRANNY_FRONT = front
export const GRANNY_DANCE = dance
export const GRANNY_WAITING_DANCES = [danceA, danceB, danceC]
export const GRANNY_CELEBRATE = danceCelebrate
// 本物 → 胸を張ってうなずく、代用OK → 親指を立てる、代わりがきかねえ → 首を振る
export const GRANNY_REACTIONS = { real: reactNod, ok: reactThumbs, irreplaceable: reactShake } as const
export type ReactionVerdict = keyof typeof GRANNY_REACTIONS
export const GRANNY_COOKING = [cookA, cookB]
export const GRANNY_TASTING = { still: tasteStill, arrive: tasteArrive, loop: tasteLoop }

const loads = new Map<string, Promise<string | null>>()

// 動画を先に読み込んでおき、端末の中の URL を返す。失敗したら null を返し、次はやり直す
// 再生の途中で通信を待つと止まって見えるので、最後まで読み込んでから使う
export function loadVideo(url: string) {
  let load = loads.get(url)
  if (!load) {
    load = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status}`)
        return response.blob()
      })
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => {
        loads.delete(url)
        return null
      })
    loads.set(url, load)
  }
  return load
}

export const loadDanceVideo = () => loadVideo(GRANNY_DANCE)
export const loadWaitingDances = () => Promise.all(GRANNY_WAITING_DANCES.map(loadVideo))
// 判定の結果・作る・完成・評価の画面で使う動画。判定を待っている間に読み込んでおく
export const loadLaterVideos = () =>
  Promise.all(
    [
      ...Object.values(GRANNY_REACTIONS),
      ...GRANNY_COOKING,
      GRANNY_TASTING.arrive,
      GRANNY_TASTING.loop,
      GRANNY_CELEBRATE,
    ].map(loadVideo),
  )

let lastWaiting = -1

// 待っている間の踊りを 1 本えらぶ。同じ踊りが 2 回続かないようにする
export function pickWaitingDance(random = Math.random) {
  const choices = GRANNY_WAITING_DANCES.map((_, i) => i).filter((i) => i !== lastWaiting)
  lastWaiting = choices[Math.floor(random() * choices.length)]
  return GRANNY_WAITING_DANCES[lastWaiting]
}
