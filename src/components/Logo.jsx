export default function Logo({ compact = false }) {
  return (
    <span className="logo" aria-hidden="true">
      <svg className="logo__bars" viewBox="0 0 28 24" width="28" height="24" focusable="false">
        <rect x="1" y="14" width="5" height="9" fill="#4169E1" stroke="#171717" strokeWidth="1.6" />
        <rect x="8" y="8" width="5" height="15" fill="#FFD83D" stroke="#171717" strokeWidth="1.6" />
        <rect x="15" y="11" width="5" height="12" fill="#50BF72" stroke="#171717" strokeWidth="1.6" />
        <rect x="22" y="1" width="5" height="22" fill="#FF6B5B" stroke="#171717" strokeWidth="1.6" />
      </svg>
      <span className="logo__word">USOOP</span>
      {!compact && <span className="logo__sub">/ JOURNEY</span>}
    </span>
  );
}
