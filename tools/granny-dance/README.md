# ばあちゃんのブレイクダンス動画（images/kozuyu-onbachan/dance*.mp4）

アプリを開くと、ばあちゃんがブレイクダンスをして正面でピタッと止まり、目の機械のあたりがキランと光る。
その踊りの動画の作り方。キランの光と題名は動画に入れず、`app/src/screens/SplashScreen.tsx` で描いている。

## 1. Higgsfield で作る

- モデル: Seedance 2.5（`seedance_2_5`、mode `omni_reference`）
- 入れる画像: `front.webp` を白い背景に置いた PNG。**`start_image` と `end_image` の両方にこの画像を入れる**
  （最初と最後の 1 枚が止まった画像と同じ形になるので、画面で切り替えても跳ばない）
- 5 秒、1:1、音なし。480p の下書き（15 クレジット）で何本か作って選ぶ
- 下書きを 4 本作り、使い分けている（プロンプトは踊り方だけを変えた。A のプロンプトを下に載せる）

| ファイル      | 使う場面     | 下書き                                | Higgsfield の job                      | render.sh の値                           |
| ------------- | ------------ | ------------------------------------- | -------------------------------------- | ---------------------------------------- |
| `dance.mp4`   | 起動の演出   | D（くるくる回る → ウィンドミル）      | `04f4a25c-1525-4106-b4fd-5f8aed5569df` | `SKIP=0.05 SIZE=640 CROP_X=0 CROP_Y=0`   |
| `dance-a.mp4` | 待っている間 | A（ステップ → ウィンドミル → 逆立ち） | `0698d1ae-ba8b-4a7b-b8ad-81c38aec06a8` | 既定値                                   |
| `dance-b.mp4` | 待っている間 | B（こま回り → バックスピン）          | `cb676dc1-f789-4abc-af18-05c23ad3c610` | `SKIP=0.05 SIZE=693 CROP_X=20 CROP_Y=22` |
| `dance-c.mp4` | 待っている間 | C（フットワーク → 片手フリーズ）      | `e609747c-f1e8-46c3-b70d-a8125464d565` | `SKIP=0.2 SIZE=701 CROP_X=27 CROP_Y=26`  |

A のプロンプト:

```text
Pure plain white background, static locked-off camera, the whole body always in frame. The cheerful elderly
Japanese grandmother from the image (indigo striped kimono, golden obi, silver hair bun, small translucent cyber
eyepiece over one eye, headset mic) suddenly bursts into an energetic breakdance: quick toprock footwork, drops to
the floor into a fast windmill spin with kimono sleeves flaring, then a short headspin, then pops back up and lands
exactly in her original calm standing pose, hands folded, smiling at the camera. Consistent face, kimono and
eyepiece. Fun, playful, smooth motion. No other people, no text.
```

## 2. アプリで使える形にする

```bash
SKIP=0.05 SIZE=640 CROP_X=0 CROP_Y=0 tools/granny-dance/render.sh <Higgsfield の mp4> images/kozuyu-onbachan/dance.mp4
```

最初の止まっている所を切り、1.4 倍速にし、背景を真っ白にして、最後の 1 枚の大きさと位置を `front.webp` に合わせる。
別の動画に差し替えるときは、最後の 1 枚と `front.webp` を重ねて見て `SIZE` / `CROP_X` / `CROP_Y` を決め直す
（人物の上下の端が front.webp と同じ高さになるように拡大し、ずれた分を切る）。
