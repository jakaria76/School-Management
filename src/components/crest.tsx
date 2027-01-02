/** The institution's own logo, or a crest in its colours. */
export function Crest({ className = "", crescent = false, logo }: { className?: string; crescent?: boolean; logo?: string }) {
  if (logo) return <img src={logo} alt="" className={`rounded-md bg-white object-contain ${className}`} />;
  return (
    <svg viewBox="0 0 48 54" className={className} aria-hidden="true">
      <path d="M3 4h42v26c0 11-9 18-21 23C12 48 3 41 3 30Z" fill="var(--brand)" stroke="var(--accent)" strokeWidth="3" />
      <path d="M24 21c-4-3-8-4-13-4v15c5 0 9 1 13 4 4-3 8-4 13-4V17c-5 0-9 1-13 4Z" fill="white" />
      <path d="M24 21v15" stroke="var(--brand)" strokeWidth="2" />
      {crescent ? <path d="M26.5 7a5 5 0 1 0 0 9 6 6 0 0 1 0-9Z" fill="var(--accent)" /> : <circle cx="24" cy="11.5" r="3" fill="var(--accent)" />}
    </svg>
  );
}
