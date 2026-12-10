import { cx } from '@/shared/lib/cx'

type TagListProps = {
  tags: string[]
  className?: string
}

export function TagList({ tags, className }: TagListProps) {
  if (tags.length === 0) {
    return null
  }

  return (
    <ul aria-label="Теги" className={cx('flex flex-wrap gap-2', className)}>
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-tag px-2 py-1 text-14">
          {tag}
        </li>
      ))}
    </ul>
  )
}
