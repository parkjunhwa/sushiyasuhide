import { useEffect, useState } from "react"
import { Copy, MapPin, Navigation, Share2 } from "lucide-react"
import { ReserveSection } from "@/components/ReserveSection"
import { ScrollCue } from "@/components/ScrollCue"
import { Button } from "@/components/ui/button"

type DirectionsCopy = {
  directionsKicker: string
  directionsTitle: string
  directionsBody: string
  addressLabel: string
  address: string
  openMaps: string
  openAppleMaps: string
  openWaze: string
  shareLocation: string
  copyAddress: string
  copied: string
  reserveKicker: string
  reserveTitle: string
  reserveBody: string
  reserveEmailLabel: string
  reserveEmail: string
  callNow: string
  footer: {
    phoneLabel: string
    phone: string
  }
}

type DirectionsPageProps = {
  copy: DirectionsCopy
  mapEmbed: string
  mapQuery: string
  mapLang: string
}

export function DirectionsPage({
  copy,
  mapEmbed,
  mapQuery,
  mapLang,
}: DirectionsPageProps) {
  const [copied, setCopied] = useState(false)
  const [mapShift, setMapShift] = useState(0)
  const encoded = encodeURIComponent(mapQuery)

  useEffect(() => {
    const header = document.querySelector("header")
    const sync = () => {
      setMapShift((header?.getBoundingClientRect().height ?? 0) + 104)
    }
    sync()
    window.addEventListener("resize", sync)
    return () => window.removeEventListener("resize", sync)
  }, [])
  const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${encoded}&hl=${mapLang}`
  const appleUrl = `https://maps.apple.com/?daddr=${encoded}`
  const wazeUrl = `https://www.waze.com/ul?q=${encoded}&navigate=yes`
  const shareUrl = `https://www.google.com/maps/search/?api=1&query=${encoded}&hl=${mapLang}`

  async function writeClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const area = document.createElement("textarea")
      area.value = text
      area.setAttribute("readonly", "")
      area.style.position = "fixed"
      area.style.left = "-9999px"
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand("copy")
      document.body.removeChild(area)
      return ok
    }
  }

  async function copyAddress() {
    const ok = await writeClipboard(copy.address)
    if (!ok) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  async function shareLocation() {
    const payload = {
      title: "Sushi Yasuhide",
      text: copy.address,
      url: shareUrl,
    }

    if (navigator.share) {
      try {
        await navigator.share(payload)
        return
      } catch {
        // Fall through to copying the map link.
      }
    }

    const ok = await writeClipboard(`${copy.address}\n${shareUrl}`)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
      return
    }

    window.open(shareUrl, "_blank", "noreferrer")
  }

  return (
    <>
      <section className="relative h-dvh w-full overflow-hidden bg-[#0c1326]">
        <iframe
          key={mapEmbed}
          title="Google Map"
          src={mapEmbed}
          className="map-dark absolute left-0 w-full border-0"
          style={{
            top: -mapShift,
            height: `calc(100% + ${mapShift}px)`,
          }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0c1326]/72 via-[#0c1326]/28 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0c1326] via-[#0c1326]/55 to-transparent" />
        <ScrollCue delayMs={700} />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16">
        <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
          {copy.directionsKicker}
        </p>
        <h2 className="font-title mt-2 text-3xl sm:text-4xl lg:text-5xl">
          {copy.directionsTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:mt-5">
          {copy.directionsBody}
        </p>

        <div className="mt-8 rounded-[0.5rem] bg-[#070b16] p-4 shadow-[0_4px_10px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.07)] sm:p-6">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#b18c58]" />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.18em] text-white/45">
                {copy.addressLabel}
              </p>
              <p className="mt-2 break-words text-base sm:text-lg">{copy.address}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <a href={googleUrl} target="_blank" rel="noreferrer">
                <Navigation className="h-4 w-4" />
                {copy.openMaps}
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={appleUrl} target="_blank" rel="noreferrer">
                {copy.openAppleMaps}
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={wazeUrl} target="_blank" rel="noreferrer">
                {copy.openWaze}
              </a>
            </Button>
            <Button type="button" variant="outline" onClick={shareLocation}>
              <Share2 className="h-4 w-4" />
              {copy.shareLocation}
            </Button>
            <Button type="button" variant="outline" onClick={copyAddress}>
              <Copy className="h-4 w-4" />
              {copied ? copy.copied : copy.copyAddress}
            </Button>
          </div>
        </div>
      </section>

      <ReserveSection
        kicker={copy.reserveKicker}
        title={copy.reserveTitle}
        body={copy.reserveBody}
        emailLabel={copy.reserveEmailLabel}
        email={copy.reserveEmail}
        phoneLabel={copy.footer.phoneLabel}
        phone={copy.footer.phone}
        callNow={copy.callNow}
      />
    </>
  )
}
