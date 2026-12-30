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
      <section className="relative isolate min-h-[52svh] overflow-hidden sm:min-h-[62svh]">
        <ParallaxImage
          src="/images/chef-cooking.jpg"
          alt={t.cooking}
          amount={0.28}
          scale={1.22}
        />
        <div className="absolute inset-0 bg-[#0c1326]/55" />
        <div className="relative mx-auto flex min-h-[52svh] max-w-6xl flex-col items-center justify-center px-4 py-16 text-center sm:min-h-[62svh] sm:px-5">
          <p className="font-script text-2xl text-[#f3d7a1] sm:text-3xl">
            {t.menuKicker}
          </p>
          <h1 className="font-title mt-3 text-4xl sm:text-5xl md:text-6xl">
            {t.menuTitle}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            {t.menuHint}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-5 sm:py-16">
        <p className="text-xs uppercase tracking-[0.22em] text-[#b18c58]">
          {t.menuKicker}
        </p>
        <h2 className="font-title mt-3 text-3xl sm:text-4xl">{t.menuLeadTitle}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
          {t.menuLead}
        </p>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 sm:space-y-20 sm:px-5">
        {grouped.map((group, index) => (
          <div key={group.id}>
            <section>
              <h3
                className={`mb-6 text-center text-2xl text-[#f3d7a1] sm:mb-8 sm:text-3xl ${
                  lang === "ja" || lang === "zh" ? "font-kanji" : "font-script"
                }`}
              >
                {group.label[lang]}
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    className="group overflow-hidden rounded-[0.5rem] bg-[#10182c] text-start transition hover:bg-[#15203a]"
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
                ))}
              </div>
            </section>

            {index === 1 &&
              featured.map((item, featuredIndex) => (
                <section
                  key={item.id}
                  className="mt-16 overflow-hidden rounded-[0.5rem] bg-[#10182c] sm:mt-20 lg:grid lg:grid-cols-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className={`block h-[240px] w-full overflow-hidden sm:h-[320px] lg:h-[420px] ${
                      featuredIndex === 1 ? "lg:order-2" : ""
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name[lang]}
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <div
                    className={`flex flex-col justify-center px-5 py-8 sm:px-8 sm:py-10 ${
                      featuredIndex === 1 ? "lg:order-1" : ""
                    }`}
                  >
                    <p className="text-xs uppercase tracking-[0.22em] text-[#b18c58]">
                      {t.featuredKicker}
                    </p>
                    <h3 className="font-title mt-3 text-3xl sm:text-4xl">
                      {item.name[lang]}
                    </h3>
                    <p className="mt-4 text-sm leading-7 text-white/70">
                      {item.detail[lang]}
                    </p>
                    <p className="mt-5 text-[1.4em] leading-tight text-[#f3d7a1]">
                      {item.price}
                    </p>
                    <div className="mt-6">
                      <Button onClick={() => onSelect(item)}>
                        {t.featuredCta}
                      </Button>
                    </div>
                  </div>
                </section>
              ))}
          </div>
        ))}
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
