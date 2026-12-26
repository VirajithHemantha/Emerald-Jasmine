import { useEffect, useRef } from "react";

/** Jasmine petals and fireflies drifting over the page, on one canvas. */
export default function GardenAir() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const petal = new Image();
    petal.src = "/garden/petal.webp";
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    let w = 0, h = 0, frame = 0, last = 0, tick = 0, target = 1, air = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const small = w < 768;
    const petals = Array.from({ length: small ? 7 : 13 }, () => ({
      x: rnd(0, 1), y: rnd(-1, 1), s: rnd(11, 24), v: rnd(22, 44), a: rnd(0, 6), spin: rnd(-0.5, 0.5), p: rnd(0, 6),
    }));
    const flies = Array.from({ length: small ? 10 : 20 }, () => ({
      x: rnd(0, 1), y: rnd(0.1, 1), p: rnd(0, 6), q: rnd(0.25, 0.6), r: rnd(5, 11),
    }));

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      const t = now / 1000;
      last = now;
      ctx.clearRect(0, 0, w, h);

      // Petals belong to the dark garden scenes; they clear away wherever guests are reading.
      if (tick++ % 12 === 0) {
        const el = document.elementFromPoint(w / 2, h / 2);
        target = el?.closest(".hedge, .bg-hedge") && !el.closest(".reply-card") ? 1 : 0;
      }
      air += (target - air) * Math.min(1, dt * 3);
      canvas.style.opacity = air.toFixed(2);
      if (air < 0.01) {
        frame = requestAnimationFrame(draw);
        return;
      }

      for (const f of flies) {
        const glow = Math.max(0, Math.sin(t * f.q * 2 + f.p));
        if (glow < 0.02) continue;
        const x = f.x * w + Math.sin(t * f.q + f.p) * 40;
        const y = f.y * h + Math.cos(t * f.q * 0.8 + f.p) * 30;
        const g = ctx.createRadialGradient(x, y, 0, x, y, f.r);
        g.addColorStop(0, `rgba(255,240,180,${0.9 * glow})`);
        g.addColorStop(0.25, `rgba(246,206,110,${0.45 * glow})`);
        g.addColorStop(1, "rgba(246,206,110,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - f.r, y - f.r, f.r * 2, f.r * 2);
      }

      if (petal.complete && petal.naturalWidth) {
        const ratio = petal.naturalHeight / petal.naturalWidth;
        for (const p of petals) {
          p.y += (p.v * dt) / h;
          p.a += p.spin * dt;
          if (p.y > 1.05) { p.y = -0.08; p.x = rnd(0, 1); }
          ctx.save();
          ctx.translate(p.x * w + Math.sin(t * 0.5 + p.p) * 46, p.y * h);
          ctx.rotate(p.a);
          ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 0.9 + p.p)); // tumbling
          ctx.globalAlpha = 0.9;
          ctx.drawImage(petal, -p.s / 2, (-p.s * ratio) / 2, p.s, p.s * ratio);
          ctx.restore();
        }
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[110] h-full w-full" />;
}
