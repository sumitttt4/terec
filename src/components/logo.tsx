/**
 * Placeholder Terac lockup. Swap the <svg> mark for the official logo from the
 * TERAC BRAND KIT (Figma) — sizing is driven by `className` height.
 */
export function Logo({ className = "h-6", inverted = false }: { className?: string; inverted?: boolean }) {
  const fg = inverted ? "#FFFFFF" : "#111111";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label="Terac">
      <svg viewBox="0 0 24 24" className="h-full w-auto" aria-hidden>
        <rect width="24" height="24" rx="3" fill={inverted ? "#FFFFFF" : "#0A06F7"} />
        <path d="M6 7h12v3h-4.5v8h-3v-8H6z" fill={inverted ? "#0A06F7" : "#FFFFFF"} />
      </svg>
      <span className="text-[1.05em] font-semibold leading-none tracking-[-0.03em]" style={{ color: fg }}>
        Terac
      </span>
    </span>
  );
}
