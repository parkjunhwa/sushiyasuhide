export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

export function smoothstep(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

export function stickyProgress(section: HTMLElement) {
  const view = window.innerHeight || 1
  const runway = Math.max(1, section.offsetHeight - view)
  const rect = section.getBoundingClientRect()
  return clamp(-rect.top / runway)
}

export function sectionTravelProgress(section: HTMLElement) {
  const rect = section.getBoundingClientRect()
  const view = window.innerHeight || 1
  const total = Math.max(1, view + section.offsetHeight)
  return clamp((view - rect.top) / total)
}

export function stickyViewProgress(section: HTMLElement) {
  const rect = section.getBoundingClientRect()
  const view = window.innerHeight || 1
  const stage =
    section.querySelector<HTMLElement>(":scope > .sticky")?.offsetHeight || view
  const start = view * 0.18
  const end = -(section.offsetHeight - stage)
  return clamp((start - rect.top) / Math.max(1, start - end))
}

export function viewportProgress(frame: HTMLElement) {
  const rect = frame.getBoundingClientRect()
  const view = window.innerHeight || 1
  return clamp((view - rect.top) / (view + rect.height))
}

type FrameFn = () => boolean

const frames = new Set<FrameFn>()
let raf = 0
let listening = false

function tick() {
  raf = 0
  let keepGoing = false
  for (const frame of frames) {
    if (frame()) keepGoing = true
  }
  if (keepGoing) raf = window.requestAnimationFrame(tick)
}

function requestTick() {
  if (!raf) raf = window.requestAnimationFrame(tick)
}

function ensureListeners() {
  if (listening) return
  listening = true
  window.addEventListener("scroll", tick, { passive: true })
  window.addEventListener("resize", tick)
}

export function subscribeScrollFrame(frame: FrameFn) {
  frames.add(frame)
  ensureListeners()
  requestTick()
  return () => {
    frames.delete(frame)
    if (frames.size === 0) {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      if (listening) {
        window.removeEventListener("scroll", tick)
        window.removeEventListener("resize", tick)
        listening = false
      }
    }
  }
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
