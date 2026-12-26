import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import Butterfly from "./Butterfly";

type Spot = [x: number, y: number, size: number]; // centre in % of the screen, width in vw
type Flier = { tall?: Spot; wide?: Spot; tilt: number };

/** Two streams of butterflies curving round the welcome wreath. `tall` is phones/tablets upright, `wide` everything else. */
const FLOCK: Flier[] = [
  { tall: [15, 10, 20], wide: [11, 18, 9.5], tilt: 24 },
  { tall: [31, 17, 8], wide: [23, 11, 4.4], tilt: 38 },
  { tall: [7, 21, 7], wide: [5, 38, 3.6], tilt: -16 },
  { tall: [27, 4, 6], wide: [20.5, 36, 6.2], tilt: 12 },
  { tall: [71, 5, 8], wide: [79, 11, 4], tilt: -26 },
  { tall: [92, 17, 11], wide: [89, 21, 7], tilt: -18 },
  { tall: [14, 80, 17], wide: [16, 79, 8.6], tilt: 32 },
  { tall: [31, 87, 10], wide: [27, 90, 4.8], tilt: 18 },
  { tall: [48, 86.5, 15], wide: [82, 54, 9.2], tilt: -8 },
  { tall: [68, 86, 7], wide: [75, 74, 4.8], tilt: -30 },
  { tall: [86, 81, 20], wide: [89, 82, 7.6], tilt: -28 },
  { tall: [80, 94, 11], wide: [94, 44, 4.4], tilt: -14 },
  { tall: [32, 96, 6], wide: [10, 58, 5.2], tilt: 20 },
  { tall: [64, 97, 5], wide: [79, 93, 3.4], tilt: -36 },
  { wide: [23.5, 61, 3.3], tilt: 34 },
  { wide: [75.5, 33, 3.6], tilt: -34 },
  { wide: [96, 66, 3], tilt: -20 },
];

/** A few already in the garden, around the names and the arch. */
const GREETERS: Flier[] = [
  { tall: [87, 29, 13], wide: [81, 21, 8], tilt: -20 },
  { tall: [22, 25, 7], wide: [23, 19, 4.6], tilt: 26 },
  { tall: [68, 26, 6], wide: [70, 10, 3.2], tilt: -34 },
  { wide: [13, 78, 6.4], tilt: 22 },
  { wide: [25, 86, 3.4], tilt: 36 },
  { wide: [87, 77, 7], tilt: -24 },
  { wide: [94, 36, 3.6], tilt: -12 },
];

function place({ tall, wide }: Flier) {
  const vars: Record<string, string> = {};
  if (tall) [vars["--tx"], vars["--ty"], vars["--ts"]] = [`${tall[0]}%`, `${tall[1]}%`, `${tall[2]}vw`];
  if (wide) [vars["--wx"], vars["--wy"], vars["--ws"]] = [`${wide[0]}%`, `${wide[1]}%`, `${wide[2]}vw`];
  return vars as CSSProperties;
}

