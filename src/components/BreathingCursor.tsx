import { useEffect, useRef, useState } from "react"

function canUseCustomCursor() {
  return window.matchMedia("(pointer: fine) and (hover: hover)").matches
}

export function BreathingCursor() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)")
    const sync = () => setEnabled(canUseCustomCursor())
    sync()
    fine.addEventListener("change", sync)
    return () => fine.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!enabled || !root) {
      document.documentElement.classList.remove("has-breathing-cursor")
      return
    }

    document.documentElement.classList.add("has-breathing-cursor")

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      root.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      root.classList.add("is-visible")
    }

    const onPointerLeave = () => {
      root.classList.remove("is-visible")
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.documentElement.addEventListener("mouseleave", onPointerLeave)

    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      document.documentElement.removeEventListener("mouseleave", onPointerLeave)
      document.documentElement.classList.remove("has-breathing-cursor")
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={rootRef} className="breathing-cursor" aria-hidden="true">
      <img
        src="/logos/chopsticks.svg"
        alt=""
        className="breathing-cursor-icon"
      />
    </div>
  )
}
