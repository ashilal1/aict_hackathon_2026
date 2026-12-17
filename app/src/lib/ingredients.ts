// 材料の絵。images/ingredients/<pantry の id>.webp に置く（Higgsfield で作った。作り方は tools/granny-dance/README.md）
// 絵の無い材料（写真で見つかった、こづゆの材料に無いもの）は undefined を返し、名前だけで出す
const pictures = import.meta.glob<string>('../../../images/ingredients/*.webp', {
  eager: true,
  import: 'default',
})

const byId = new Map(
  Object.entries(pictures).map(([path, url]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.webp'.length),
    url,
  ]),
)

export function ingredientPicture(id: string | null | undefined): string | undefined {
  return id ? byId.get(id) : undefined
}

// 空の会津塗のお椀。選んだ材料がここへ飛び込む
export const BOWL_PICTURE = byId.get('bowl')
