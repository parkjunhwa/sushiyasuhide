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
import { MusicToggle } from "@/components/MusicToggle"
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
const MAP_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=15&output=embed`

type SectionId = "intro" | "menu" | "directions"

export default function App() {
  const [lang, setLang] = useState<Lang>("en")
  const [section, setSection] = useState<SectionId>("intro")
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const t = copy[lang]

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

  function go(next: SectionId) {
    setSection(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#0c1326] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c1326]/90 pt-[var(--safe-top)] backdrop-blur">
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

            <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-5 sm:py-28">
              <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
                {t.houseKicker}
              </p>
              <h2 className="font-title mt-3 text-3xl sm:text-4xl md:text-5xl">
                {t.houseTitle}
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-white/70 sm:text-base">
                {t.houseBody}
              </p>
            </section>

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
          <section className="mx-auto grid max-w-6xl gap-8 px-4 py-8 pb-[calc(2rem+var(--mobile-nav-space))] sm:px-5 sm:py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
            <div className="relative min-h-[240px] overflow-hidden rounded-2xl sm:min-h-[320px] sm:rounded-[20px] lg:min-h-[420px]">
              <img
                src="/images/chef-cooking.jpg"
                alt={t.cooking}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[#0c1326]/45" />
              <div className="relative flex h-full flex-col justify-end p-5 sm:p-8">
                <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
                  {t.menuKicker}
                </p>
                <h2 className="font-title mt-2 text-3xl sm:text-4xl lg:text-5xl">
                  {t.menuTitle}
                </h2>
                <p className="mt-3 max-w-sm text-sm text-white/75 sm:mt-4">
                  {t.menuHint}
                </p>
              </div>
            </div>

            <div className="space-y-8 sm:space-y-10">
              {grouped.map((group) => (
                <div key={group.id}>
                  <h3
                    className={`mb-3 text-2xl text-[#f3d7a1] sm:mb-4 sm:text-3xl ${
                      lang === "ja" || lang === "zh" ? "font-kanji" : "font-script"
                    }`}
                  >
                    {group.label[lang]}
                  </h3>
                  <div className="space-y-3">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setSelected(item)}
                        className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#10182c] p-3 text-start transition hover:border-[#b18c58]/60 sm:gap-4"
                      >
                        <img
                          src={item.image}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-lg object-cover sm:h-16 sm:w-16"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-medium">{item.name[lang]}</p>
                            <p className="shrink-0 text-sm text-white/80">
                              {item.price}
                            </p>
                          </div>
                          <p className="mt-1 truncate text-sm text-white/55">
                            {item.summary[lang]}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {section === "directions" && (
          <DirectionsPage copy={t} mapEmbed={MAP_EMBED} mapQuery={MAP_QUERY} />
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#0a1020] pb-[calc(8rem+var(--safe-bottom))] pt-10 sm:pb-[calc(9rem+var(--safe-bottom))] sm:pt-12 md:pb-[max(3rem,var(--safe-bottom))]">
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

      <nav className="mobile-glass-nav fixed bottom-[calc(1rem+var(--safe-bottom))] left-1/2 z-40 flex w-[min(calc(100vw-1.25rem-var(--safe-left)-var(--safe-right)),22rem)] -translate-x-1/2 items-center justify-between gap-0.5 rounded-full px-1.5 py-1.5 text-white sm:bottom-[calc(1.25rem+var(--safe-bottom))] sm:w-auto sm:justify-center sm:gap-1 sm:px-2 sm:py-2 md:hidden">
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
            className={`min-w-0 flex-1 rounded-full px-2 py-2 text-[11px] leading-tight sm:flex-none sm:px-4 sm:text-sm ${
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
    </div>
  )
}
