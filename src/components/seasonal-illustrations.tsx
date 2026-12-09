/** Decorative SVGs inherit the existing palette; no seasonal color overrides. */
export function SantaHat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={`santa-hat new-year-only ${className}`} aria-hidden>
      <path d="M8 34C12 17 19 5 34 6c13 0 19 12 22 19-8-6-13-8-17-5l5 14Z" className="fill-primary" />
      <path d="M13 29C18 16 23 10 31 10" className="fill-none stroke-gold" strokeWidth="1.2" opacity=".5" />
      <rect x="5" y="31" width="43" height="11" rx="5" className="fill-primary-foreground" />
      <circle cx="55" cy="26" r="6" className="fill-primary-foreground" />
    </svg>
  );
}

export function HeaderSanta() {
  return (
    <svg viewBox="0 0 48 72" className="header-santa new-year-only" aria-hidden>
      <path d="M12 22Q14 3 28 7l10 14" className="fill-primary" />
      <circle cx="38" cy="21" r="4" className="fill-primary-foreground" />
      <rect x="11" y="19" width="23" height="6" rx="3" className="fill-primary-foreground" />
      <path d="M14 26h18v13l-9 9-9-9Z" className="fill-primary-foreground" />
      <path d="M17 29h12" className="stroke-gold" strokeWidth="1.5" />
      <path d="M12 41 8 57h30l-5-16-10 7Z" className="fill-primary" />
      <path d="M12 52h22M19 56v11m10-11v11m-12 0h5m5 0h6" className="fill-none stroke-gold" strokeWidth="2" strokeLinecap="round" />
      <rect x="21" y="50" width="5" height="5" rx="1" className="fill-none stroke-gold" />
    </svg>
  );
}

function Reindeer({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="fill-none stroke-gold" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 40c12-11 27-13 43-6l12-21 11-4 10 5-13 8-7 26c-12 7-29 6-41-1L4 55l-14 2M21 48 12 67-5 72m42-22 14 15 19-6m-23-26-8-12-12-2M61 13l-5-10 2-13m-2 13-8-5-3-10m12 9 9-5 1-9m1 18 6-10 10-3m-10 3 1-10" />
      <path d="m48 33 12 8" className="stroke-primary" strokeWidth="4" />
      <circle cx="72" cy="14" r="1" className="fill-gold" stroke="none" />
    </g>
  );
}

export function DeliverySleigh() {
  return (
    <svg viewBox="0 0 590 155" className="delivery-sleigh new-year-only" aria-hidden>
      <g className="fill-none stroke-gold" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 112h107q20 0 29-21M32 120h102q25 0 37-24m-119 8 5 16m60-17 4 17" />
        <path d="M39 102 30 70h94l13-20h19q-2 28-28 52Z" className="fill-primary" />
        <path d="M49 90h70q14 0 21-17" opacity=".8" />
        <path d="M156 60q39 36 99 15m-95-20q37 28 104 9M311 64q24-13 56-17m-54 26q25-17 60-15" opacity=".6" />
        <path d="M8 139q130 6 227-21m-57 22 60-13" opacity=".25" />
      </g>
      <g strokeWidth="1.3" className="stroke-gold">
        <path d="M47 41h40v29H47Z" className="fill-primary" />
        <path d="M45 38h44v9H45Z" className="fill-primary" />
        <path d="M66 38v32m-1-33c-15-2-15-12-7-10 6 1 8 10 8 10 3-10 12-15 14-9 2 6-14 9-14 9" className="fill-none" />
        <path d="M91 51h29v20H91Z" className="fill-primary-foreground" />
        <path d="M105 51v20" className="fill-none" />
      </g>
      <text x="56" y="64" fontSize="14" className="fill-primary-foreground" stroke="none">运</text>
      <Reindeer x={250} y={38} />
      <Reindeer x={387} y={14} />
      <g className="fill-gold" opacity=".7">
        <path d="m502 25 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
        <path d="m208 40 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" />
        <circle cx="539" cy="57" r="1.5" /><circle cx="350" cy="115" r="1" />
      </g>
    </svg>
  );
}

export function SparklingGift() {
  return (
    <span className="sparkling-gift new-year-only" tabIndex={0} role="img" aria-label="Новогодний подарок" title="Новогодний подарок">
      <svg viewBox="0 0 80 80" aria-hidden>
        <g className="gift-box stroke-gold" strokeWidth="1.4" strokeLinejoin="round">
          <rect x="23" y="38" width="34" height="27" rx="2" className="fill-primary" />
          <path d="M20 32h40v9H20Z" className="fill-primary" />
          <path d="M40 32v33m0-33c-17 0-17-15-8-12 5 2 8 12 8 12 2-11 13-16 15-9 2 7-15 9-15 9" className="fill-none" />
        </g>
        <g className="gift-sparks fill-gold">
          <path className="gift-spark spark-one" d="m19 24 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
          <path className="gift-spark spark-two" d="m60 14 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
          <path className="gift-spark spark-three" d="m42 5 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" />
          <circle className="gift-spark spark-four" cx="66" cy="44" r="1.5" />
        </g>
      </svg>
    </span>
  );
}

export function WinterFooter() {
  return (
    <footer className="winter-footer new-year-only" aria-label="Новогодние украшения">
      <svg viewBox="0 0 240 95" aria-hidden className="mx-auto h-24 w-60 fill-none stroke-gold" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m49 19-15 22h9L28 61h16v15h10V61h16L55 41h9Zm-19 61h37m-18-64v-5m-3 2h6" />
        <path d="m184 31-12 17h7l-12 16h13v12h8V64h13l-12-16h7Zm-18 49h36" />
        <circle cx="117" cy="37" r="12" /><circle cx="117" cy="65" r="18" />
        <path d="M103 25h28m-23 0V13h18v12m-26 36-12-8m46 8 14-11m-51 0h29m-4-1 8 12M77 83h87" />
        <path d="m117 36 8 3-8 2" className="stroke-primary" />
        <path d="M104 49h23m-3 0 7 11" className="stroke-primary" strokeWidth="3" />
        <g className="fill-gold" stroke="none"><circle cx="113" cy="33" r="1" /><circle cx="121" cy="33" r="1" /><circle cx="117" cy="61" r="1.2" /><circle cx="117" cy="68" r="1.2" /></g>
      </svg>
    </footer>
  );
}