import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  clamp,
  smoothstep,
  stickyProgress,
  subscribeScrollFrame,
} from "@/lib/scrollMotion"

type NorenCurtainProps = {
  imageSrc: string
  imageAlt: string
  before?: ReactNode
  children?: ReactNode
}

const OPEN_START = 0.16
const OPEN_END = 0.58
const LIFT_END = 0.86
const MAX_OPEN = 0.9
const PLEATS_PER_HALF = 6
const PLEATS_PER_HALF_MOBILE = 4

function pleatsForWidth(width: number) {
  return width < 768 ? PLEATS_PER_HALF_MOBILE : PLEATS_PER_HALF
}

function phaseProgress(progress: number, start: number, end: number) {
  return smoothstep(clamp((progress - start) / Math.max(0.0001, end - start)))
}

function sizeCanvas(canvas: HTMLCanvasElement, dpr: number) {
  const cssWidth = canvas.clientWidth
  const cssHeight = canvas.clientHeight
  const pixelWidth = Math.max(1, Math.round(cssWidth * dpr))
  const pixelHeight = Math.max(1, Math.round(cssHeight * dpr))
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth
    canvas.height = pixelHeight
  }
  return { cssWidth, cssHeight, pixelWidth, pixelHeight }
}

function drawFoldedNoren(
  leftCanvas: HTMLCanvasElement,
  rightCanvas: HTMLCanvasElement,
  image: HTMLImageElement,
  pleatsPerHalf: number
) {
  if (!image.naturalWidth) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const leftSize = sizeCanvas(leftCanvas, dpr)
  const rightSize = sizeCanvas(rightCanvas, dpr)
  if (leftSize.cssWidth < 2 || leftSize.cssHeight < 2) return

  const stageWidth = leftSize.cssWidth + rightSize.cssWidth
  const stageHeight = leftSize.cssHeight
  const stagePixelWidth = leftSize.pixelWidth + rightSize.pixelWidth
  const stagePixelHeight = leftSize.pixelHeight

  const scale = Math.min(
    stageWidth / image.naturalWidth,
    stageHeight / image.naturalHeight
  )
  const drawWidth = image.naturalWidth * scale
  const drawHeight = image.naturalHeight * scale
  const drawX = (stageWidth - drawWidth) / 2
  const drawY = (stageHeight - drawHeight) / 2

  const flat = document.createElement("canvas")
  flat.width = stagePixelWidth
  flat.height = stagePixelHeight
  const flatCtx = flat.getContext("2d")
  if (!flatCtx) return

  flatCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  flatCtx.fillStyle = "#0c1326"
  flatCtx.fillRect(0, 0, stageWidth, stageHeight)
  flatCtx.drawImage(image, drawX, drawY, drawWidth, drawHeight)

  const folded = document.createElement("canvas")
  folded.width = stagePixelWidth
  folded.height = stagePixelHeight
  const ctx = folded.getContext("2d")
  if (!ctx) return

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.fillStyle = "#0c1326"
  ctx.fillRect(0, 0, stagePixelWidth, stagePixelHeight)

  const pleatCount = pleatsPerHalf * 2
  const pleatWidth = stageWidth / pleatCount
  const radius = pleatWidth * 0.5
  const slice = Math.max(1, dpr)

  const clothX = (screenX: number) => {
    const clampedX = clamp(screenX, 0, stageWidth - 0.001)
    const pleatIndex = Math.min(pleatCount - 1, Math.floor(clampedX / pleatWidth))
    const center = (pleatIndex + 0.5) * pleatWidth
    const nx = clamp((clampedX - center) / radius, -0.97, 0.97)
    const theta = Math.asin(nx)
    const warped = center + (theta / (Math.PI / 2)) * radius * 1.06
    return clampedX + (warped - clampedX) * 0.35
  }

  for (let x = 0; x < stageWidth; x += 1) {
    const t = x / stageWidth
    const phase = t * pleatCount * Math.PI * 2
    const ridge = 0.5 + 0.5 * Math.cos(phase)
    const srcX = clothX(x)
    const srcNext = clothX(x + 1)
    const srcWidth = Math.max(0.35, srcNext - srcX)
    const dest = x * dpr

    ctx.drawImage(
      flat,
      srcX * dpr,
      0,
      srcWidth * dpr,
      stagePixelHeight,
      dest,
      0,
      slice,
      stagePixelHeight
    )

    const shade = 0.03 + (1 - ridge) * 0.26
    ctx.fillStyle = `rgba(3, 7, 16, ${shade.toFixed(3)})`
    ctx.fillRect(dest, 0, slice, stagePixelHeight)

    if (ridge > 0.62) {
      ctx.fillStyle = `rgba(243, 215, 161, ${((ridge - 0.62) * 0.16).toFixed(3)})`
      ctx.fillRect(dest, 0, slice, stagePixelHeight)
    }
  }

  const gather = ctx.createLinearGradient(0, 0, 0, stagePixelHeight * 0.22)
  gather.addColorStop(0, "rgba(4, 8, 18, 0.28)")
  gather.addColorStop(1, "rgba(4, 8, 18, 0)")
  ctx.fillStyle = gather
  ctx.fillRect(0, 0, stagePixelWidth, stagePixelHeight * 0.22)

  const hem = ctx.createLinearGradient(0, stagePixelHeight * 0.76, 0, stagePixelHeight)
  hem.addColorStop(0, "rgba(4, 8, 18, 0)")
  hem.addColorStop(1, "rgba(4, 8, 18, 0.48)")
  ctx.fillStyle = hem
  ctx.fillRect(0, 0, stagePixelWidth, stagePixelHeight)

  const leftCtx = leftCanvas.getContext("2d")
  const rightCtx = rightCanvas.getContext("2d")
  if (!leftCtx || !rightCtx) return

  leftCtx.setTransform(1, 0, 0, 1, 0, 0)
  rightCtx.setTransform(1, 0, 0, 1, 0, 0)
  leftCtx.clearRect(0, 0, leftSize.pixelWidth, leftSize.pixelHeight)
  rightCtx.clearRect(0, 0, rightSize.pixelWidth, rightSize.pixelHeight)
  leftCtx.drawImage(
    folded,
    0,
    0,
    leftSize.pixelWidth,
    leftSize.pixelHeight,
    0,
    0,
    leftSize.pixelWidth,
    leftSize.pixelHeight
  )
  rightCtx.drawImage(
    folded,
    leftSize.pixelWidth,
    0,
    rightSize.pixelWidth,
    rightSize.pixelHeight,
    0,
    0,
    rightSize.pixelWidth,
    rightSize.pixelHeight
  )
}

