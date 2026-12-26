import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { Check, Mail, Volume2, VolumeX } from "lucide-react";
import AdminPanel from "./components/AdminPanel";
import Butterfly from "./components/Butterfly";
import Countdown from "./components/Countdown";
import EnvelopeOpener from "./components/EnvelopeOpener";
import GardenAir from "./components/GardenAir";
import GardenGate from "./components/GardenGate";

const backgroundMusic = "/ama_anjana_flute.mp3";
const googleScriptUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL?.trim() || "";
const mapsUrl = "https://maps.app.goo.gl/Fw6MGDC4ifQxHhRLA";

type Status = "idle" | "sending" | "success" | "error";

const rise = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 1, ease: [0.2, 0.8, 0.2, 1] as const },
};

const programme = [
  { time: "5.30 pm", title: "The wedding", text: "Please join us in the afternoon at Kithul Kanda." },
  { time: "5.45 pm", title: "Registration", text: "The signing of the marriage register." },
  { time: "Afterwards", title: "Reception", text: "Stay with us for an evening of love and laughter." },
];

/** The order of the day, told along a stem that grows and blossoms as you scroll. */
function Programme() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });

  return (
    <ol ref={ref} className="relative mx-auto mt-14 max-w-3xl">
      <motion.span
        aria-hidden
        style={{ scaleY: scrollYProgress }}
        className="absolute bottom-10 left-10 top-10 w-[3px] origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-[#7c9a4a] to-emerald md:left-1/2"
      />
      {programme.map((item, i) => (
        <li key={item.title} className="relative grid min-h-44 grid-cols-[5rem_1fr] items-center gap-x-4 md:grid-cols-[1fr_7rem_1fr] md:gap-x-6">
          <motion.img
            src="/garden/bloom.webp"
            alt=""
            initial={{ scale: 0, rotate: -120 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 1.1, ease: [0.2, 1.2, 0.3, 1] }}
            className="relative col-start-1 row-start-1 w-full max-w-none scale-110 md:col-start-2"
          />
          <motion.div {...rise} className={`col-start-2 row-start-1 ${i % 2 ? "md:col-start-3" : "md:col-start-1 md:text-right"}`}>
            <p className="font-display text-xl text-bronze">{item.time}</p>
            <h3 className="font-display text-3xl leading-tight text-emerald md:text-4xl">{item.title}</h3>
            <p className="mt-1 text-pretty">{item.text}</p>
          </motion.div>
        </li>
      ))}
    </ol>
  );
}

