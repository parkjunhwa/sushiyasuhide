import { useEffect, useState } from "react"
import { ChevronDown } from "lucide-react"

type ScrollCueProps = {
  delayMs?: number
}

export function ScrollCue({ delayMs = 2950 }: ScrollCueProps) {
  const [reduceMotion, setReduceMotion] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduceMotion(motion.matches)
    sync()
    motion.addEventListener("change", sync)
    return () => motion.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 18)
    sync()
    window.addEventListener("scroll", sync, { passive: true })
    return () => window.removeEventListener("scroll", sync)
  }, [])

  return (
    <button
      type="button"
      className={`hero-scroll-cue ${scrolled ? "is-hidden" : ""}`}
      style={reduceMotion ? undefined : { animationDelay: `${delayMs}ms` }}
      onClick={() =>
        window.scrollBy({
          top: Math.round(window.innerHeight * 0.86),
          behavior: reduceMotion ? "auto" : "smooth",
        })
      }
    >
      <ChevronDown
        className="hero-scroll-cue-icon h-6 w-6"
        style={reduceMotion ? undefined : { animationDelay: `${delayMs + 750}ms` }}
        aria-hidden="true"
      />
      <span>scroll down</span>
    </button>
  )
}
