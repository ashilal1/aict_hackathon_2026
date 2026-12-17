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

## 3. ほかの素材（2026-12-17 追加）

山場の演出（`docs/ui-design.md` の「7. ここぞの山場」）で使う素材。どれも Higgsfield で作った。

### 判定への反応の動画（`images/kozuyu-onbachan/react-*.mp4`）

- Seedance 2.5（omni_reference）、4 秒、1:1、480p の下書き、音なし。`start_image` と `end_image` に front.png（白い背景の正面の画像）
- プロンプトは上の A と同じ書き出し（白い背景・カメラ固定・ばあちゃんの見た目）で、動きだけを変えた
  - `react-nod.mp4`（本物）: 誇らしそうに 2 回うなずき、帯をぽんとたたく（job `0aeca206-f81c-4986-be85-b8b4d0dc4980`）
  - `react-thumbs.mp4`（代用OK）: 小さく跳ねて親指を立て、ウインクする（job `6dbc3c9c-ebbf-493c-9a29-6594c20bf80a`）
  - `react-shake.mp4`（代わりがきかねえ）: 困った顔で首を振り、人さし指を振る（job `24681643-e9da-49b5-b4b0-c581eb8ac66e`）
- 丸い窓に出すので、上半身だけを切り出して 320px 四方にした。うなずく動画だけは最初から上半身に寄った絵で出てきたので、切る範囲を変えている

```bash
enc() { ffmpeg -y -i "$1" -an -vf "setpts=PTS/1.25,$2,scale=320:320:flags=lanczos,colorlevels=rimax=0.94:gimax=0.94:bimax=0.94,fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 26 -movflags +faststart "$3"; }
enc nod.mp4    "crop=525:525:58:8"   images/kozuyu-onbachan/react-nod.mp4
enc thumbs.mp4 "crop=320:320:160:10" images/kozuyu-onbachan/react-thumbs.mp4
enc shake.mp4  "crop=320:320:160:10" images/kozuyu-onbachan/react-shake.mp4
```

### 一緒に作っている間の動画（`images/kozuyu-onbachan/cook-*.mp4`）

- 作る画面の左上の丸い窓で、2 本を交互に流す（1 本ごとに 1.6 秒休む）。手順を 1 つ終えるたびに、`react-thumbs.mp4` で親指を立ててから戻る（`components/CookingGranny.tsx`）
- 判定への反応の動画と同じ作り方で 5 秒。手には何も持たせない（道具が急に出てくると、正面の画像とつながらないため）
  - `cook-a.mp4`: 両手で鍋をかき混ぜるしぐさをし、身を乗り出して匂いをかいで笑う（job `69ca245e-7b6a-4f61-a0cf-f919c8f762ec`）
  - `cook-b.mp4`: 手を上げて身ぶりで教え、前を指さし、手をたたいて小さくガッツポーズ（job `3da9ff47-f16d-469f-bf30-ce04b1d1b6f2`）
- `enc` と同じ切り方（`crop=320:320:160:10`）で、速さは 1.1 倍

### 食べた人の評価の動画（`images/kozuyu-onbachan/taste-*.mp4`・`taste.webp`）

- 評価の画面の左上で、ばあちゃんがこづゆを食べる。最初に `taste-arrive.mp4` で赤べこが右から歩いてきて横に寄り、そのあとは `taste-loop.mp4` をくり返す（1 本ごとに 1.8 秒休む）。動きを減らす設定では `taste.webp`（`taste-loop.mp4` の最初の 1 枚）を出す（`components/TastingGranny.tsx`）
- 道具（お椀と箸）と赤べこを持たせるため、`front.png` から始めずに、先に絵を 2 枚作った（nano_banana_3、正方形）
  - 食べている絵: `front.png` と `images/akabeko.webp`（白い背景にしたもの）を参考に、箸とお椀を持って目を細め、足もとに赤べこが寄っている（job `424b0268-cc6f-412f-a6bc-10c9f37818d5`）
  - 同じ絵から赤べこだけを消したもの（job `6ab2268b-4a6b-4be7-8ec1-f029e17bc254`）。ばあちゃんの部分は 1 画素も変わっていないことを確かめた
