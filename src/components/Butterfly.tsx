/** Real wing-beat: two hinged wings around a still body. Size it with a width class. */
export default function Butterfly({ className = "", tilt = 0, delay = 0 }: { className?: string; tilt?: number; delay?: number }) {
  const beat = { animationDelay: `${-delay}s` };
  return (
    <span aria-hidden className={`butterfly ${className}`} style={{ rotate: `${tilt}deg` }}>
      <img src="/garden/butterfly-wing.webp" alt="" className="wing wing-l" style={beat} />
      <img src="/garden/butterfly-wing.webp" alt="" className="wing wing-r" style={beat} />
      <img src="/garden/butterfly-body.webp" alt="" className="butterfly-body" />
    </span>
  );
}
