import { useRef, type PointerEvent } from "react"
import { modalSwipeStep } from "@/lib/modalSwipe"

type SwipeState = {
  id: number
  x: number
  y: number
  lastX: number
  lastY: number
  captured: boolean
}

export function useModalSwipe(onStep: (delta: number) => void) {
  const swipe = useRef<SwipeState | null>(null)

  function finish(event: PointerEvent<HTMLElement>) {
    const start = swipe.current
    swipe.current = null
    if (!start || start.id !== event.pointerId) return

    const endX = event.type === "pointercancel" ? start.lastX : event.clientX
    const endY = event.type === "pointercancel" ? start.lastY : event.clientY
    const delta = modalSwipeStep(start.x, start.y, endX, endY)
    if (!delta) return

    const rtl = document.documentElement.dir === "rtl"
    onStep(rtl ? -delta : delta)
  }

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if ((event.target as HTMLElement).closest("button")) return
      if (event.pointerType === "mouse" && event.button !== 0) return
      swipe.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        captured: false,
      }
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = swipe.current
      if (!start || start.id !== event.pointerId) return
      start.lastX = event.clientX
      start.lastY = event.clientY

      const dx = start.lastX - start.x
      const dy = start.lastY - start.y
      if (
        !start.captured &&
        Math.abs(dx) > 12 &&
        Math.abs(dx) > Math.abs(dy)
      ) {
        event.currentTarget.setPointerCapture(event.pointerId)
        start.captured = true
      }
    },
    onPointerUp: finish,
    onPointerCancel: finish,
  }
}
