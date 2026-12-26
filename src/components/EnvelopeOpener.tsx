import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Butterfly from "./Butterfly";

interface Props {
  guestName: string | null;
  /** Fires on the tap itself, while the browser still counts it as a user gesture. */
  onUnseal: () => void;
  onOpen: () => void;
}

const LAYERS = ["env-flap", "env-card", "env-pocket", "arch"];

export default function EnvelopeOpener({ guestName, onUnseal, onOpen }: Props) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number>(0);

  // Everything behind the seal must be decoded before the first tap.
  useEffect(() => {
    LAYERS.forEach((n) => {
      new Image().src = `/garden/${n}.webp`;
    });
    return () => window.clearTimeout(timer.current);
  }, []);

  const unseal = () => {
    if (open) return;
    setOpen(true);
    onUnseal();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(onOpen, still ? 1600 : 4300);
  };

  return (
    <motion.section
      className="hedge fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
      exit={{ opacity: 0, scale: 1.25 }}
      transition={{ duration: 1.1, ease: [0.5, 0, 0.3, 1] }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(255,226,160,0.2),transparent_42%),radial-gradient(ellipse_at_center,transparent_35%,rgba(2,14,6,0.88)_100%)]" />
      <img src="/garden/filigree.webp" alt="" className="absolute left-2 top-2 w-[min(46vw,25rem,56svh)]" />
      <img src="/garden/filigree.webp" alt="" className="absolute bottom-2 right-2 w-[min(46vw,25rem,56svh)] rotate-180" />

      <motion.button
        type="button"
        onClick={unseal}
        aria-label="Open the invitation from Anudi and Dewmin"
        className="relative cursor-pointer touch-manipulation"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className={`env ${open ? "is-open" : ""}`}>
          <div className="env-shadow" />
          <div className="env-inside" />
          <div className="env-flap"><img src="/garden/env-flap.webp" alt="" /></div>
          <div className="env-card">
            <img src="/garden/env-card.webp" alt="" />
            <div className="env-card-text">
              <p className="names">Anudi &amp; Dewmin</p>
              <p className="date">Wednesday, 15 December 2027</p>
            </div>
          </div>
          <div className="env-pocket"><img src="/garden/env-pocket.webp" alt="" /></div>
          <div className="env-closed"><img src="/garden/env-closed.webp" alt="" /></div>
          <div className="env-glint" />
          <motion.div
            className={`z-10 ${open ? "is-flying" : ""}`}
            style={{ left: "70%", top: "29%", width: "26%" }}
            animate={open ? { x: ["0%", "60%", "-40%", "160%"], y: ["0%", "-90%", "-230%", "-620%"], rotate: [0, 18, -14, 26] } : {}}
            transition={{ duration: 3.4, times: [0, 0.25, 0.6, 1], ease: "easeInOut" }}
          >
            <Butterfly tilt={16} />
          </motion.div>
        </div>
      </motion.button>

      <motion.div
        className="absolute inset-x-6 bottom-[max(9svh,4.5rem)] text-center text-ivory"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: open ? 0.3 : 1, delay: open ? 0 : 0.9 }}
      >
        {guestName && <p className="font-display text-2xl leading-snug">For {guestName}</p>}
        <p className="text-lg text-[#e9d3a3]">Touch the seal to open</p>
      </motion.div>
    </motion.section>
  );
}
