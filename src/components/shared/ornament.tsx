export function CopticOrnament({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 24"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="0" y1="12" x2="130" y2="12" stroke="url(#g1)" strokeWidth="1" />
      <line x1="190" y1="12" x2="320" y2="12" stroke="url(#g2)" strokeWidth="1" />
      <g transform="translate(160,12)">
        <path d="M0 -9 V9 M-9 0 H9" stroke="#C9A227" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="0" cy="0" r="3.2" fill="none" stroke="#C9A227" strokeWidth="1.2" />
        <path d="M-5.5 -5.5 L5.5 5.5 M5.5 -5.5 L-5.5 5.5" stroke="#79D6D8" strokeWidth="0.8" opacity="0.6" />
      </g>
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0" stopColor="#C9A227" stopOpacity="0" />
          <stop offset="1" stopColor="#C9A227" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="g2" x1="0" x2="1">
          <stop offset="0" stopColor="#C9A227" stopOpacity="0.7" />
          <stop offset="1" stopColor="#C9A227" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BrandTitle({ size = "lg" }: { size?: "lg" | "md" }) {
  const isLg = size === "lg";
  return (
    <div className="text-center select-none">
      <h1
        className={`font-display font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-gold-200 via-gold-300 to-gold-500 ${
          isLg ? "text-4xl sm:text-5xl" : "text-2xl"
        }`}
      >
        فصل البابا شنودة
      </h1>
      <p className={`mt-2 text-cyan-200/80 font-body ${isLg ? "text-base sm:text-lg" : "text-sm"}`}>
        خدمة خامسة وسادسة ابتدائي بنين
      </p>
      <CopticOrnament className={`mx-auto mt-4 ${isLg ? "w-64" : "w-40"}`} />
    </div>
  );
}