function Hovering({ flier, i }: { key?: number; flier: Flier; i: number }) {
  const far = (flier.wide?.[2] ?? 9) < 4;
  return (
    <div className={`flier ${flier.tall ? "" : "wide-only"} ${far ? "is-far" : ""}`} style={place(flier)}>
      <div className="hover-drift" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${5.5 + (i % 4)}s` }}>
        <Butterfly tilt={flier.tilt} delay={i * 0.55} />
      </div>
    </div>
  );
}

/** Flies in from the nearest side of the screen and settles into place. */
function Settling({ p, i, still }: { key?: number; p: MotionValue<number>; i: number; still: boolean }) {
  const flier = FLOCK[i];
  const side = (flier.wide ?? flier.tall!)[0] < 50 ? -1 : 1;
  const span = [0.6 + i * 0.01, 0.8 + i * 0.01];
  const ease = (t: number) => 1 - (1 - t) ** 3;
  const x = useTransform(p, span, [still ? 0 : side * (120 + (i % 3) * 60), 0], { ease });
  const y = useTransform(p, span, [still ? 0 : 90 + (i % 4) * 50, 0], { ease });
  const opacity = useTransform(p, [span[0], span[0] + 0.07], [0, 1]);
  return (
    <motion.div style={{ x, y, opacity }} className="absolute inset-0">
      <Hovering flier={flier} i={i} />
    </motion.div>
  );
}

/** Opening scene: scrolling walks the guest through the jasmine arch into the light. */
export default function GardenGate({ guestName }: { guestName: string | null }) {
  const track = useRef<HTMLElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [zoom, setZoom] = useState(4);

  useEffect(() => {
    const measure = () => {
      const g = gate.current;
      if (!g) return;
      // Enough to push both the arch curve and its garland off screen.
      setZoom(Math.max(window.innerWidth / g.offsetWidth, window.innerHeight / g.offsetHeight) * 1.55);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] });
  const scale = useTransform(p, [0, 0.7], [1, still ? 1 : zoom], { ease: (t) => t * t });
  const hedge = useTransform(p, [0, 0.7], [1, still ? 1 : 1.35]);
  const names = useTransform(p, [0, 0.22], [1, 0]);
  const left = useTransform(p, [0, 0.3], [0, still ? 0 : -160]);
  const right = useTransform(p, [0, 0.3], [0, still ? 0 : 160]);
  const garland = useTransform(p, [0.5, 0.68], [1, still ? 1 : 0]);
  const arrive = useTransform(p, [0.5, 0.66], [0, 1]);
  const welcome = useTransform(p, [0.6, 0.76], [0, 1]);
  const guideX = useTransform(p, [0, 0.3, 0.6, 1], ["6vw", "24vw", "62vw", "76vw"]);
  const guideY = useTransform(p, [0, 0.3, 0.6, 1], ["31svh", "52svh", "24svh", "14svh"]);
  const drop = useTransform(p, [0.58, 0.82], [still ? "0svh" : "-115svh", "0svh"], { ease: (t) => 1 - (1 - t) ** 3 });
  const swing = useTransform(p, [0.58, 0.72, 0.82, 0.9], still ? [0, 0, 0, 0] : [-9, 5, -2, 0]);
  const onward = useTransform(p, [0.76, 0.86], [0, 1]);
  const lift = useTransform(p, [0, 0.25], [0, still ? 0 : -120]);
  const guide = useTransform(p, [0.56, 0.66], [1, 0]);

  return (
    <section ref={track} className="relative h-[290svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-hedge">
        <motion.div className="hedge absolute inset-0" style={{ scale: hedge }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(255,226,160,0.16),transparent_50%),linear-gradient(rgba(3,18,8,0.55),rgba(3,18,8,0.3)_60%,rgba(3,18,8,0.75))]" />

        <h1 className="sr-only">The wedding of Anudi and Dewmin</h1>

        {/* Names: above the arch on phones, either side of it on wide screens */}
        <motion.div
          aria-hidden
          style={{ opacity: names }}
          className="absolute inset-x-0 top-[max(6.5svh,3.2rem)] text-center font-names text-[min(17vw,9.5svh)] leading-none text-[#fdf3df] [text-shadow:0_4px_24px_rgba(0,12,4,0.9)] lg:hidden landscape:hidden"
        >
          Anudi <span className="text-gilt">&amp;</span> Dewmin
        </motion.div>

        <div className="absolute inset-0 flex items-end justify-center">
          <motion.div
            aria-hidden
            style={{ opacity: names, x: left }}
            className="mb-[36svh] hidden flex-1 pr-[6.5vw] text-right font-names text-[min(7.8vw,22svh)] leading-none text-[#fdf3df] [text-shadow:0_4px_30px_rgba(0,12,4,0.9)] lg:block landscape:block"
          >
            Anudi
          </motion.div>

          <motion.div ref={gate} className="gate shrink-0" style={{ scale }}>
            <div className="gate-view garden-light">
              <motion.div style={{ opacity: names }} className="save-date">
                <span aria-hidden className="save-date-amp hidden lg:block landscape:block">&amp;</span>
                <p className="save-date-day">Wednesday</p>
                <p className="save-date-main">
                  <span className="save-date-num">15</span>
                  <span className="save-date-month">December</span>
                </p>
                <p className="save-date-year"><span>2027</span></p>
                <img src="/garden/bloom.webp" alt="" className="save-date-bloom" />
                <p className="save-date-place">Kithul Kanda</p>
              </motion.div>
            </div>
            <motion.img src="/garden/arch.webp" alt="" className="garland" style={{ opacity: garland }} />
            <motion.div style={{ opacity: garland }} className="absolute -right-[13%] top-[9%] w-[34%]">
              <Butterfly tilt={24} delay={1.2} />
            </motion.div>
          </motion.div>

          <motion.div
            aria-hidden
            style={{ opacity: names, x: right }}
            className="mb-[36svh] hidden flex-1 pl-[5.5vw] text-left font-names text-[min(7.8vw,22svh)] leading-none text-[#fdf3df] [text-shadow:0_4px_30px_rgba(0,12,4,0.9)] lg:block landscape:block"
          >
            Dewmin
          </motion.div>
        </div>

        <motion.div aria-hidden style={{ opacity: names, y: lift }} className="pointer-events-none absolute inset-0">
          {GREETERS.map((flier, i) => <Hovering key={i} flier={flier} i={i} />)}
        </motion.div>

        <motion.div style={{ opacity: names }} className="scroll-cue">
          Scroll down
          <span aria-hidden />
        </motion.div>

        {/* The light beyond the arch fills the screen */}
        <motion.div style={{ opacity: arrive }} className="garden-light absolute inset-0" />

        {/* One leads the way as the guest walks in */}
        <motion.div style={{ x: guideX, y: guideY, opacity: guide }} className="is-flying absolute left-0 top-0 w-[clamp(4.5rem,9vw,8.5rem)]">
          <Butterfly tilt={-14} />
        </motion.div>

        {/* Welcome medallion, let down on ribbons once the guest is through the arch */}
        <motion.div style={{ y: drop, rotate: swing, opacity: still ? welcome : 1 }} className="medallion">
          <span className="medallion-ribbon left-[34%]" />
          <span className="medallion-ribbon right-[34%]" />
          <div className="medallion-face">
            <p className="font-names -translate-x-[1cqw] text-[13cqw] leading-none text-emerald">Welcome</p>
            <p className={`mt-[3.5cqw] font-display leading-[1.15] text-balance text-ink ${(guestName?.length ?? 0) > 22 ? "text-[5.6cqw]" : "text-[6.8cqw]"}`}>{guestName || "Our beloved guests"}</p>
            <p className="mt-[3cqw] font-display text-[max(4cqw,0.8rem)] leading-snug text-balance text-bronze">
              to the wedding of Anudi &amp; Dewmin
            </p>
          </div>
          <img src="/garden/wreath.webp" alt="" className="absolute inset-0 h-full w-full" />
          <Butterfly className="!absolute right-[1%] top-[5%] w-[27%]" tilt={22} delay={0.6} />
        </motion.div>

        <div aria-hidden className="pointer-events-none absolute inset-0">
          {FLOCK.map((_, i) => <Settling key={i} p={p} i={i} still={!!still} />)}
        </div>

        <motion.div aria-hidden style={{ opacity: onward }} className="scroll-cue">
          Scroll down
          <span />
        </motion.div>
      </div>
    </section>
  );
}
