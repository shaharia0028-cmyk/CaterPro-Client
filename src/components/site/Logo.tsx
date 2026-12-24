/** CaterPro mark: a serving cloche. Uses the current text colour. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-serif text-2xl font-semibold">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 10V8M10.5 8h3M4 20h16" />
      </svg>
      CaterPro
    </span>
  );
}
