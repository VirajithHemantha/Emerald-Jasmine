import { useEffect, useState } from "react";
import { motion } from "framer-motion";

/** Change the wedding date and time here. */
const WEDDING = new Date("2027-12-15T17:30:00+05:30").getTime();

export default function Countdown() {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const s = Math.max(0, Math.floor((WEDDING - now) / 1000));
  const parts = [
    ["days", Math.floor(s / 86400)],
    ["hours", Math.floor(s / 3600) % 24],
    ["minutes", Math.floor(s / 60) % 60],
    ["seconds", s % 60],
  ] as const;

  return (
    <section className="hedge relative overflow-hidden text-ivory">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(255,226,160,0.16),transparent_55%),linear-gradient(rgba(3,18,8,0.45),rgba(3,18,8,0.6))]" />
      <img src="/garden/filigree.webp" alt="" loading="lazy" className="absolute left-2 top-2 w-[44vw] md:left-4 md:top-4 md:w-60 xl:w-[23rem]" />
      <img src="/garden/filigree.webp" alt="" loading="lazy" className="absolute bottom-2 right-2 w-[44vw] rotate-180 md:bottom-4 md:right-4 md:w-60 xl:w-[23rem]" />

      <div className="relative mx-auto max-w-3xl px-6 pb-[52vw] pt-[50vw] text-center md:pb-64 md:pt-64 xl:pb-40 xl:pt-36">
        <h2 className="font-names text-[clamp(3.2rem,7vw,5.6rem)] leading-none">Counting the days</h2>
        <dl className="mx-auto mt-12 grid max-w-[21rem] grid-cols-2 gap-x-6 gap-y-10 md:max-w-none md:grid-cols-4">
          {parts.map(([label, value], i) => (
            <motion.div
              key={label}
              className="count-plaque"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, delay: i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <dt className="font-display text-xl leading-none text-bronze">{label}</dt>
              <dd className="font-display text-[3.6rem] leading-none tabular-nums text-emerald">{String(value).padStart(2, "0")}</dd>
              <img src="/garden/bloom.webp" alt="" className="absolute -bottom-[15%] left-1/2 w-[46%] -translate-x-1/2" />
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
