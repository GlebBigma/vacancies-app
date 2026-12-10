import { Heart } from 'lucide-react'

import { cx } from '@/shared/lib/cx'

import { useToggleFavorite } from '../api/use-toggle-favorite'
import type { Vacancy } from '../api/schemas'

type FavoriteProps = {
  vacancy: Pick<Vacancy, 'id' | 'title' | 'isFavorite'>
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <Heart
      aria-hidden="true"
      className={cx('size-6 shrink-0', filled ? 'fill-accent text-accent' : 'text-ink')}
    />
  )
}

/** Сердечко в картці. Стан передає aria-pressed, тож назва не змінюється */
export function FavoriteIconButton({ vacancy }: FavoriteProps) {
  const { mutate } = useToggleFavorite(vacancy)

  return (
    <button
      type="button"
      aria-pressed={vacancy.isFavorite}
      aria-label={`Зберегти: ${vacancy.title}`}
      onClick={() => mutate(!vacancy.isFavorite)}
      className="flex size-11 cursor-pointer items-center justify-center rounded-10 hover:bg-page"
    >
      <HeartIcon filled={vacancy.isFavorite} />
    </button>
  )
}

/**
 * Кнопка «Зберегти» / «Збережено» на сторінці вакансії. Стан передає видимий текст, як у макеті,
 * тому без aria-pressed: перемикач за WAI-ARIA має незмінну назву, інакше скрінрідер прочитає
 * «Збережено, натиснуто».
 * Текст у збереженому стані accent-strong, а не accent з макета: accent на accent-soft дає 4.2:1
 */
export function FavoriteTextButton({ vacancy }: FavoriteProps) {
  const { mutate } = useToggleFavorite(vacancy)

  return (
    <button
      type="button"
      onClick={() => mutate(!vacancy.isFavorite)}
      className={cx(
        'flex h-11.5 w-full cursor-pointer items-center justify-center gap-2 rounded-10 border px-4 text-15/6 font-semibold md:w-auto',
        vacancy.isFavorite
          ? 'border-accent bg-accent-soft text-accent-strong'
          : 'border-line bg-surface text-ink hover:border-ink',
      )}
    >
      <HeartIcon filled={vacancy.isFavorite} />
      {vacancy.isFavorite ? 'Збережено' : 'Зберегти'}
    </button>
  )
}
