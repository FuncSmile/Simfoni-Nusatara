import type { ModelArchetype } from '../../types/schema';

interface ProvinceIllustrationProps {
  modelType: ModelArchetype;
  accentColor: string;
  roofColor: string;
  className?: string;
}

/**
 * Handcrafted SVG paper-craft illustrations for all 12 architectural archetypes.
 * Used by Mode Ringan 2.5D, ObserveGame Lite fallback, and Compare3D Lite mode.
 */
export function ProvinceIllustration({
  modelType,
  accentColor,
  roofColor,
  className = 'h-64 w-full',
}: ProvinceIllustrationProps) {
  return (
    <svg viewBox="0 0 360 280" className={className} role="img" aria-label={`Ilustrasi ${modelType}`}>
      {/* Warm circular cream stage */}
      <ellipse cx="180" cy="242" rx="135" ry="20" fill="#4A3525" fillOpacity="0.16" />
      <ellipse cx="180" cy="236" rx="128" ry="18" fill="#EAE0CE" stroke="#4A3525" strokeWidth="2.5" />

      {modelType === 'rumah-gadang' && (
        <g>
          {[100, 145, 215, 260].map((x) => (
            <rect key={x} x={x - 5} y="180" width="10" height="54" fill="#4A3525" />
          ))}
          <rect x="86" y="128" width="188" height="56" rx="4" fill="#F2E4CE" stroke="#4A3525" strokeWidth="2.5" />
          <rect x="166" y="148" width="28" height="36" fill={accentColor} stroke="#4A3525" strokeWidth="2" />
          {/* Curved multi-spire gonjong roof */}
          <path
            d="M58,132 Q105,82 88,36 Q135,96 155,48 Q180,98 205,48 Q225,96 272,36 Q255,82 302,132 Z"
            fill={roofColor}
            stroke="#4A3525"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="164" y="184" width="32" height="50" fill="#6E4C34" stroke="#4A3525" strokeWidth="2" />
        </g>
      )}

      {modelType === 'rumah-joglo' && (
        <g>
          <rect x="75" y="212" width="210" height="22" rx="3" fill="#D8CDBB" stroke="#4A3525" strokeWidth="2.5" />
          {[95, 148, 212, 265].map((x) => (
            <rect key={x} x={x - 5} y="138" width="10" height="74" fill="#4A3525" />
          ))}
          <rect x="115" y="145" width="130" height="67" fill="#EAE0CE" stroke="#4A3525" strokeWidth="2" />
          <polygon points="58,142 302,142 252,102 108,102" fill={roofColor} stroke="#4A3525" strokeWidth="3" />
          <polygon points="108,102 252,102 180,38" fill={roofColor} stroke="#4A3525" strokeWidth="3" />
          <circle cx="180" cy="36" r="6" fill={accentColor} stroke="#4A3525" strokeWidth="2" />
        </g>
      )}

      {modelType === 'gapura-bali' && (
        <g>
          <rect x="70" y="212" width="220" height="22" rx="4" fill="#C8B9A6" stroke="#4A3525" strokeWidth="2.5" />
          {/* Left & Right Candi Bentar */}
          {[112, 248].map((cx) => (
            <g key={cx}>
              <rect x={cx - 24} y="122" width="48" height="90" fill="#C86446" stroke="#4A3525" strokeWidth="2.5" />
              <rect x={cx - 18} y="88" width="36" height="34" fill="#B5553A" stroke="#4A3525" strokeWidth="2.5" />
              <polygon points={`${cx - 14},88 ${cx + 14},88 ${cx},58`} fill={accentColor} stroke="#4A3525" strokeWidth="2.5" />
            </g>
          ))}
          {/* Background Bale */}
          <polygon points="145,148 215,148 180,115" fill="#4A3525" />
        </g>
      )}

      {modelType === 'rumah-tongkonan' && (
        <g>
          {[118, 180, 242].map((x) => (
            <rect key={x} x={x - 5} y="172" width="10" height="62" fill="#4A3525" />
          ))}
          <rect x="175" y="102" width="10" height="132" fill="#4A3525" />
          <rect x="108" y="122" width="144" height="52" fill={accentColor} stroke="#4A3525" strokeWidth="2.5" />
          {/* Curved boat roof */}
          <path
            d="M52,72 Q180,132 308,72 L276,130 L84,130 Z"
            fill={roofColor}
            stroke="#4A3525"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M168,142 Q180,152 192,142" fill="none" stroke="#F6EFE2" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {modelType === 'rumah-honai' && (
        <g>
          <rect x="115" y="148" width="130" height="84" rx="6" fill="#6E4C34" stroke="#4A3525" strokeWidth="2.5" />
          <rect x="164" y="182" width="32" height="50" rx="14" fill="#3A281C" />
          <path
            d="M90,154 Q90,52 180,52 Q270,52 270,154 Z"
            fill={roofColor}
            stroke="#4A3525"
            strokeWidth="3"
          />
          <polygon points="172,54 188,54 180,32" fill={accentColor} stroke="#4A3525" strokeWidth="2" />
        </g>
      )}

      {modelType === 'rumah-betang' && (
        <g>
          {[78, 128, 180, 232, 282].map((x) => (
            <rect key={x} x={x - 4} y="180" width="8" height="54" fill="#4A3525" />
          ))}
          <rect x="64" y="128" width="232" height="54" fill="#7A563C" stroke="#4A3525" strokeWidth="2.5" />
          <polygon points="50,128 310,128 286,74 74,74" fill={roofColor} stroke="#4A3525" strokeWidth="3" />
          <rect x="166" y="182" width="28" height="52" fill="#4A3525" />
        </g>
      )}

      {(modelType === 'rumah-baileo' ||
        modelType === 'rumah-limas' ||
        modelType === 'rumah-bolon' ||
        modelType === 'rumah-kebaya' ||
        modelType === 'rumah-mbaru-niang' ||
        modelType === 'rumah-aceh') && (
        <g>
          {[98, 150, 210, 262].map((x) => (
            <rect key={x} x={x - 5} y="176" width="10" height="58" fill="#4A3525" />
          ))}
          <rect x="88" y="128" width="184" height="50" rx="4" fill="#EAE0CE" stroke="#4A3525" strokeWidth="2.5" />
          <rect x="110" y="142" width="140" height="14" fill={accentColor} fillOpacity="0.85" />
          {modelType === 'rumah-mbaru-niang' ? (
            <polygon points="88,136 272,136 180,28" fill={roofColor} stroke="#4A3525" strokeWidth="3" />
          ) : (
            <polygon points="68,132 292,132 248,68 112,68" fill={roofColor} stroke="#4A3525" strokeWidth="3" />
          )}
          <circle cx="180" cy="68" r="8" fill={accentColor} stroke="#4A3525" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
