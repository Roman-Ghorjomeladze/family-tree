interface LogoIconProps {
  size?: number;
  className?: string;
}

export function LogoIcon({ size, className }: LogoIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      fill="none"
      {...(size ? { width: size, height: size } : {})}
      className={className}
      style={!size ? { width: '100%', height: 'auto' } : undefined}
    >
      {/* Trunk */}
      <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" fill="none">
        <line x1="88" y1="170" x2="88" y2="145" />
        <line x1="112" y1="170" x2="112" y2="145" />
        <line x1="78" y1="178" x2="88" y2="170" />
        <line x1="122" y1="178" x2="112" y2="170" />
        <line x1="88" y1="158" x2="112" y2="158" />
      </g>

      {/* Branches */}
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" opacity={0.7}>
        <line x1="100" y1="142" x2="100" y2="130" />
        <line x1="100" y1="130" x2="68" y2="108" />
        <line x1="100" y1="130" x2="136" y2="105" />
        <line x1="68" y1="108" x2="45" y2="82" />
        <line x1="68" y1="108" x2="78" y2="78" />
        <line x1="45" y1="82" x2="32" y2="60" />
        <line x1="45" y1="82" x2="55" y2="55" />
        <line x1="78" y1="78" x2="68" y2="50" />
        <line x1="78" y1="78" x2="92" y2="58" />
        <line x1="136" y1="105" x2="120" y2="75" />
        <line x1="136" y1="105" x2="155" y2="78" />
        <line x1="155" y1="78" x2="145" y2="48" />
        <line x1="155" y1="78" x2="170" y2="55" />
        <line x1="120" y1="75" x2="108" y2="45" />
        <line x1="120" y1="75" x2="132" y2="48" />
        <line x1="55" y1="55" x2="68" y2="50" />
        <line x1="108" y1="45" x2="132" y2="48" />
      </g>

      {/* Nodes */}
      <g fill="currentColor">
        <circle cx="100" cy="142" r="4" />
        <circle cx="100" cy="130" r="3.5" />
        <circle cx="68" cy="108" r="5" />
        <circle cx="136" cy="105" r="5.5" />
        <circle cx="45" cy="82" r="4.5" />
        <circle cx="78" cy="78" r="4" />
        <circle cx="120" cy="75" r="5" />
        <circle cx="155" cy="78" r="4.5" />
        <circle cx="32" cy="60" r="5.5" />
        <circle cx="55" cy="55" r="6.5" />
        <circle cx="68" cy="50" r="5" />
        <circle cx="92" cy="58" r="4" />
        <circle cx="108" cy="45" r="7" />
        <circle cx="132" cy="48" r="6" />
        <circle cx="145" cy="48" r="5.5" />
        <circle cx="170" cy="55" r="5" />
      </g>
    </svg>
  );
}