export function NorenCurtain({
  imageSrc,
  imageAlt,
  before,
  children,
}: NorenCurtainProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const beforeRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const introBgRef = useRef<HTMLDivElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const leftCanvasRef = useRef<HTMLCanvasElement>(null)
  const rightCanvasRef = useRef<HTMLCanvasElement>(null)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [stackedIntro, setStackedIntro] = useState(() =>
    typeof window === "undefined" ? false : window.innerWidth < 768
  )
  const [pleatsPerHalf, setPleatsPerHalf] = useState(() =>
    typeof window === "undefined" ? PLEATS_PER_HALF : pleatsForWidth(window.innerWidth)
  )

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduceMotion(motion.matches)
    sync()
    motion.addEventListener("change", sync)
    return () => motion.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const leftCanvas = leftCanvasRef.current
    const rightCanvas = rightCanvasRef.current
    if (!leftCanvas || !rightCanvas) return

    const image = new Image()
    image.src = imageSrc

    const paint = () => {
      drawFoldedNoren(leftCanvas, rightCanvas, image, pleatsPerHalf)
    }

    const onLoad = () => paint()
    if (image.complete) paint()
    else image.addEventListener("load", onLoad)

    window.addEventListener("resize", paint)
    return () => {
      image.removeEventListener("load", onLoad)
      window.removeEventListener("resize", paint)
    }
  }, [imageSrc, pleatsPerHalf])

  useEffect(() => {
    const sync = () => {
      setPleatsPerHalf(pleatsForWidth(window.innerWidth))
      setStackedIntro(window.innerWidth < 768)
    }
    sync()
    window.addEventListener("resize", sync)
    return () => window.removeEventListener("resize", sync)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const left = leftRef.current
    const right = rightRef.current
    if (!section || !stage || !left || !right) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const apply = (progress: number) => {
      const intro = introRef.current
      const introBg = introBgRef.current
      const preview = beforeRef.current
      const open = MAX_OPEN * phaseProgress(progress, OPEN_START, OPEN_END)
      const lift = phaseProgress(progress, OPEN_END, LIFT_END)
      const reveal = phaseProgress(progress, OPEN_END + 0.04, LIFT_END)
      const previewIn = phaseProgress(progress, OPEN_START, OPEN_START + 0.22)
      const previewOut = phaseProgress(progress, OPEN_END, OPEN_END + 0.16)
      const previewVisible = previewIn * (1 - previewOut)

      if (introBg) introBg.style.opacity = reveal.toFixed(3)

      left.style.transform = `translate3d(${(-open * 100).toFixed(3)}%, 0, 0)`
      right.style.transform = `translate3d(${(open * 100).toFixed(3)}%, 0, 0)`
      stage.style.transform = `translate3d(0, ${(-lift * 112).toFixed(3)}%, 0)`

      if (preview) {
        preview.style.opacity = previewVisible.toFixed(3)
        preview.style.transform = `translate3d(0, ${((1 - previewIn) * 18 - previewOut * 18).toFixed(2)}px, 0)`
        preview.style.pointerEvents = previewVisible > 0.8 ? "auto" : "none"
      }

      if (intro && window.innerWidth >= 768) {
        intro.style.opacity = reveal.toFixed(3)
        intro.style.transform = `translate3d(0, ${((1 - reveal) * 28).toFixed(2)}px, 0)`
        intro.style.pointerEvents = reveal > 0.85 ? "auto" : "none"
      } else if (intro) {
        intro.style.opacity = "1"
        intro.style.transform = "translate3d(0, 0, 0)"
        intro.style.pointerEvents = "auto"
      }
    }

    const reset = () => {
      const intro = introRef.current
      const introBg = introBgRef.current
      const preview = beforeRef.current
      left.style.transform = "translate3d(0, 0, 0)"
      right.style.transform = "translate3d(0, 0, 0)"
      stage.style.transform = "translate3d(0, 0, 0)"
      if (preview) {
        preview.style.opacity = "1"
        preview.style.transform = "translate3d(0, 0, 0)"
        preview.style.pointerEvents = "auto"
      }
      if (intro) {
        intro.style.opacity = "1"
        intro.style.transform = "translate3d(0, 0, 0)"
        intro.style.pointerEvents = "auto"
      }
      if (introBg) introBg.style.opacity = "1"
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

    return () => {
      unsubscribe()
      motion.removeEventListener("change", update)
      window.removeEventListener("resize", update)
    }
  }, [stackedIntro, reduceMotion])

  const stackIntro = Boolean(children && (reduceMotion || stackedIntro))
  const stackBefore = Boolean(before && reduceMotion)

  return (
    <>
    {stackBefore ? (
      <div ref={beforeRef} className="noren-before noren-before-stacked relative z-0 bg-[var(--section-welcome)]">
        {before}
      </div>
    ) : null}
    <section
      ref={sectionRef}
      className={
        reduceMotion
          ? "relative bg-[#0c1326]"
          : "relative h-[400svh] bg-[#0c1326]"
      }
    >
      <div
        className={
          reduceMotion
            ? "relative h-dvh overflow-hidden"
            : "sticky top-0 h-dvh overflow-hidden"
        }
      >
        <div className="absolute inset-0 bg-[#0c1326]" />
        {before && !stackBefore ? (
          <div
            ref={beforeRef}
            className="noren-before absolute inset-0 z-0 flex items-center justify-center bg-[var(--section-welcome)]"
          >
            {before}
          </div>
        ) : null}
        {children && !stackIntro ? (
          <div
            ref={introBgRef}
            className="absolute inset-0 bg-[var(--section-house)] opacity-0"
          />
        ) : null}
        {children && !stackIntro ? (
          <div
            ref={introRef}
            className="noren-intro absolute inset-0 z-0 flex items-center justify-center"
          >
            {children}
          </div>
        ) : null}
        <div
          ref={stageRef}
          className="noren-stage absolute inset-0 z-10 will-change-transform"
        >
          <div className="noren-rod" aria-hidden="true" />
          <div
            ref={leftRef}
            className="noren-half noren-half-left absolute inset-y-0 left-0 w-1/2 will-change-transform"
          >
            {Array.from({ length: pleatsPerHalf + 1 }, (_, index) => (
              <span
                key={index}
                className={
                  index === 0
                    ? "noren-loop noren-loop-start"
                    : index === pleatsPerHalf
                      ? "noren-loop noren-loop-end"
                      : "noren-loop"
                }
                style={
                  index === 0 || index === pleatsPerHalf
                    ? undefined
                    : { left: `${(index / pleatsPerHalf) * 100}%` }
                }
              />
            ))}
            <canvas
              ref={leftCanvasRef}
              className="noren-cloth"
              aria-hidden="true"
            />
            <div className="noren-cast-shadow" aria-hidden="true" />
          </div>
          <div
            ref={rightRef}
            className="noren-half noren-half-right absolute inset-y-0 right-0 w-1/2 will-change-transform"
          >
            {Array.from({ length: pleatsPerHalf + 1 }, (_, index) => (
              <span
                key={index}
                className={
                  index === 0
                    ? "noren-loop noren-loop-start"
                    : index === pleatsPerHalf
                      ? "noren-loop noren-loop-end"
                      : "noren-loop"
                }
                style={
                  index === 0 || index === pleatsPerHalf
                    ? undefined
                    : { left: `${(index / pleatsPerHalf) * 100}%` }
                }
              />
            ))}
            <canvas
              ref={rightCanvasRef}
              className="noren-cloth"
              role="img"
              aria-label={imageAlt}
            />
            <div className="noren-cast-shadow" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
    {stackIntro ? (
      <div ref={introRef} className="noren-intro noren-intro-stacked relative z-0 bg-[var(--section-house)]">
        {children}
      </div>
    ) : null}
    </>
  )
}
