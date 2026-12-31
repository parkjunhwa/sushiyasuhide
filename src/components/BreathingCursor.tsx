import { useEffect, useRef, useState } from "react"

function canUseCustomCursor() {
  return window.matchMedia("(pointer: fine) and (hover: hover)").matches
}

const STICK_PATH =
  "M-2.35 -1.1Q0 -3.15 2.35 -1.1L2.55 50.2h-5.1Z"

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
      root.classList.remove("is-pressed")
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      root.classList.add("is-pressed")
    }

    const onPointerUp = () => {
      root.classList.remove("is-pressed")
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
    window.addEventListener("blur", onPointerUp)
    document.documentElement.addEventListener("mouseleave", onPointerLeave)

    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)
      window.removeEventListener("blur", onPointerUp)
      document.documentElement.removeEventListener("mouseleave", onPointerLeave)
      document.documentElement.classList.remove("has-breathing-cursor")
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={rootRef} className="breathing-cursor" aria-hidden="true">
      <svg
        className="breathing-cursor-icon"
        viewBox="-32 -32 64 64"
        fill="none"
      >
        <g transform="rotate(-32)">
          <g
            className="breathing-cursor-stick breathing-cursor-stick-left"
            stroke="#6f542c"
            strokeWidth="1.15"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d={STICK_PATH} fill="#c4a066" />
          </g>
          <g
            className="breathing-cursor-stick breathing-cursor-stick-right"
            stroke="#6f542c"
            strokeWidth="1.15"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d={STICK_PATH} fill="#c4a066" />
          </g>
        </g>
      </svg>
    </div>
  )
}
