import { useEffect, useRef, useState, type ReactNode } from "react"
import { NightSea } from "@/components/NightSea"
import { ScrollCue } from "@/components/ScrollCue"
import {
  smoothstep,
  stickyProgress,
  subscribeScrollFrame,
} from "@/lib/scrollMotion"

type ApproachHeroProps = {
  imageSrc: string
  imageAlt: string
  children: ReactNode
}

export function ApproachHero({ imageSrc, imageAlt, children }: ApproachHeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const shopRef = useRef<HTMLDivElement>(null)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduceMotion(motion.matches)
    sync()
    motion.addEventListener("change", sync)
    return () => motion.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const shop = shopRef.current
    if (!section || !shop) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const apply = (progress: number) => {
      const eased = smoothstep(progress)
      const scale = 0.54 + eased * 0.82
      const y = (1 - eased) * 34
      shop.style.transform = `translate3d(-50%, ${y.toFixed(2)}vh, 0) scale(${scale.toFixed(3)})`
    }

    const update = () => {
      if (motion.matches) {
        shop.style.transform = "translate3d(-50%, 0, 0) scale(1)"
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
    <section
      ref={sectionRef}
      className={reduceMotion ? "relative h-dvh" : "relative h-[210svh]"}
    >
      <div className="sticky top-0 h-dvh overflow-hidden">
        <NightSea />
        <div
          ref={shopRef}
          className="approach-shop absolute bottom-[-6vh] left-1/2 z-[2] w-[min(160vw,1800px)] origin-bottom will-change-transform"
        >
          <img
            src={imageSrc}
            alt={imageAlt}
            className="approach-shop-image block h-auto w-full object-cover"
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-32 bg-gradient-to-t from-[#0c1326] via-[#0c1326]/80 to-transparent" />
        <div className="approach-hero-copy pointer-events-none absolute inset-0 z-[10] flex h-full w-full flex-col items-center justify-center px-4 text-center sm:px-5">
          <div className="pointer-events-auto flex w-full max-w-3xl flex-col items-center text-center">
            {children}
          </div>
        </div>
        <ScrollCue />
      </div>
    </section>
  )
}
