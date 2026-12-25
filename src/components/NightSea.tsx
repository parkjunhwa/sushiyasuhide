import { useEffect, useRef } from "react"

const OCEAN = "#0c1326"
const OCEAN_DEEP = "#070e1c"
const OCEAN_SOFT = "#111a30"

export function NightSea() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return

    const pattern = document.createElement("canvas")
    const patternCtx = pattern.getContext("2d")
    if (!patternCtx) return

    let raf = 0
    let width = 0
    let height = 0
    let visible = true
    let drift = 0

    const unit = 58
    const rings = 5
    const rowStride = unit * 0.52
    const colStride = unit * 0.92

    const paintPattern = (dpr: number) => {
      const tileW = Math.ceil(colStride * 2)
      const tileH = Math.ceil(rowStride * 2)
      pattern.width = Math.floor(tileW * dpr)
      pattern.height = Math.floor(tileH * dpr)
      patternCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      patternCtx.clearRect(0, 0, tileW, tileH)

      for (let row = 0; row < 3; row++) {
        const rowShift = row % 2 === 0 ? 0 : colStride * 0.5
        for (let col = 0; col < 3; col++) {
          const cx = col * colStride + rowShift
          const cy = row * rowStride + unit * 0.54
          const tile = patternCtx.createRadialGradient(
            cx,
            cy,
            unit * 0.05,
            cx,
            cy,
            unit * 0.95,
          )
          tile.addColorStop(0, OCEAN_SOFT)
          tile.addColorStop(0.55, OCEAN)
          tile.addColorStop(1, OCEAN_DEEP)
          patternCtx.fillStyle = tile
          patternCtx.beginPath()
          patternCtx.arc(cx, cy, unit * 0.96, Math.PI, 0)
          patternCtx.lineTo(cx - unit * 0.96, cy)
          patternCtx.closePath()
          patternCtx.fill()

          for (let ring = 0; ring < rings; ring++) {
            const radius = unit * (0.92 - ring * 0.16)
            const alpha = 0.1 + ring * 0.028
            patternCtx.beginPath()
            patternCtx.arc(cx, cy, radius, Math.PI, 0)
            patternCtx.strokeStyle = `rgba(177, 140, 88, ${alpha})`
            patternCtx.lineWidth = 1.05
            patternCtx.stroke()
          }
        }
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paintPattern(dpr)
    }

    const draw = (time: number) => {
      const t = motion.matches ? 0 : time * 0.00014
      drift = motion.matches ? 0 : drift + 0.0042
      const offsetX = Math.sin(t * 1.6) * 6 + Math.cos(drift) * 3
      const offsetY = Math.sin(t * 1.1 + 0.8) * 4

      const sky = ctx.createLinearGradient(0, 0, 0, height)
      sky.addColorStop(0, "#040812")
      sky.addColorStop(0.42, OCEAN_DEEP)
      sky.addColorStop(1, OCEAN)
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, height)

      const tileW = colStride * 2
      const tileH = rowStride * 2
      for (let y = -tileH + (offsetY % tileH); y < height + tileH; y += tileH) {
        for (let x = -tileW + (offsetX % tileW); x < width + tileW; x += tileW) {
          ctx.drawImage(pattern, x, y, tileW, tileH)
        }
      }

      const veil = ctx.createLinearGradient(0, 0, 0, height)
      veil.addColorStop(0, "rgba(4, 8, 18, 0.55)")
      veil.addColorStop(0.35, "rgba(12, 19, 38, 0.08)")
      veil.addColorStop(1, "rgba(4, 8, 18, 0.42)")
      ctx.fillStyle = veil
      ctx.fillRect(0, 0, width, height)
    }

    const loop = (time: number) => {
      raf = 0
      if (!visible) return
      draw(time)
      if (!motion.matches) raf = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (raf || !visible) return
      if (motion.matches) {
        draw(0)
        return
      }
      raf = window.requestAnimationFrame(loop)
    }

    const stop = () => {
      if (!raf) return
      window.cancelAnimationFrame(raf)
      raf = 0
    }

    const onMotion = () => {
      stop()
      resize()
      draw(0)
      start()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true
        if (visible) start()
        else stop()
      },
      { rootMargin: "80px" },
    )

    resize()
    draw(0)
    start()
    observer.observe(wrap)
    window.addEventListener("resize", onMotion)
    motion.addEventListener("change", onMotion)

    return () => {
      observer.disconnect()
      window.removeEventListener("resize", onMotion)
      motion.removeEventListener("change", onMotion)
      stop()
    }
  }, [])

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden bg-[#0c1326]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_24%,rgba(26,42,72,0.18),transparent_50%)]"
        aria-hidden
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
    </div>
  )
}
