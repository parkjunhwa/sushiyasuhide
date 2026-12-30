import { MenuSideDecor } from "@/components/MenuSideDecor"
import { ParallaxImage } from "@/components/ParallaxImage"
import { Button } from "@/components/ui/button"
import { ReserveSection } from "@/components/ReserveSection"
import { menuItems, type MenuItem } from "@/data/menu"
import type { Lang, copy } from "@/i18n"

type MenuCopy = (typeof copy)[Lang]

type MenuGroup = {
  id: MenuItem["category"]
  label: Record<Lang, string>
  items: MenuItem[]
}

type MenuPageProps = {
  lang: Lang
  t: MenuCopy
  grouped: MenuGroup[]
  onSelect: (item: MenuItem) => void
}

const FEATURED_IDS = ["omakase", "omakase-premium"] as const

export function MenuPage({ lang, t, grouped, onSelect }: MenuPageProps) {
  const featured = FEATURED_IDS.map((id) =>
    menuItems.find((item) => item.id === id)
  ).filter((item): item is MenuItem => Boolean(item))

  return (
    <div>
      {featured.map((item, featuredIndex) => (
        <section
          key={item.id}
          className={`relative isolate overflow-hidden ${
            featuredIndex === 0
              ? "min-h-[100svh]"
              : "min-h-[72svh] sm:min-h-[80svh]"
          }`}
        >
          <ParallaxImage
            src={item.image}
            alt={item.name[lang]}
            amount={0.22}
            scale={1.18}
          />
          <div className="absolute inset-0 bg-[#050914]/32" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050914]/88 via-[#050914]/58 to-[#050914]/28" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/78 via-transparent to-[#050914]/42" />
          <div
            className={`relative mx-auto flex max-w-6xl flex-col justify-end px-4 pb-[calc(var(--mobile-nav-space)+1.25rem)] pt-[calc(6.75rem+var(--safe-top))] sm:px-5 md:pb-20 ${
              featuredIndex === 0
                ? "min-h-[100svh]"
                : "min-h-[72svh] sm:min-h-[80svh]"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.22em] text-[#b18c58]">
              {t.featuredKicker}
            </p>
            <h2 className="font-title mt-3 max-w-xl text-4xl sm:text-5xl md:text-6xl">
              {item.name[lang]}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              {item.detail[lang]}
            </p>
            <p className="mt-5 text-[1.4em] leading-tight text-[#f3d7a1]">
              {item.price}
            </p>
            <div className="mt-6">
              <Button onClick={() => onSelect(item)}>{t.featuredCta}</Button>
            </div>
          </div>
        </section>
      ))}

      <div className="relative">
        <MenuSideDecor />

        <section className="relative z-10 mx-auto max-w-3xl px-4 py-14 text-center sm:px-5 sm:py-16">
          <p className="text-xs uppercase tracking-[0.22em] text-[#b18c58]">
            {t.menuKicker}
          </p>
          <h2 className="font-title mt-3 text-3xl sm:text-4xl">{t.menuLeadTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
            {t.menuLead}
          </p>
        </section>

        <div className="relative z-10 mx-auto max-w-6xl space-y-16 px-4 sm:space-y-20 sm:px-5 xl:px-8">
          {grouped.map((group) => (
            <section key={group.id}>
              <h3
                className={`mb-6 text-center text-2xl text-[#f3d7a1] sm:mb-8 sm:text-3xl ${
                  lang === "ja" || lang === "zh" ? "font-kanji" : "font-script"
                }`}
              >
                {group.label[lang]}
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
                {group.items.map((item) => {
                  const isOmakase = FEATURED_IDS.includes(
                    item.id as (typeof FEATURED_IDS)[number]
                  )
                  return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    className={`group overflow-hidden rounded-[0.5rem] bg-[#070b16] text-start transition hover:bg-[#0a1220] ${
                      isOmakase
                        ? ""
                        : "shadow-[0_4px_10px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.07)] hover:-translate-y-px hover:shadow-[0_6px_12px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.1)]"
                    }`}
                  >
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={item.image}
                        alt=""
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                      <p className="font-medium leading-6">{item.name[lang]}</p>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-white/55">
                        {item.summary[lang]}
                      </p>
                      <p className="mt-2 text-[1.4em] leading-tight text-[#f3d7a1]">
                        {item.price}
                      </p>
                    </div>
                  </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      <ReserveSection
        kicker={t.reserveKicker}
        title={t.reserveTitle}
        body={t.reserveBody}
        emailLabel={t.reserveEmailLabel}
        email={t.reserveEmail}
        phoneLabel={t.footer.phoneLabel}
        phone={t.footer.phone}
        callNow={t.callNow}
      />
    </div>
  )
}
