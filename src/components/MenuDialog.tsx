import { useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { categories, menuItems, type MenuItem } from "@/data/menu"
import type { Lang } from "@/i18n"
import { useModalSwipe } from "@/lib/useModalSwipe"

type MenuDialogProps = {
  item: MenuItem | null
  lang: Lang
  closeLabel: string
  ingredientsLabel: string
  prevLabel: string
  nextLabel: string
  sectionsLabel: string
  onClose: () => void
  onSelect: (item: MenuItem) => void
}

function wrapIndex(index: number, total: number) {
  return ((index % total) + total) % total
}

export function MenuDialog({
  item,
  lang,
  closeLabel,
  ingredientsLabel,
  prevLabel,
  nextLabel,
  sectionsLabel,
  onClose,
  onSelect,
}: MenuDialogProps) {
  const detailsRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(-1)
  const index = item ? menuItems.findIndex((entry) => entry.id === item.id) : -1
  indexRef.current = index
  const category = item
    ? categories.find((entry) => entry.id === item.category)
    : undefined
  const swipeHandlers = useModalSwipe((delta) => {
    if (indexRef.current < 0) return
    showAt(indexRef.current + delta)
  })

  function showAt(nextIndex: number) {
    onSelect(menuItems[wrapIndex(nextIndex, menuItems.length)])
  }

  function showSection(sectionId: MenuItem["category"]) {
    const first = menuItems.find((entry) => entry.category === sectionId)
    if (first) onSelect(first)
  }

  function step(delta: number) {
    if (index < 0) return
    showAt(index + delta)
  }

  useEffect(() => {
    if (!item) return

    const onKeyDown = (event: KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl"
      if (event.key === "ArrowRight") {
        event.preventDefault()
        step(rtl ? -1 : 1)
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        step(rtl ? 1 : -1)
      }
      if (event.key === "ArrowDown") {
        event.preventDefault()
        const current = categories.findIndex((entry) => entry.id === item.category)
        showSection(categories[wrapIndex(current + 1, categories.length)].id)
      }
      if (event.key === "ArrowUp") {
        event.preventDefault()
        const current = categories.findIndex((entry) => entry.id === item.category)
        showSection(categories[wrapIndex(current - 1, categories.length)].id)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [item, index])

  useEffect(() => {
    detailsRef.current?.scrollTo({ top: 0 })
  }, [item?.id])

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        closeLabel={closeLabel}
        className="flex w-[min(calc(100dvw-2.75rem-var(--safe-left)-var(--safe-right)),45rem,calc((100dvh-1.25rem-var(--safe-top)-var(--safe-bottom)-var(--mobile-nav-space)-13rem)*4/3))] flex-col gap-0 overflow-visible overflow-y-visible bg-[#070b16]"
      >
        {item && category && (
          <div
            className="relative flex min-h-0 flex-1 flex-col touch-pan-y select-none"
            {...swipeHandlers}
          >
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[0.5rem]">
            <div className="relative shrink-0">
              <img
                src={item.image}
                alt={item.name[lang]}
                className="aspect-[4/3] w-full rounded-t-[0.5rem] object-cover"
              />
            </div>

            <div
              ref={detailsRef}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              <div
                className="flex flex-wrap gap-2 px-5 pt-4 sm:px-6"
                role="tablist"
                aria-label={sectionsLabel}
              >
                {categories.map((entry) => {
                  const active = entry.id === item.category
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => showSection(entry.id)}
                      className={`rounded-full px-3 py-1.5 text-xs tracking-[0.08em] transition ${
                        active
                          ? "bg-[#b18c58] text-[#0c1326]"
                          : "border border-white/15 text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {entry.label[lang]}
                    </button>
                  )
                })}
              </div>

              <DialogHeader>
                <p className="flex items-baseline gap-3">
                  <span className="text-[1.4em] leading-tight text-[#f3d7a1]">
                    {item.price}
                  </span>
                  <span className="text-xs tracking-[0.16em] text-white/40">
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(menuItems.length).padStart(2, "0")}
                  </span>
                </p>
                <DialogTitle>{item.name[lang]}</DialogTitle>
                <DialogDescription>{item.summary[lang]}</DialogDescription>
              </DialogHeader>
              <div className="px-5 pb-5 pt-1 sm:px-6 sm:pb-6">
                <p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/40">
                  {ingredientsLabel}
                </p>
                <p className="text-sm leading-7 text-white/75">{item.detail[lang]}</p>
              </div>
            </div>
          </div>
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute start-0 top-1/2 z-20 -translate-y-1/2 touch-manipulation rounded-full border border-white/20 bg-[#0c1326] p-2.5 text-white hover:bg-[#1a2744] ltr:-translate-x-1/2 rtl:translate-x-1/2"
              aria-label={prevLabel}
            >
              <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute end-0 top-1/2 z-20 -translate-y-1/2 touch-manipulation rounded-full border border-white/20 bg-[#0c1326] p-2.5 text-white hover:bg-[#1a2744] ltr:translate-x-1/2 rtl:-translate-x-1/2"
              aria-label={nextLabel}
            >
              <ChevronRight className="h-5 w-5 rtl:rotate-180" />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
