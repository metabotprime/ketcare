// The original Ketcare pulse mark and two-tone wordmark.
export function Logo() {
  return (
    <span className="brand" aria-label="Ketcare">
      <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" fill="none">
        <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2.1" />
        <path d="M5 20h8l3-8 4 16 4-14 3 6h8" stroke="var(--violet)" strokeWidth="2.6"
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>Ket<span className="brandAccent">care</span></span>
    </span>
  );
}
