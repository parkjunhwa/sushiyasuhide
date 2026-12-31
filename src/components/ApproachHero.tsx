import { useEffect, useRef, useState, type ReactNode } from "react"
import { NightSea } from "@/components/NightSea"
import { ScrollCue } from "@/components/ScrollCue"
import {
  clamp,
  smoothstep,
  stickyProgress,
  subscribeScrollFrame,
} from "@/lib/scrollMotion"

type ApproachHeroProps = {
  imageSrc: string
  imageAlt: string
  children: ReactNode
}

const APPROACH_END = 0.4
const ENTER_END = 0.7
const DARK_END = 0.9
const START_SCALE = 0.54
const ENTER_ZOOM = 2.45

function phaseProgress(progress: number, start: number, end: number) {
  return smoothstep(clamp((progress - start) / Math.max(0.0001, end - start)))
}

function coverScale(width: number, height: number) {
  const viewW = window.innerWidth || 1
  const viewH = window.innerHeight || 1
  if (width < 2 || height < 2) return 1
  return Math.max(viewW / width, viewH / height) * 1.1
}

export function ApproachHero({ imageSrc, imageAlt, children }: ApproachHeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const shopRef = useRef<HTMLDivElement>(null)
  const enterRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const fadeRef = useRef<HTMLDivElement>(null)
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
    const enter = enterRef.current
    const image = imageRef.current
    const copy = copyRef.current
    const veil = veilRef.current
    const fade = fadeRef.current
    if (!section || !shop || !enter || !image || !copy || !veil || !fade) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const apply = (progress: number) => {
      const fullScale = coverScale(shop.offsetWidth, shop.offsetHeight)
      const approach = phaseProgress(progress, 0, APPROACH_END)
      const enterZoom = phaseProgress(progress, APPROACH_END, ENTER_END)
      const darken = phaseProgress(progress, ENTER_END, DARK_END)

      const scale = START_SCALE + (fullScale - START_SCALE) * approach
      const y = (1 - approach) * 34
      const zoom = 1 + (ENTER_ZOOM - 1) * enterZoom + darken * 0.18
      const mask = 1 - approach

      shop.style.transform = `translate3d(-50%, ${y.toFixed(2)}vh, 0) scale(${scale.toFixed(3)})`
      shop.style.opacity = approach.toFixed(3)
      enter.style.transform = `scale(${zoom.toFixed(3)})`
      image.style.setProperty("--approach-mask", mask.toFixed(3))
      copy.style.opacity = String(1 - enterZoom)
      const copyInner = copy.firstElementChild
      if (copyInner instanceof HTMLElement) {
        copyInner.style.pointerEvents = enterZoom > 0.08 ? "none" : "auto"
      }
      veil.style.opacity = String(darken)
      fade.style.opacity = String(1 - approach)
    }

    const reset = () => {
      shop.style.transform = "translate3d(-50%, 0, 0) scale(1)"
      shop.style.opacity = "1"
      enter.style.transform = "scale(1)"
      image.style.setProperty("--approach-mask", "0")
      copy.style.opacity = "1"
      copy.style.pointerEvents = "none"
      veil.style.opacity = "0"
      fade.style.opacity = "1"
    }

    const update = () => {
      if (motion.matches) {
        reset()
        return false
      }

      apply(stickyProgress(section))
      return false
    }

    const unsubscribe = subscribeScrollFrame(update)
    motion.addEventListener("change", update)
    window.addEventListener("resize", update)
    image.addEventListener("load", update)

    return () => {
      unsubscribe()
      motion.removeEventListener("change", update)
      window.removeEventListener("resize", update)
      image.removeEventListener("load", update)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className={reduceMotion ? "relative h-dvh" : "relative h-[400svh]"}
    >
      <div className="sticky top-0 h-dvh overflow-hidden">
        <NightSea />
        <div
          ref={shopRef}
          className="approach-shop absolute bottom-0 left-1/2 z-[2] w-[min(160vw,1800px)] origin-bottom opacity-0 will-change-transform"
        >
          <div
            ref={enterRef}
            className="approach-shop-enter origin-[50%_48%] will-change-transform"
          >
            <img
              ref={imageRef}
              src={imageSrc}
              alt={imageAlt}
              className="approach-shop-image block h-auto w-full object-cover"
            />
          </div>
        </div>
        <div
          ref={fadeRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-32 bg-gradient-to-t from-[#0c1326] via-[#0c1326]/80 to-transparent"
        />
        <div
          ref={copyRef}
          className="approach-hero-copy pointer-events-none absolute inset-0 z-[10] flex h-full w-full flex-col items-center justify-center px-4 text-center sm:px-5"
        >
          <div className="pointer-events-auto flex w-full max-w-3xl flex-col items-center text-center">
            {children}
          </div>
        </div>
        <div
          ref={veilRef}
          className="pointer-events-none absolute inset-0 z-[20] bg-[#070e1c] opacity-0"
        />
        <ScrollCue />
      </div>
    </section>
  )
}
