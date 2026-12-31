import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { useModalSwipe } from "@/lib/useModalSwipe"
import {
  clamp,
  prefersReducedMotion,
  smoothstep,
  stickyProgress,
  subscribeScrollFrame,
} from "@/lib/scrollMotion"

type Photo = {
  src: string
  alt: string
}

type PhotoRiverProps = {
  photos: readonly Photo[]
  kicker: string
  title: string
  body: string
  hint: string
  closeLabel: string
  prevLabel: string
  nextLabel: string
}

const UNFOLD_END = 0.2

function unfoldProgress(progress: number) {
  return smoothstep(clamp(progress / UNFOLD_END))
}

function riverProgress(progress: number) {
  return clamp((progress - UNFOLD_END) / (1 - UNFOLD_END))
}

export function PhotoRiver({
  photos,
  kicker,
  title,
  body,
  hint,
  closeLabel,
  prevLabel,
  nextLabel,
}: PhotoRiverProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const activeIndexRef = useRef<number | null>(null)
  const activePhoto = activeIndex === null ? null : photos[activeIndex]
  activeIndexRef.current = activeIndex
  const swipeHandlers = useModalSwipe((delta) => {
    const index = activeIndexRef.current
    if (index === null) return
    showPhoto(index + delta)
  })

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduceMotion(motion.matches)
    sync()
    motion.addEventListener("change", sync)
    return () => motion.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    const progressBar = progressRef.current
    if (!section || !viewport || !track) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let current = 0
    let target = 0
    let mouseShift = 0
    let frame = 0

    const maxOffset = () =>
      Math.max(0, track.scrollWidth - viewport.clientWidth)

    const direction = () =>
      document.documentElement.dir === "rtl" ? 1 : -1

    const applyScene = (progress: number) => {
      const unfold = unfoldProgress(progress)
      const river = riverProgress(progress)
      const max = maxOffset()
      const spread = unfold < 0.5 ? 0 : smoothstep((unfold - 0.5) / 0.5)
      const fan =
        unfold < 0.42
          ? unfold / 0.42
          : unfold < 0.72
            ? 1 - (unfold - 0.42) / 0.3
            : 0
      const shift = spread >= 1 ? mouseShift : 0
      const offset = direction() * clamp(river * max + shift, 0, max)
      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`

      const cards = track.querySelectorAll<HTMLElement>("[data-river-card]")
      const viewMid = viewport.clientWidth / 2
      const mid = (cards.length - 1) / 2

      cards.forEach((card, index) => {
        const stackedX = viewMid - (card.offsetLeft + card.offsetWidth / 2)
        const deck = 1 - spread
        const x = stackedX * deck + deck * index * 7
        const y = deck * index * 3
        const rotation = (fan * 2.2 + deck * 0.7) * (index - mid)
        const scale = 1 - deck * Math.min(0.1, index * 0.008)
        card.style.zIndex = String(cards.length - index)
        card.style.transformOrigin = "50% 78%"
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(3)})`

        const image = card.querySelector<HTMLElement>("[data-river-image]")
        if (!image) return
        if (spread < 1) {
          image.style.transform = "translate3d(0, 0, 0) scale(1.16)"
          return
        }
        const rect = card.getBoundingClientRect()
        const viewRect = viewport.getBoundingClientRect()
        const cardMid = rect.left - viewRect.left + rect.width / 2
        const drift = clamp((cardMid - viewMid) / Math.max(viewMid, 1), -1, 1)
        image.style.transform = `translate3d(${(drift * -8).toFixed(2)}%, 0, 0) scale(1.16)`
      })

      if (progressBar) {
        progressBar.style.transform = `scaleX(${river.toFixed(4)})`
      }
    }

    const tick = () => {
      frame = 0
      current += (target - current) * 0.12
      if (Math.abs(target - current) < 0.0008) current = target
      applyScene(current)
      if (current !== target) frame = window.requestAnimationFrame(tick)
    }

    const requestPaint = () => {
      target = stickyProgress(section)
      if (motion.matches || prefersReducedMotion()) {
        current = target
        track.style.transform = "none"
        track.querySelectorAll<HTMLElement>("[data-river-card]").forEach((card) => {
          card.style.transform = "none"
        })
        return
      }
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    const update = () => {
      requestPaint()
      return false
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      if (activeIndexRef.current !== null) return
      if (unfoldProgress(current) < 1) return
      const rect = viewport.getBoundingClientRect()
      const x = clamp((event.clientX - rect.left) / Math.max(rect.width, 1))
      mouseShift = (x - 0.5) * Math.min(180, viewport.clientWidth * 0.16)
      requestPaint()
    }

    const onPointerLeave = () => {
      mouseShift = 0
      requestPaint()
    }

    const unsubscribe = subscribeScrollFrame(update)
    viewport.addEventListener("pointermove", onPointerMove, { passive: true })
    viewport.addEventListener("pointerleave", onPointerLeave)
    motion.addEventListener("change", update)
    window.addEventListener("resize", update)
    update()

    return () => {
      unsubscribe()
      viewport.removeEventListener("pointermove", onPointerMove)
      viewport.removeEventListener("pointerleave", onPointerLeave)
      motion.removeEventListener("change", update)
      window.removeEventListener("resize", update)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [photos.length, reduceMotion])

  useEffect(() => {
    if (activeIndex === null) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault()
        setActiveIndex((index) =>
          index === null ? index : (index + 1) % photos.length
        )
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        setActiveIndex((index) =>
          index === null ? index : (index - 1 + photos.length) % photos.length
        )
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [activeIndex, photos.length])

  function showPhoto(next: number) {
    const total = photos.length
    setActiveIndex(((next % total) + total) % total)
  }

  return (
    <section
      ref={sectionRef}
      className={
        reduceMotion
          ? "relative bg-[var(--section-gallery)] py-16"
          : "relative h-[640vh] bg-[var(--section-gallery)] md:h-[700vh]"
      }
    >
      <div
        className={
          reduceMotion
            ? "relative"
            : "sticky top-[4.75rem] flex h-[calc(100dvh-4.75rem-var(--mobile-nav-space))] flex-col overflow-hidden sm:top-[5.25rem] sm:h-[calc(100dvh-5.25rem-var(--mobile-nav-space))] md:top-[5.75rem] md:h-[calc(100dvh-5.75rem)]"
        }
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pt-5 sm:px-5 sm:pt-7">
          <div className="max-w-2xl">
            <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
              {kicker}
            </p>
            <h2 className="font-title mt-2 text-3xl sm:text-4xl md:text-5xl">
              {title}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/70 sm:mt-4 sm:text-base">
              {body}
            </p>
            <p className="mt-3 text-xs tracking-[0.08em] text-white/45">
              {hint}
            </p>
          </div>
        </div>

        <div
          ref={viewportRef}
          className={
            reduceMotion
              ? "mt-8 overflow-x-auto px-4 pb-4 sm:px-5"
              : "relative mt-6 min-h-0 flex-1 overflow-hidden sm:mt-8"
          }
        >
          <div
            ref={trackRef}
            className={
              reduceMotion
                ? "flex w-max gap-4"
                : "photo-river-track relative flex h-full w-max items-stretch gap-4 px-4 will-change-transform sm:gap-6 sm:px-8"
            }
          >
            {photos.map((photo, index) => (
              <figure
                key={photo.src}
                data-river-card
                className="photo-river-card relative h-[46vh] w-[min(72vw,340px)] shrink-0 overflow-hidden rounded-[0.5rem] will-change-transform sm:h-[52vh] sm:w-[min(42vw,420px)] md:h-[58vh] md:w-[min(34vw,460px)]"
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className="absolute inset-0 z-[1] cursor-pointer"
                  aria-label={photo.alt}
                >
                  <img
                    data-river-image
                    src={photo.src}
                    alt=""
                    className="photo-river-image absolute inset-0 h-full w-full object-cover will-change-transform"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--section-gallery)]/80 to-transparent px-4 py-4 text-start text-xs tracking-[0.16em] text-white/70">
                    {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                  </span>
                </button>
              </figure>
            ))}
          </div>
        </div>

        {!reduceMotion && (
          <div className="mx-auto mb-6 mt-5 h-[2px] w-[min(72vw,28rem)] overflow-hidden rounded-full bg-white/10 sm:mb-8">
            <div
              ref={progressRef}
              className="h-full origin-left bg-[#f3d7a1] will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        )}
      </div>

      <Dialog
        open={activePhoto !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null)
        }}
      >
        <DialogContent
          closeLabel={closeLabel}
          className="w-[min(calc(100dvw-2.75rem-var(--safe-left)-var(--safe-right)),45rem,calc((100dvh-1.25rem-var(--safe-top)-var(--safe-bottom)-var(--mobile-nav-space))*4/3))] gap-0 overflow-visible overflow-y-visible bg-[#070b16]"
        >
          {activePhoto && activeIndex !== null && (
            <div className="relative touch-pan-y select-none" {...swipeHandlers}>
              <DialogTitle className="sr-only">{activePhoto.alt}</DialogTitle>
              <DialogDescription className="sr-only">
                {String(activeIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </DialogDescription>
              <div className="relative overflow-hidden rounded-[0.5rem]">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className="aspect-[4/3] w-full object-cover"
                />
                <p className="pointer-events-none absolute inset-x-0 bottom-3 z-10 text-center text-xs tracking-[0.16em] text-white/90 sm:bottom-4">
                  <span className="rounded-full bg-black/30 px-3 py-1.5 backdrop-blur-[2px]">
                    {String(activeIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => showPhoto(activeIndex - 1)}
                className="absolute start-0 top-1/2 z-20 -translate-y-1/2 touch-manipulation rounded-full border border-white/20 bg-[#0c1326] p-2.5 text-white hover:bg-[#1a2744] ltr:-translate-x-1/2 rtl:translate-x-1/2"
                aria-label={prevLabel}
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => showPhoto(activeIndex + 1)}
                className="absolute end-0 top-1/2 z-20 -translate-y-1/2 touch-manipulation rounded-full border border-white/20 bg-[#0c1326] p-2.5 text-white hover:bg-[#1a2744] ltr:translate-x-1/2 rtl:-translate-x-1/2"
                aria-label={nextLabel}
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
