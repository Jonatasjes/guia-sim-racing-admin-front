/** Desenho de dois cartões ligados, para os estados vazios do teste de compatibilidade. */
export function CompareIllustration() {
  return (
    <svg aria-hidden viewBox="0 0 140 90" fill="none" className="mx-auto h-[82px] w-[125px] text-muted" strokeWidth={1.2}>
      <rect x="13" y="16" width="45" height="53" rx="6" fill="var(--sub)" stroke="currentColor" />
      <rect x="82" y="16" width="45" height="53" rx="6" fill="var(--sub)" stroke="currentColor" />
      <path d="M22 29h26m-26 8h19m50-8h28m-28 8h20M58 43h24" stroke="currentColor" strokeDasharray="3 3" />
      <circle cx="70" cy="43" r="9" fill="var(--surface)" stroke="currentColor" />
      <path d="m66 43 3 3 5-6" stroke="currentColor" />
    </svg>
  );
}
