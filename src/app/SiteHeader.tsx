import { PlaneTakeoff } from 'lucide-react'
import { Link } from 'react-router'

/**
 * Шапка в дусі Work.ua, але не копія: власний текстовий логотип, без їхньої графіки. «Light», підпис
 * під логотипом і слоган жартома повторюють їхні сезонний підпис «Аеропорт мрій» і слоган
 * «Сервіс пошуку роботи №1 в Україні».
 * Меню немає: усі сторінки досяжні зі списку, а посилання на нього вже дає логотип.
 * На мобільному слоган сховано, інакше шапка зайняла б три рядки.
 * Рамка фокуса тут біла: загальна кольору link на синьому фоні не видна
 */
export function SiteHeader() {
  return (
    <header className="bg-linear-288 from-brand from-30% to-brand-strong to-70% text-white">
      <div className="mx-auto flex max-w-320 items-center justify-between gap-4 px-4 py-2.5 md:px-10">
        <div className="flex flex-col gap-0.5">
          <Link
            to="/"
            className="flex w-fit items-center gap-2 rounded-5 focus-visible:outline-white"
          >
            <span className="text-24 font-bold tracking-tight">
              WORK<span className="text-18 font-semibold">.ua</span>
            </span>
            {/* Пробіл для скрінрідера: без нього назва посилання читається як «WORK.uaLight».
                У flex-контейнері він на розкладку не впливає */}{' '}
            <span className="rounded-full bg-accent px-2 py-0.5 text-12 font-semibold tracking-wide uppercase">
              Light
            </span>
          </Link>
          <p className="flex items-center gap-1 text-12 tracking-wider uppercase">
            Рейс до оферу для Гліба
            <PlaneTakeoff className="size-4 shrink-0" aria-hidden="true" />
          </p>
        </div>
        <p className="hidden text-15 md:block">Сервіс пошуку роботи №1 серед тестових завдань</p>
      </div>
    </header>
  )
}
