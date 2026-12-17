import { useState } from 'react'
import type { KozuyuData, RecognizedFood } from '../data/types'
import { ActionBar, Chip, GrannySays, PageTitle, PrimaryButton, SectionTitle } from '../components/parts'
import { FoundFoods } from '../components/FoundFoods'
import { PhotoReader } from '../components/PhotoReader'
import { IngredientPicker } from '../components/IngredientPicker'
import { BowlTray } from '../components/Bowl'
import { ingredientPicture } from '../lib/ingredients'

type Props = {
  data: KozuyuData
  foods: RecognizedFood[]
  checked: Set<string>
  extras: Set<string>
  onToggle: (id: string) => void
  onToggleExtra: (name: string) => void
  onRecognized: (foods: RecognizedFood[]) => void
  onSubmit: () => void
  // 選んだ作り方（「お手軽に作るべ」など）。題の上に小さく出す
  eyebrow?: string
}

export function InputScreen({
  data,
  foods,
  checked,
  extras,
  onToggle,
  onToggleExtra,
  onRecognized,
  onSubmit,
  eyebrow,
}: Props) {
  const selectedCount = checked.size + extras.size
  const [photoRead, setPhotoRead] = useState(false)
  // お椀からのぞく絵。選んだ順に並べたいので、checked（Set は入れた順）から取る
  const pictures = [...checked].map(ingredientPicture).filter((src): src is string => Boolean(src))

  // 本物のこづゆに使う材料のうち、選ばれてもおらず、写真でも見つかっていないもの。見て思い出してもらう
  const realIds = new Set(data.parts.map((part) => part.realId))
  const foundIds = new Set(foods.map((food) => food.pantryId))
  const notFound = data.pantry.filter(
    (item) => realIds.has(item.id) && !checked.has(item.id) && !foundIds.has(item.id),
  )
  const showNotFound = (photoRead || checked.size > 0) && notFound.length > 0

  const handleRecognized = (found: RecognizedFood[]) => {
    setPhotoRead(true)
    onRecognized(found)
  }

  return (
    <>
      {/* スマホは 1 列。PC は左に「撮る」、右に「選ぶ」を並べる */}
      <div className="mx-auto grid w-full max-w-4xl flex-1 content-start gap-7 px-5 pt-6 pb-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-x-12 md:px-10 md:pt-10">
        <div className="enter flex flex-col gap-5 md:sticky md:top-28 md:self-start">
          <PageTitle eyebrow={eyebrow}>材料を見せてけさい</PageTitle>
          <GrannySays>{data.lines.greeting}</GrannySays>
          <PhotoReader onRecognized={handleRecognized} />
        </div>

        <div className="enter flex flex-col gap-7" style={{ animationDelay: '80ms' }}>
          <section>
            <SectionTitle
              note={
                foods.length + checked.size + extras.size > 0
                  ? '今日使うもんを、押して選んでけさい'
                  : 'まだねえな。写真を撮るか、下から選んでけさい'
              }
            >
              見つかった材料
            </SectionTitle>
            <FoundFoods
              foods={foods}
              pantry={data.pantry}
              checked={checked}
              extras={extras}
              onToggle={onToggle}
              onToggleExtra={onToggleExtra}
            />
          </section>

          {showNotFound && (
            <section>
              <SectionTitle note="本物のこづゆに使う材料だ。手元にあったら押して足してけさい">
                この食材はねえか？
              </SectionTitle>
              <div className="flex flex-wrap gap-2">
                {notFound.map((item) => (
                  <Chip
                    key={item.id}
                    add
                    picture={ingredientPicture(item.id)}
                    onClick={() => onToggle(item.id)}
                  >
                    {item.label}
                  </Chip>
                ))}
              </div>
            </section>
          )}

          <section>
            <SectionTitle>家にあるもんを足す</SectionTitle>
            <IngredientPicker pantry={data.pantry} checked={checked} onToggle={onToggle} />
          </section>
        </div>
      </div>

      <ActionBar>
        <BowlTray count={selectedCount} pictures={pictures} />
        <PrimaryButton onClick={onSubmit} disabled={selectedCount === 0}>
          ばあちゃんに見せるべ
        </PrimaryButton>
      </ActionBar>
    </>
  )
}