- 動画は Seedance 2.5（omni_reference、480p、1:1、5 秒、音なし）
  - `taste-arrive.mp4`: 最初 = 赤べこなし、最後 = 食べている絵。食べて味わう間に赤べこが右から歩いてくる（job `c050488c-efff-40f6-a0f5-7c86dfe0c569`）
  - `taste-loop.mp4`: 最初も最後も食べている絵。もう一口食べて味わい、赤べこは横で首を振る（job `c8abb842-45c7-4f89-bd7d-28cf587cfaee`）
- 縦長に切り出す。赤べこが右端から入ってくるので、右は端まで残す

```bash
ffmpeg -i in.mp4 -an -vf "crop=460:628:180:12,scale=280:382:flags=lanczos,colorlevels=rimax=0.94:gimax=0.94:bimax=0.94,fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 26 -movflags +faststart taste-loop.mp4
```

### お祝いの踊り（`images/kozuyu-onbachan/dance-celebrate.mp4`）

- 上と同じ作り方で 5 秒。ばんざいして、手をたたきながら盆踊りのように回り、正面で止まる（job `617f1b54-1ac2-404f-8e76-7b5c1379921d`）
- `SKIP=0.05 SIZE=640 CROP_X=0 CROP_Y=0 tools/granny-dance/render.sh <mp4> images/kozuyu-onbachan/dance-celebrate.mp4`（最後の 1 枚が front.webp とほぼ同じ位置になる）

### 磐梯山と鶴ヶ城の動く景色（`images/aizu-landscape.mp4`）

- `images/aizu-landscape.webp` を `start_image` と `end_image` に入れ、Seedance 2.5、5 秒、16:9、720p、音なし。雲が流れ、田んぼの光と草木が揺れ、鳥が遠くを飛ぶ（job `39f0f0a1-4ab8-4070-ba9f-d29a87d9cadc`）
- 最初と最後が同じ絵なので、くり返し流してもつなぎ目が見えない。960×540 に縮めた

### 材料の絵（`images/ingredients/<pantry の id>.webp`）

- nano_banana_3、1:1、1k、透過 PNG。画風の参考に赤べこの絵（`images/akabeko.webp`）を `image_references` で渡した
- プロンプトの形: 「（材料の見た目）. Single food icon, centered, three-quarter view, soft painted semi-realistic illustration with gentle studio light and soft shadow, same art style as the reference toy (only the style, not the subject). Transparent background, no text.」
- 余白を切って正方形にし、192px（お椀 `bowl.webp` だけ 512px）の webp にした
- 新しい材料を kozuyu.json の pantry に足したら、同じ形で絵を作り、id と同じ名前で置く（絵が無くても名前だけで動く）

### ばあちゃんの声（`audio/*.mp3`）

- Seed Audio 1.0（`seed_audio`）、プリセットの声 Vera（voice_id `0c51919f-0756-5f8d-8169-026a339d8fd7`）、`speech_rate: -10`。プロンプトはせりふだけを書く（声の説明を英語で足すと失敗した）
- 前後の無音を切り、音量をそろえて 64kbps のモノラルにした

| ファイル                        | せりふ                                                                                                             | 鳴る場面                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `add-1`〜`add-4`                | おお、いいもん持ってきたなし／それ、こづゆさ入れっぺ／うんうん、いい感じだなし／ほれ、お椀がにぎやかになってきたべ | 材料をお椀に入れたとき（続けて同じにならない） |
| `kaibashira`                    | 干し貝柱！こいつぁ本物だなし                                                                                       | 干し貝柱を入れたとき                           |
| `mamefu`                        | 豆麩は、こづゆの顔だかんな                                                                                         | 豆麩を入れたとき                               |
| `judging`                       | どれどれ、ばあちゃんが見てみっからな                                                                               | 判定を見始めたとき                             |
| `real` / `ok` / `irreplaceable` | 本物だ！えらいなし／代わりでも、ちゃんとうめえぞ／これだけは、会津で食ってけらんしょ                               | 判定の結果で、その判定が最初に出たとき         |
| `completion`                    | できたなし！会津で、待ってっからな                                                                                 | できあがり                                     |

```bash
ffmpeg -i in.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5" -ac 1 -ar 24000 -b:a 64k audio/<名前>.mp3
```

### できあがりの音楽（`audio/jingle.mp3`）

- ElevenLabs Music v2.5、7 秒、歌なし。三味線・太鼓・手拍子・篠笛で、最後に三味線の和音と太鼓でしめる短いお祭りの音楽
- `loudnorm=I=-16:TP=-1.5`、96kbps
