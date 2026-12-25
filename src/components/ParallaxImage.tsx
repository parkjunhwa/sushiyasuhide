import { useEffect, useRef } from "react"
import {
  prefersReducedMotion,
  stickyViewProgress,
  subscribeScrollFrame,
  viewportProgress,
} from "@/lib/scrollMotion"
import { cn } from "@/lib/utils"

type ParallaxImageProps = {
  src: string
  alt: string
  className?: string
  amount?: number
  scale?: number
  objectPosition?: string
  axis?: "x" | "y"
}

export function ParallaxImage({
  src,
  alt,
  className,
  amount = 0.16,
  scale = 1.12,
  objectPosition = "50% 50%",
  axis = "y",
}: ParallaxImageProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const frame = frameRef.current
    const image = imageRef.current
    if (!frame || !image) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const readTarget = () => {
      const section = frame.closest("section")
      const view = window.innerHeight || 1
      if (section && section.offsetHeight > view + 40) {
        return stickyViewProgress(section)
      }
      return viewportProgress(frame)
    }

    const apply = (progress: number) => {
      const size = axis === "x" ? frame.clientWidth : frame.clientHeight
      const overflow = Math.max(0, (scale - 1) * size * 0.5)
      const rawShift = (progress - 0.5) * size * amount
      const shift = Math.max(-overflow, Math.min(overflow, rawShift))
      image.style.transform =
        axis === "x"
          ? `translate3d(${shift.toFixed(2)}px, 0, 0) scale(${scale})`
          : `translate3d(0, ${shift.toFixed(2)}px, 0) scale(${scale})`
    }

    const update = () => {
      if (motion.matches || prefersReducedMotion()) {
        image.style.transform = "translate3d(0, 0, 0) scale(1)"
        return false
      }

      apply(readTarget())
      return false
    }

    const unsubscribe = subscribeScrollFrame(update)
    motion.addEventListener("change", update)

    return () => {
      unsubscribe()
      motion.removeEventListener("change", update)
    }
  }, [amount, axis, scale])

  return (
    <div
      ref={frameRef}
      className={cn("absolute inset-0 overflow-hidden", className)}
    >
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        className="parallax-image absolute inset-0 h-full w-full object-cover will-change-transform"
        style={{ objectPosition }}
      />
    </div>
  )
}
