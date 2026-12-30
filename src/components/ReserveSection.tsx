import { Mail, Phone } from "lucide-react"
import { ParallaxImage } from "@/components/ParallaxImage"
import { Button } from "@/components/ui/button"

const PHONE_HREF = "tel:+14085550199"

type ReserveSectionProps = {
  kicker: string
  title: string
  body: string
  emailLabel: string
  email: string
  phoneLabel: string
  phone: string
  callNow: string
}

export function ReserveSection({
  kicker,
  title,
  body,
  emailLabel,
  email,
  phoneLabel,
  phone,
  callNow,
}: ReserveSectionProps) {
  const emailHref = `mailto:${email}`

  return (
    <section className="relative isolate mt-16 min-h-[420px] overflow-hidden sm:mt-20 sm:min-h-[480px]">
      <ParallaxImage
        src="/images/gallery/gallery-06-dining.jpg"
        alt=""
        amount={0.28}
        scale={1.22}
      />
      <div className="absolute inset-0 bg-[#070e1c]/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070e1c]/18 via-transparent to-[#070e1c]/26" />
      <div className="relative mx-auto flex min-h-[420px] max-w-4xl flex-col items-center justify-center px-4 py-16 text-center sm:min-h-[480px] sm:px-5">
        <p className="text-xs uppercase tracking-[0.22em] text-[#b18c58]">
          {kicker}
        </p>
        <h2 className="font-title mt-3 text-3xl sm:text-4xl md:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
          {body}
        </p>
        <div className="mt-8 flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={emailHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#10182c]/80 px-5 text-sm text-white hover:border-[#b18c58]/60"
          >
            <Mail className="h-4 w-4 text-[#b18c58]" />
            <span>
              <span className="me-2 text-white/45">{emailLabel}</span>
              {email}
            </span>
          </a>
          <a
            href={PHONE_HREF}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#10182c]/80 px-5 text-sm text-white hover:border-[#b18c58]/60"
          >
            <Phone className="h-4 w-4 text-[#b18c58]" />
            <span>
              <span className="me-2 text-white/45">{phoneLabel}</span>
              {phone}
            </span>
          </a>
        </div>
        <a href={PHONE_HREF} className="mt-4 w-full max-w-xl md:hidden">
          <Button className="w-full">
            <Phone className="h-4 w-4" />
            {callNow}
          </Button>
        </a>
      </div>
    </section>
  )
}
