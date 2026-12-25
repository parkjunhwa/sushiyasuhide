import { useEffect, useRef } from "react"
import { ParallaxImage } from "@/components/ParallaxImage"
import {
  clamp,
  smoothstep,
  stickyProgress,
  subscribeScrollFrame,
} from "@/lib/scrollMotion"

type RoomApproachProps = {
  imageSrc: string
  imageAlt: string
  hostSrc: string
  hostAlt: string
  kicker: string
  title: string
  body: string
}

export function RoomApproach({
  imageSrc,
  imageAlt,
  hostSrc,
  hostAlt,
  kicker,
  title,
  body,
}: RoomApproachProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const hostRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const host = hostRef.current
    if (!section || !host) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const apply = (progress: number) => {
      const enter = smoothstep(clamp((progress - 0.16) / 0.5))
      host.style.transform = `translate3d(${((1 - enter) * 72).toFixed(2)}%, 0, 0)`
      host.style.opacity = enter.toFixed(3)
    }

    const update = () => {
      if (motion.matches) {
        host.style.transform = "translate3d(0, 0, 0)"
        host.style.opacity = "1"
        return false
      }

      apply(stickyProgress(section))
      return false
    }

    const unsubscribe = subscribeScrollFrame(update)
    motion.addEventListener("change", update)

    return () => {
      unsubscribe()
      motion.removeEventListener("change", update)
    }
  }, [])

  return (
    <section ref={sectionRef} className="relative h-[185vh]">
      <div className="sticky top-0 h-[calc(100dvh-var(--mobile-nav-space))] overflow-hidden md:h-dvh">
        <ParallaxImage src={imageSrc} alt={imageAlt} amount={0.2} axis="y" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1326] via-[#0c1326]/35 to-transparent" />
        <img
          ref={hostRef}
          src={hostSrc}
          alt={hostAlt}
          className="room-host pointer-events-none absolute right-[-4%] bottom-0 z-[2] h-[78%] w-auto max-w-[min(72vw,420px)] object-contain object-bottom will-change-transform sm:right-[2%] sm:h-[86%] md:right-[6%]"
        />
        <div className="relative z-[3] mx-auto flex h-full max-w-6xl flex-col justify-end px-4 py-10 sm:px-5 sm:py-16 md:py-20">
          <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">{kicker}</p>
          <h2 className="font-title mt-2 max-w-xl text-3xl sm:text-4xl md:text-5xl">
            {title}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
            {body}
          </p>
        </div>
      </div>
    </section>
  )
}
