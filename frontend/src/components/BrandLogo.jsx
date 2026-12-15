function BrandLogo({ size = 38, showTagline = false }) {
  return (
    <div className="tt-brand">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="tt-brand-mark"
      >
        <defs>
          <linearGradient id="teamTaskBrandGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#teamTaskBrandGrad)" />
        <rect x="16" y="18" width="18" height="4.5" rx="2.25" fill="#FFFFFF" fillOpacity="0.92" />
        <rect x="16" y="28.5" width="12" height="4.5" rx="2.25" fill="#FFFFFF" fillOpacity="0.72" />
        <path
          d="M20 43.5L26.5 49.5L47 26.5"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="tt-brand-text">
        <span className="tt-brand-name">TeamTask</span>
        {showTagline && (
          <span className="tt-brand-tagline">Smart Task Management</span>
        )}
      </div>
    </div>
  );
}

export default BrandLogo;
