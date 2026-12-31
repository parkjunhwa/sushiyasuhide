import { useEffect, useMemo, useState } from "react"
import {
  Clock3,
  Globe,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react"
import { ApproachHero } from "@/components/ApproachHero"
import { BreathingCursor } from "@/components/BreathingCursor"
import { DirectionsPage } from "@/components/DirectionsPage"
import { MenuDialog } from "@/components/MenuDialog"
import { MenuPage } from "@/components/MenuPage"
import { MusicToggle } from "@/components/MusicToggle"
import { NorenCurtain } from "@/components/NorenCurtain"
import { PhotoRiver } from "@/components/PhotoRiver"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { galleryPhotos } from "@/data/gallery"
import { categories, menuItems, type MenuItem } from "@/data/menu"
import { copy, languages, type Lang } from "@/i18n"

const MAP_QUERY = "5255 Peachtree Blvd Suite 106, Chamblee, GA 30341"

function mapLanguage(lang: Lang) {
  return lang === "zh" ? "zh-CN" : lang
}

function mapEmbedUrl(lang: Lang) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&hl=${mapLanguage(lang)}&output=embed`
}

type SectionId = "intro" | "menu" | "directions"

function sectionFromSearch(): SectionId {
  const value = new URLSearchParams(window.location.search).get("section")
  if (value === "menu" || value === "directions" || value === "intro") return value
  return "intro"
}

export default function App() {
  const [lang, setLang] = useState<Lang>("en")
  const [section, setSection] = useState<SectionId>(sectionFromSearch)
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const [headerSolid, setHeaderSolid] = useState(false)
  const t = copy[lang]
  const overlayHeader =
    section === "menu" || section === "intro" || section === "directions"

  const grouped = useMemo(
    () =>
      categories.map((category) => ({
        ...category,
        items: menuItems.filter((item) => item.category === category.id),
      })),
    []
  )

  useEffect(() => {
    const current = languages.find((item) => item.code === lang)
    document.documentElement.lang = current?.htmlLang ?? lang
    document.documentElement.dir = current?.dir ?? "ltr"
  }, [lang])

  useEffect(() => {
    if (section !== "menu" && section !== "intro" && section !== "directions") {
      setHeaderSolid(false)
      return
    }

    const onScroll = () => {
      setHeaderSolid(window.scrollY > 28)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [section])

  function go(next: SectionId) {
    setSection(next)
    const url = new URL(window.location.href)
    if (next === "intro") url.searchParams.delete("section")
    else url.searchParams.set("section", next)
    window.history.replaceState(null, "", url)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <>
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#0c1326] text-white">
      <header
        className={
          overlayHeader
            ? `fixed inset-x-0 top-0 z-40 pt-[var(--safe-top)] transition-colors ${
                headerSolid
                  ? "border-b border-white/10 bg-[#0c1326]/88 backdrop-blur"
                  : "border-b border-transparent bg-transparent"
              }`
            : "sticky top-0 z-40 border-b border-white/10 bg-[#0c1326]/90 pt-[var(--safe-top)] backdrop-blur"
        }
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-3 pl-[max(1rem,var(--safe-left))] pr-[max(1rem,var(--safe-right))] sm:py-4 sm:pl-[max(1.25rem,var(--safe-left))] sm:pr-[max(1.25rem,var(--safe-right))]">
          <button onClick={() => go("intro")} className="min-w-0 shrink">
            <img
              src="/logos/logo-horizontal-light.svg"
              alt="Sushi Yasuhide"
              className="h-8 w-auto max-w-[min(62vw,220px)] sm:h-10 sm:max-w-none md:h-12"
            />
          </button>
          <div className="flex items-center gap-5">
            <nav className="hidden items-center gap-6 md:flex">
              {(
                [
                  ["intro", t.nav.intro],
                  ["menu", t.nav.menu],
                  ["directions", t.nav.directions],
                ] as [SectionId, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => go(id)}
                  className={`text-sm tracking-[0.08em] ${
                    section === id ? "text-[#f3d7a1]" : "text-white/65 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          <MusicToggle onLabel={t.musicOn} offLabel={t.musicOff} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label={t.language}
                className="shrink-0"
              >
                <Globe className="h-4 w-4 text-[#b18c58]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t.language}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={lang}
                onValueChange={(value) => setLang(value as Lang)}
              >
                {languages.map((item) => (
                  <DropdownMenuRadioItem key={item.code} value={item.code}>
                    {item.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {section === "intro" && (
          <>
            <ApproachHero imageSrc="/images/entrance.jpg" imageAlt={t.entrance}>
              <img
                src="/logos/logo-vertical-light.svg"
                alt="Sushi Yasuhide"
                className="hero-reveal-logo mx-auto mb-6 w-[min(68vw,240px)] sm:mb-8 sm:w-[min(78vw,340px)]"
              />
              <p className="hero-reveal-item hero-reveal-kicker font-script text-2xl text-[#f3d7a1] sm:text-3xl md:text-4xl">
                {t.heroKicker}
              </p>
              <h1 className="hero-reveal-item hero-reveal-title font-title mt-3 max-w-3xl text-center text-3xl tracking-tight sm:text-4xl md:text-6xl">
                {t.heroTitle}
              </h1>
              <p className="hero-reveal-item hero-reveal-body mx-auto mt-4 max-w-xl text-center text-sm leading-7 text-white/75 sm:mt-5 md:text-base">
                {t.heroBody}
              </p>
              <div className="hero-reveal-item hero-reveal-actions pointer-events-auto mt-7 flex w-full flex-wrap justify-center gap-3 sm:mt-8">
                <Button onClick={() => go("menu")}>{t.viewMenu}</Button>
                <Button variant="outline" onClick={() => go("directions")}>
                  {t.findUs}
                </Button>
              </div>
            </ApproachHero>

            <NorenCurtain
              imageSrc="/images/noren-curtain.png"
              imageAlt={t.noren}
              before={
                <section className="noren-before-copy mx-auto w-full max-w-2xl px-10 py-16 text-center sm:px-5">
                  <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
                    {t.beforeKicker}
                  </p>
                  <h2 className="font-title mt-3 text-3xl sm:text-4xl md:text-5xl">
                    {t.beforeTitle}
                  </h2>
                  <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/70 sm:mt-6 sm:text-base sm:leading-8">
                    {t.beforeBody}
                  </p>
                </section>
              }
            >
              <section className="noren-intro-copy mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-5 sm:py-20">
                <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
                  {t.houseKicker}
                </p>
                <h2 className="font-title mt-3 text-3xl sm:text-4xl md:text-5xl">
                  {t.houseTitle}
                </h2>
                <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:mt-6 sm:text-base sm:leading-8">
                  {t.houseBody}
                </p>
                <div className="mt-10 grid gap-8 text-left sm:mt-12 sm:grid-cols-2 sm:gap-10">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#b18c58]">
                      {t.craftKicker}
                    </p>
                    <h3 className="font-title mt-2 text-2xl sm:text-3xl">
                      {t.craftTitle}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-white/68">
                      {t.craftBody}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#b18c58]">
                      {t.roomKicker}
                    </p>
                    <h3 className="font-title mt-2 text-2xl sm:text-3xl">
                      {t.roomTitle}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-white/68">
                      {t.roomBody}
                    </p>
                  </div>
                </div>
              </section>
            </NorenCurtain>

            <PhotoRiver
              photos={galleryPhotos}
              kicker={t.galleryKicker}
              title={t.galleryTitle}
              body={t.galleryBody}
              hint={t.galleryHint}
              closeLabel={t.close}
              prevLabel={t.galleryPrev}
              nextLabel={t.galleryNext}
            />
          </>
        )}

        {section === "menu" && (
          <MenuPage
            lang={lang}
            t={t}
            grouped={grouped}
            onSelect={setSelected}
          />
        )}

        {section === "directions" && (
          <DirectionsPage
            copy={t}
            mapEmbed={mapEmbedUrl(lang)}
            mapQuery={MAP_QUERY}
            mapLang={mapLanguage(lang)}
          />
        )}
      </main>

      <footer className="border-t border-white/10 bg-[var(--section-footer)] pb-[calc(8.15rem+var(--safe-bottom))] pt-10 sm:pt-12 md:pb-[max(2rem,var(--safe-bottom))]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-5 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_0.9fr]">
          <div>
            <img
              src="/logos/logo-horizontal-light.svg"
              alt="Sushi Yasuhide"
              className="h-10 w-auto sm:h-12"
            />
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">
              {t.heroBody}
            </p>
          </div>

          <dl className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#b18c58]" />
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-white/40">
                  {t.footer.representativeLabel}
                </dt>
                <dd className="mt-1 text-white/85">{t.footer.representative}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b18c58]" />
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-white/40">
                  {t.footer.addressLabel}
                </dt>
                <dd className="mt-1 break-words text-white/85">{t.address}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#b18c58]" />
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-white/40">
                  {t.footer.phoneLabel}
                </dt>
                <dd className="mt-1">
                  <a
                    href="tel:+14085550199"
                    className="text-white/85 hover:text-[#f3d7a1]"
                  >
                    {t.footer.phone}
                  </a>
                </dd>
              </div>
            </div>
          </dl>

          <div>
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-white/40">
              <Clock3 className="h-4 w-4 text-[#b18c58]" />
              {t.footer.hoursLabel}
            </div>
            <dl className="space-y-2 text-sm text-white/85">
              {t.hours.map(([day, time]) => (
                <div key={day} className="flex justify-between gap-4">
                  <dt>{day}</dt>
                  <dd className="text-white/70">{time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-4 pt-5 text-center text-xs text-white/40 sm:px-5">
          {t.footer.copyright}
        </div>
      </footer>
    </div>

      <nav className="mobile-glass-nav fixed bottom-[calc(4rem+var(--safe-bottom))] left-[max(1rem,var(--safe-left))] right-[max(1rem,var(--safe-right))] z-40 grid grid-cols-3 gap-0.5 rounded-full px-1.5 py-1.5 text-white md:hidden">
        {(
          [
            ["intro", t.nav.intro],
            ["menu", t.nav.menu],
            ["directions", t.nav.directions],
          ] as [SectionId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => go(id)}
            className={`min-w-0 rounded-full px-1 py-2 text-center text-[13px] font-bold leading-tight tracking-[0.04em] ${
              section === id
                ? "bg-[#b18c58] text-[#0c1326]"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <MenuDialog
        item={selected}
        lang={lang}
        closeLabel={t.close}
        ingredientsLabel={t.ingredients}
        prevLabel={t.menuPrev}
        nextLabel={t.menuNext}
        sectionsLabel={t.menuSections}
        onClose={() => setSelected(null)}
        onSelect={setSelected}
      />
      <BreathingCursor />
    </>
  )
}
