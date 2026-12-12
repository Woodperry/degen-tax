export default function Squiggle({ children, tone = 'green' }: { children: React.ReactNode; tone?: 'green' | 'red' }) {
  return (
    <span className={`squiggle ${tone === 'red' ? 'red' : ''}`}>
      {children}
      <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
        <path d="M4 13 C 60 4, 110 18, 160 10 S 250 6, 296 11" />
      </svg>
    </span>
  );
}
