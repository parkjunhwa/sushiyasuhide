const decorShadow = "drop-shadow-[0_16px_24px_rgba(0,0,0,0.55)]"
const decorTone = "brightness-[0.9] contrast-[0.96] saturate-[0.9]"

type Side = "start" | "end"

type DecorItem = {
  src: string
  side: Side
  top: string
  width: string
  rotate?: number
  flip?: boolean
  noren?: boolean
  shift?: string
}

const ITEMS: DecorItem[] = [
  {
    src: "/images/decor/noren.png",
    side: "start",
    top: "1.25rem",
    width: "w-[14rem] 2xl:w-[16.5rem]",
    noren: true,
  },
  {
    src: "/images/decor/knife.png",
    side: "end",
    top: "5.5rem",
    width: "w-[14.25rem] 2xl:w-[17.25rem]",
    rotate: 38,
    flip: true,
    shift: "translate-x-[22%]",
  },
  {
    src: "/images/decor/garnish.png",
    side: "start",
    top: "28%",
    width: "w-[12.5rem] 2xl:w-[14.75rem]",
    rotate: -10,
  },
  {
    src: "/images/decor/board.png",
    side: "end",
    top: "36%",
    width: "w-[14.75rem] 2xl:w-[17.5rem]",
    rotate: 8,
  },
  {
    src: "/images/decor/chopsticks.png",
    side: "start",
    top: "62%",
    width: "w-[14.25rem] 2xl:w-[17rem]",
    rotate: 18,
  },
  {
    src: "/images/decor/sake.png",
    side: "end",
    top: "84%",
    width: "w-[11.25rem] 2xl:w-[13.5rem]",
  },
]

function Noren({ width }: { width: string }) {
  return (
    <div className={`relative ${width}`}>
      <img
        src="/images/decor/noren.png"
        alt=""
        className={`w-full ${decorShadow} ${decorTone}`}
      />
      <img
        src="/logos/logo-noren.png"
        alt=""
        className="absolute left-[14%] top-[24%] w-[80%] opacity-90"
      />
    </div>
  )
}

export function MenuSideDecor() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden min-[1440px]:block"
    >
      {ITEMS.map((item) => (
        <div
          key={item.src}
          className={`absolute ${
            item.noren
              ? "start-0 -translate-x-[12%]"
              : item.shift
                ? `end-0 ${item.shift}`
                : item.side === "start"
                  ? "start-0 -translate-x-1/2"
                  : "end-0 translate-x-1/2"
          }`}
          style={{ top: item.top }}
        >
          {item.noren ? (
            <Noren width={item.width} />
          ) : (
            <img
              src={item.src}
              alt=""
              className={`${item.width} ${decorShadow} ${decorTone}`}
              style={
                item.rotate || item.flip
                  ? {
                      transform: `${item.flip ? "scaleX(-1) " : ""}rotate(${item.rotate ?? 0}deg)`,
                    }
                  : undefined
              }
            />
          )}
        </div>
      ))}
    </div>
  )
}
