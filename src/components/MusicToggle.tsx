import { useEffect, useRef, useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"

type MusicToggleProps = {
  onLabel: string
  offLabel: string
}

const TARGET_VOLUME = 0.34
const LOOP_SRC = "/audio/yasuhide-loop.mp3?v=1"

export function MusicToggle({ onLabel, offLabel }: MusicToggleProps) {
  const [playing, setPlaying] = useState(false)
  const ctxRef = useRef<AudioContext | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const bufferRef = useRef<AudioBuffer | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const loadRef = useRef<Promise<AudioBuffer> | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const wantPlayRef = useRef(false)
  const offsetRef = useRef(0)
  const startedAtRef = useRef(0)

  useEffect(() => {
    return () => {
      wantPlayRef.current = false
      abortLoad()
      stopSource()
      void ctxRef.current?.close()
      ctxRef.current = null
      gainRef.current = null
      bufferRef.current = null
      loadRef.current = null
    }
  }, [])

  function abortLoad() {
    abortRef.current?.abort()
    abortRef.current = null
    if (!bufferRef.current) loadRef.current = null
  }

  function stopSource() {
    const source = sourceRef.current
    const ctx = ctxRef.current
    const buffer = bufferRef.current
    if (!source) return
    if (ctx && buffer) {
      const elapsed = Math.max(0, ctx.currentTime - startedAtRef.current)
      offsetRef.current = (offsetRef.current + elapsed) % buffer.duration
    }
    try {
      source.stop()
    } catch {
      // Source may already have stopped.
    }
    source.disconnect()
    sourceRef.current = null
  }

  async function ensureReady() {
    if (!ctxRef.current) {
      const ctx = new AudioContext()
      const gain = ctx.createGain()
      gain.gain.value = TARGET_VOLUME
      gain.connect(ctx.destination)
      ctxRef.current = ctx
      gainRef.current = gain
    }
    if (ctxRef.current.state === "suspended") {
      await ctxRef.current.resume()
    }
    if (!bufferRef.current) {
      if (!loadRef.current) {
        const ctx = ctxRef.current
        const abort = new AbortController()
        abortRef.current = abort
        loadRef.current = fetch(LOOP_SRC, { signal: abort.signal })
          .then((response) => response.arrayBuffer())
          .then((bytes) => ctx.decodeAudioData(bytes.slice(0)))
          .catch((error) => {
            loadRef.current = null
            throw error
          })
      }
      bufferRef.current = await loadRef.current
      abortRef.current = null
    }
    return {
      ctx: ctxRef.current,
      gain: gainRef.current!,
      buffer: bufferRef.current,
    }
  }

  async function toggle() {
    if (playing || wantPlayRef.current) {
      wantPlayRef.current = false
      abortLoad()
      stopSource()
      setPlaying(false)
      void ctxRef.current?.suspend()
      return
    }

    wantPlayRef.current = true
    try {
      const { ctx, gain, buffer } = await ensureReady()
      if (!wantPlayRef.current) return
      stopSource()
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopStart = 0
      source.loopEnd = buffer.duration
      source.connect(gain)
      source.start(0, offsetRef.current % buffer.duration)
      startedAtRef.current = ctx.currentTime
      sourceRef.current = source
      setPlaying(true)
    } catch {
      if (wantPlayRef.current) {
        wantPlayRef.current = false
        setPlaying(false)
      }
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? offLabel : onLabel}
      className="shrink-0"
    >
      {playing ? (
        <Volume2 className="h-4 w-4 text-[#b18c58]" />
      ) : (
        <VolumeX className="h-4 w-4 text-[#b18c58]" />
      )}
    </Button>
  )
}