export default function WeddingInvitation() {
  const [isOpened, setIsOpened] = useState(false);
  const [rsvpForm, setRsvpForm] = useState({ name: "", place: "", attending: "yes", guests: "1" });
  const [wishForm, setWishForm] = useState({ name: "", message: "" });
  const [rsvpStatus, setRsvpStatus] = useState<Status>("idle");
  const [wishStatus, setWishStatus] = useState<Status>("idle");

  // Personal links look like ?to=Mr._&_Mrs._Silva
  const [guestName] = useState(() => new URLSearchParams(window.location.search).get("to")?.replace(/_/g, " ").trim() || null);

  const [musicAudible, setMusicAudible] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUnlockedRef = useRef(false);

  const playMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    try {
      audio.muted = false;
      audio.volume = 1;
      await audio.play();
      audioUnlockedRef.current = true;
      setMusicAudible(true);
      return true;
    } catch (err) {
      console.error("Audio play failed:", err);
      return false;
    }
  }, []);

  const playMutedMusicFallback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    try {
      audio.muted = true;
      audio.volume = 1;
      await audio.play();
      setMusicAudible(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const unlockAudioFromGesture = useCallback(async () => {
    if (audioUnlockedRef.current) return;

    const ok = await playMusic();

    if (!ok) {
      await playMutedMusicFallback();
    }
  }, [playMusic, playMutedMusicFallback]);

  const handleSoundToggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    void unlockAudioFromGesture();

    const wantOn = audio.muted || audio.paused;
    if (wantOn) {
      audio.muted = false;
      void audio.play().then(
        () => setMusicAudible(true),
        () => { },
      );
    } else {
      audio.muted = true;
      setMusicAudible(false);
    }
  }, [unlockAudioFromGesture]);

  useEffect(() => {
    const handler = () => {
      void unlockAudioFromGesture();
    };

    document.addEventListener("pointerdown", handler, { capture: true, passive: true });
    document.addEventListener("touchstart", handler, { capture: true, passive: true });

    return () => {
      document.removeEventListener("pointerdown", handler, true);
      document.removeEventListener("touchstart", handler, true);
    };
  }, [unlockAudioFromGesture]);

  const submitToGoogleSheet = async (payload: Record<string, string>) => {
    if (!googleScriptUrl) {
      throw new Error("Missing VITE_GOOGLE_SCRIPT_URL");
    }

    const response = await fetch(googleScriptUrl, {
      method: "POST",
      body: new URLSearchParams(payload),
    });

    if (!response.ok) {
      throw new Error("Request failed");
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!rsvpForm.name.trim()) {
      setRsvpStatus("error");
      return;
    }

    setRsvpStatus("sending");

    try {
      await submitToGoogleSheet({
        action: "rsvp",
        name: rsvpForm.name.trim(),
        place: rsvpForm.place.trim(),
        attending: rsvpForm.attending,
        guests: rsvpForm.attending === "yes" ? rsvpForm.guests : "0",
        dietaryNotes: "",
      });
      setRsvpStatus("success");
      setRsvpForm({ name: "", place: "", attending: "yes", guests: "1" });
    } catch {
      setRsvpStatus("error");
    }
  };

  const handleWishSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!wishForm.name.trim() || !wishForm.message.trim()) {
      setWishStatus("error");
      return;
    }

    setWishStatus("sending");

    try {
      await submitToGoogleSheet({
        action: "wish",
        name: wishForm.name.trim(),
        message: wishForm.message.trim(),
      });
      setWishStatus("success");
      setWishForm({ name: "", message: "" });
    } catch {
      setWishStatus("error");
    }
  };

  // Hold the page still while the envelope is sealed.
  useEffect(() => {
    document.body.style.overflow = isOpened ? "" : "hidden";
    if (!isOpened) window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpened]);

  const editRsvp = (patch: Partial<typeof rsvpForm>) => {
    setRsvpStatus("idle");
    setRsvpForm((prev) => ({ ...prev, ...patch }));
  };
  const editWish = (patch: Partial<typeof wishForm>) => {
    setWishStatus("idle");
    setWishForm((prev) => ({ ...prev, ...patch }));
  };

  return (
    <main className="relative min-h-[100svh]">
      <GardenAir />

      <AnimatePresence>
        {!isOpened && (
          <EnvelopeOpener
            key="envelope"
            guestName={guestName}
            onUnseal={() => void unlockAudioFromGesture()}
            onOpen={() => setIsOpened(true)}
          />
        )}
      </AnimatePresence>

      {isOpened && (
        <>
          <GardenGate guestName={guestName} />

          {/* Invitation */}
          <section className="relative z-10 overflow-hidden bg-ivory">
            <img src="/garden/filigree.webp" alt="" loading="lazy" className="absolute left-2 top-2 w-[48vw] md:left-4 md:top-4 md:w-72 lg:w-[25rem]" />
            <img src="/garden/filigree.webp" alt="" loading="lazy" className="absolute bottom-2 right-2 w-[48vw] rotate-180 md:bottom-4 md:right-4 md:w-72 lg:w-[25rem]" />

            <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-12 px-6 pb-20 pt-52 md:grid-cols-[1.1fr_1fr] md:pt-72">
              <motion.div {...rise} className="text-center md:text-left">
                <p className="font-display text-2xl text-bronze">Together with their families</p>
                <h2 className="mt-4 font-names text-[clamp(4.6rem,10vw,8.5rem)] leading-[0.95] text-emerald">
                  Anudi <span className="text-[0.7em] text-bronze">&amp;</span>
                  <span className="block md:pl-[0.6em]">Dewmin</span>
                </h2>
                <p className="mx-auto mt-8 max-w-[30ch] font-display text-[1.6rem] leading-snug text-pretty md:mx-0">
                  request the honour of {guestName ? "the presence of" : "your presence at their wedding"}
                  {guestName && (
                    <>
                      <strong className="block py-1 text-[1.25em] font-normal text-emerald">{guestName}</strong>
                      at their wedding
                    </>
                  )}
                </p>
              </motion.div>

              <motion.div {...rise} className="relative mx-auto w-full max-w-[25rem]">
                <img src="/garden/couple.webp" alt="Illustration of Anudi and Dewmin in their wedding attire" loading="lazy" className="w-full drop-shadow-[0_18px_22px_rgba(70,50,25,0.22)]" />
                <Butterfly className="!absolute -left-[4%] top-[4%] w-[27%]" tilt={-20} delay={0.8} />
              </motion.div>
            </div>

            <div className="px-6 pb-[52vw] pt-8 md:pb-56 lg:pb-40">
              <h2 className="text-center font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-tight text-emerald">Wednesday, 15 December 2027</h2>
              <Programme />
            </div>
          </section>

          <Countdown />

          {/* Venue */}
          <section className="relative overflow-hidden bg-ivory px-5 py-24 text-center md:py-32">
            <motion.div {...rise}>
              <p className="font-display text-xl text-bronze">How to find us</p>
              <h2 className="mt-2 font-names text-[clamp(4rem,9vw,7rem)] leading-none text-emerald">The Venue</h2>
              <p className="mt-8 text-xl text-moss">Join us at</p>
              <p className="mt-1 font-display text-[clamp(2rem,4.6vw,3.4rem)] leading-tight text-emerald text-balance">
                Kithul Kanda Mountain Resort
              </p>
              <p className="font-display text-2xl text-bronze">Padukka</p>
            </motion.div>

            <motion.div {...rise} className="venue-map relative mx-auto mt-14 h-[26rem] max-w-4xl md:h-[30rem]">
              <iframe
                title="Map to Kithul Kanda Mountain Resort"
                src="https://maps.google.com/maps?q=Kithul%20Kanda%20Mountain%20Resort,%20Padukka&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="h-full w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <img src="/garden/filigree.webp" alt="" loading="lazy" className="pointer-events-none absolute -bottom-6 -right-3 w-36 rotate-180 md:-bottom-10 md:-right-8 md:w-64" />
              <img src="/garden/filigree.webp" alt="" loading="lazy" className="pointer-events-none absolute -left-3 -top-4 w-36 md:-left-7 md:-top-8 md:w-64" />
            </motion.div>

            <a className="ribbon mt-12" href={mapsUrl} target="_blank" rel="noopener noreferrer">View on map</a>
          </section>

          {/* RSVP */}
          <section className="hedge relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(255,226,160,0.2),transparent_55%),linear-gradient(rgba(3,18,8,0.35),rgba(3,18,8,0.6))]" />
            <div className="relative flex flex-col items-center py-24 md:py-32">
              <motion.div {...rise} viewport={{ once: true, amount: 0.05 }} className="reply shrink-0">
                <div className="reply-card">
                  <Butterfly className="!absolute -right-[3%] -top-[calc(var(--rw)*0.075)] w-[24%]" tilt={18} delay={2} />
                  <h2 className="text-center font-display text-[clamp(1.9rem,4.4vw,2.6rem)] leading-tight text-emerald">Will you join us?</h2>
                  <p className="mt-2 text-center">Kindly respond by December 15, 2027</p>

                  <form className="mt-7 space-y-6" onSubmit={handleRsvpSubmit}>
                    <label className="field">
                      <span>Your name</span>
                      <input type="text" autoComplete="name" required value={rsvpForm.name} onChange={(e) => editRsvp({ name: e.target.value })} />
                    </label>
                    <label className="field">
                      <span>Where are you coming from?</span>
                      <input type="text" autoComplete="address-level2" required value={rsvpForm.place} onChange={(e) => editRsvp({ place: e.target.value })} />
                    </label>

                    <fieldset>
                      <legend className="font-medium text-moss">Will you attend?</legend>
                      {[
                        ["yes", "Delightfully accepts"],
                        ["no", "Regretfully declines"],
                      ].map(([value, label]) => (
                        <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 font-display text-xl">
                          <input
                            type="radio"
                            name="attending"
                            className="peer sr-only"
                            checked={rsvpForm.attending === value}
                            onChange={() => editRsvp({ attending: value })}
                          />
                          <span className="grid size-6 shrink-0 place-items-center rounded-full border border-[#a98546] text-transparent peer-checked:border-emerald peer-checked:bg-emerald peer-checked:text-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gilt">
                            <Check size={15} strokeWidth={3} />
                          </span>
                          {label}
                        </label>
                      ))}
                    </fieldset>

                    {rsvpForm.attending === "yes" && (
                      <label className="field">
                        <span>Number of guests</span>
                        <select value={rsvpForm.guests} onChange={(e) => editRsvp({ guests: e.target.value })}>
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={String(n)}>{n} {n === 1 ? "guest" : "guests"}</option>
                          ))}
                        </select>
                      </label>
                    )}

                    <div className="text-center">
                      <button type="submit" disabled={rsvpStatus === "sending"} className="ribbon w-full">
                        {rsvpStatus === "sending" ? "Sending…" : "Send our reply"}
                      </button>
                      <p role="status" className={`mt-3 min-h-7 font-medium leading-snug ${rsvpStatus === "error" ? "text-[#9b2c1d]" : "text-emerald"}`}>
                        {rsvpStatus === "success" && "Thank you! Your reply has been sent."}
                        {rsvpStatus === "error" && "Your reply was not sent. Please try again."}
                      </p>
                    </div>
                  </form>
                </div>
                <img src="/garden/env-front.webp" alt="" className="reply-front" />
              </motion.div>
            </div>
          </section>

          {/* Wishes */}
          <section className="bg-ivory">
            <motion.div {...rise} className="mx-auto w-full max-w-xl px-6 py-24 text-center md:py-32">
              <h2 className="font-names text-[clamp(4rem,8vw,6.2rem)] leading-none text-emerald">Best wishes</h2>
              <p className="mt-6 text-xl text-pretty">
                Your presence at our wedding is the greatest gift of all. If you wish to honour us with a message, we
                would be delighted to read it.
              </p>
              <form className="mt-9 space-y-7 text-left" onSubmit={handleWishSubmit}>
                <label className="field">
                  <span>From</span>
                  <input type="text" autoComplete="name" required value={wishForm.name} onChange={(e) => editWish({ name: e.target.value })} />
                </label>
                <label className="field">
                  <span>Your message</span>
                  <textarea rows={4} required className="resize-none" value={wishForm.message} onChange={(e) => editWish({ message: e.target.value })} />
                </label>
                <div className="text-center">
                  <button type="submit" disabled={wishStatus === "sending"} className="ribbon">
                    {wishStatus === "sending" ? "Sending…" : "Send wishes"}
                  </button>
                  <p role="status" className={`mt-3 min-h-7 font-medium ${wishStatus === "error" ? "text-[#9b2c1d]" : "text-emerald"}`}>
                    {wishStatus === "success" && "Thank you! Your wishes have been sent."}
                    {wishStatus === "error" && "Your wishes were not sent. Please try again."}
                  </p>
                </div>
              </form>
            </motion.div>
          </section>

          <footer className="hedge relative overflow-hidden text-center text-ivory">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(3,18,8,0.35),rgba(3,18,8,0.8))]" />
            <img src="/garden/swag.webp" alt="" loading="lazy" className="absolute -top-10 left-1/2 w-[max(100%,44rem)] max-w-none -translate-x-1/2 md:-top-24" />
            <div className="relative px-6 pb-28 pt-64 md:pt-[27vw]">
              <div className="relative mx-auto w-36">
                <img src="/garden/monogram.webp" alt="" loading="lazy" className="w-full brightness-150" />
                <span aria-hidden className="absolute inset-0 grid place-items-center font-names text-[2rem] leading-none text-[#e3bd72]">A&amp;D</span>
              </div>
              <Butterfly className="!absolute left-[calc(50%+4.5rem)] top-[calc(100%-31rem)] w-24" tilt={20} delay={1.5} />
              <p className="mt-4 font-display text-xl text-[#e9d3a3]">With heartfelt gratitude</p>
              <p className="mt-3 font-names text-[clamp(3.6rem,9vw,6.5rem)] leading-none">Anudi &amp; Dewmin</p>
              <p className="mt-16 text-base text-ivory/80">© 2027 Anudi &amp; Dewmin</p>
              <a href="https://wa.me/94707819074" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-base text-[#e9d3a3] underline-offset-4 hover:underline">
                Designed by invitemint. Contact us
              </a>
            </div>
          </footer>

          <button
            type="button"
            onClick={() => setIsOpened(false)}
            aria-label="Return to the envelope"
            title="Return to the envelope"
            className="fixed right-4 top-4 z-[90] grid size-12 cursor-pointer place-items-center rounded-full bg-emerald text-[#f3dcaa] shadow-lg ring-1 ring-gilt transition-transform hover:scale-105"
          >
            <Mail size={20} />
          </button>
        </>
      )}

      <audio ref={audioRef} src={backgroundMusic} loop autoPlay preload="auto" playsInline className="sr-only" aria-hidden />

      <button
        type="button"
        onClick={handleSoundToggle}
        aria-pressed={musicAudible}
        aria-label={musicAudible ? "Mute background music" : "Unmute background music"}
        className="fixed bottom-4 left-4 z-[120] grid size-12 cursor-pointer touch-manipulation place-items-center rounded-full bg-emerald text-[#f3dcaa] shadow-lg ring-1 ring-gilt transition-transform hover:scale-105"
      >
        {musicAudible ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>

      <AdminPanel />
    </main>
  );
}
