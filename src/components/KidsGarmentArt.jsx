import React from 'react';

// Luxury boutique flat-lay garment silhouettes for Kids (Boys & Girls)
// Uses real macro fabric tint + crisp heritage embroidery details
export const KidsGarmentArt = ({ art, title = 'Kids Garment', isHover = false }) => {
  const { silhouette = 'boy-kurta-vest', primary = '#531B24', secondary = '#E7D8C3', accent = '#B88E4A' } = art || {};
  const bg = isHover ? '#E7D8C3' : '#F0E8DC';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `radial-gradient(circle at 50% 30%, #FAF6F0 0%, ${bg} 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
        position: 'relative',
        overflow: 'hidden',
      }}
      aria-label={title}
    >
      {/* Subtle Jaipur arch watermark behind flat-lay */}
      <svg
        viewBox="0 0 260 320"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: isHover ? 0.16 : 0.1,
          pointerEvents: 'none',
        }}
      >
        <path
          d="M36,300 L36,130 Q36,42 130,30 Q224,42 224,130 L224,300"
          fill="none"
          stroke={primary}
          strokeWidth="2"
          strokeDasharray="6 6"
        />
      </svg>

      {/* Main Garment Silhouette (zero-cost shadow instead of heavy SVG filter) */}
      <svg viewBox="0 0 220 260" style={{ width: '82%', height: 'auto', position: 'relative', zIndex: 1 }}>
        {silhouette === 'boy-kurta-vest' && (
          <g>
            {/* Inner Cream Kurta */}
            <path d="M62,48 L92,38 Q110,48 128,38 L158,48 L184,96 L160,108 L148,84 L148,228 L72,228 L72,84 L60,108 L36,96 Z" fill={secondary} stroke="rgba(42,18,22,0.15)" strokeWidth="1.5" />
            {/* Side vents */}
            <line x1="72" y1="190" x2="72" y2="228" stroke={primary} strokeWidth="1.5" opacity="0.5" />
            <line x1="148" y1="190" x2="148" y2="228" stroke={primary} strokeWidth="1.5" opacity="0.5" />
            {/* Deep Bordeaux Nehru Vest */}
            <path d="M74,44 L94,38 Q110,48 126,38 L146,44 L152,162 Q110,174 68,162 Z" fill={primary} />
            {/* Gold collar trim & buttons */}
            <path d="M94,38 Q110,49 126,38" fill="none" stroke={accent} strokeWidth="2.5" />
            <line x1="110" y1="48" x2="110" y2="168" stroke={accent} strokeWidth="1" opacity="0.4" />
            {[68, 92, 116, 140].map((cy) => (
              <circle key={cy} cx="110" cy={cy} r="3.4" fill={accent} />
            ))}
            {/* Pocket square */}
            <path d="M124,78 L138,78 L136,68 L130,72 L126,69 Z" fill="#F3ECE2" />
            <rect x="122" y="78" width="18" height="3" rx="1" fill={accent} />
          </g>
        )}

        {silhouette === 'girl-lehenga' && (
          <g>
            {/* Choli Blouse */}
            <path d="M74,40 L100,36 Q110,50 120,36 L146,40 L164,74 L142,84 L138,68 L138,94 L82,94 L82,68 L78,84 L56,74 Z" fill={primary} />
            <path d="M84,92 L136,92" stroke={accent} strokeWidth="3.5" strokeDasharray="3 2" />
            <path d="M98,38 Q110,52 122,38" fill="none" stroke={accent} strokeWidth="2" />
            {/* Twirl Flared Lehenga Skirt */}
            <path d="M80,104 L140,104 L186,232 Q110,248 34,232 Z" fill={secondary} stroke="rgba(42,18,22,0.12)" strokeWidth="1.5" />
            {/* Pleat folds */}
            {[64, 86, 110, 134, 156].map((bx, i) => (
              <line key={bx} x1={90 + i * 10} y1="106" x2={bx} y2="232" stroke="rgba(83,27,36,0.14)" strokeWidth="1.2" />
            ))}
            {/* Heritage Bordeaux & Zari Hem Border */}
            <path d="M40,212 Q110,226 180,212 L186,232 Q110,248 34,232 Z" fill={primary} />
            <path d="M42,208 Q110,222 178,208" fill="none" stroke={accent} strokeWidth="3" />
            {/* Block-print motifs along skirt */}
            {[66, 94, 126, 154].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="186" r="4" fill={primary} opacity="0.7" />
                <circle cx={cx} cy="186" r="1.5" fill={accent} />
              </g>
            ))}
            {/* Waistband & cute tassels */}
            <rect x="78" y="101" width="64" height="8" rx="4" fill={primary} />
            <path d="M110,109 Q124,122 128,142" fill="none" stroke={accent} strokeWidth="1.5" />
            <circle cx="128" cy="144" r="3.5" fill={primary} />
            <circle cx="123" cy="138" r="3" fill={accent} />
          </g>
        )}

        {silhouette === 'boy-coord' && (
          <g>
            {/* Camp Collar Shirt */}
            <path d="M62,38 L92,32 L110,50 L128,32 L158,38 L180,76 L154,90 L146,72 L146,136 L74,136 L74,72 L66,90 L40,76 Z" fill={primary} />
            <path d="M92,32 L110,50 L128,32" fill="none" stroke={secondary} strokeWidth="2.5" />
            {[68, 88, 108, 126].map((cy) => (
              <circle key={cy} cx="110" cy={cy} r="2.6" fill={secondary} />
            ))}
            {/* Mini geometric block motifs */}
            {[86, 134].map((cx) =>
              [66, 98, 120].map((cy) => (
                <path key={`${cx}-${cy}`} d={`M${cx},${cy - 4} L${cx + 4},${cy} L${cx},${cy + 4} L${cx - 4},${cy} Z`} fill={secondary} opacity="0.45" />
              ))
            )}
            {/* Elastic Shorts */}
            <path d="M74,150 L146,150 L158,224 L118,224 L110,186 L102,224 L62,224 Z" fill={secondary} stroke="rgba(42,18,22,0.12)" strokeWidth="1.5" />
            <rect x="74" y="150" width="72" height="10" rx="4" fill={primary} opacity="0.85" />
            <path d="M104,156 Q110,174 116,156" fill="none" stroke={accent} strokeWidth="1.8" />
          </g>
        )}

        {silhouette === 'girl-coord' && (
          <g>
            {/* Tiered Kurta */}
            <path d="M70,38 L95,32 Q110,46 125,32 L150,38 L170,74 L148,84 L142,66 L156,144 Q110,154 64,144 L78,66 L72,84 L50,74 Z" fill={primary} />
            <path d="M68,120 Q110,130 152,120" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="4 3" />
            <path d="M96,34 Q110,48 124,34" fill="none" stroke={accent} strokeWidth="2.5" />
            {/* Wide Sharara Pants */}
            <path d="M78,158 L142,158 L168,236 L116,236 L110,192 L104,236 L52,236 Z" fill={secondary} />
            <path d="M56,222 Q82,228 104,222" fill="none" stroke={primary} strokeWidth="3" />
            <path d="M116,222 Q138,228 164,222" fill="none" stroke={primary} strokeWidth="3" />
          </g>
        )}

        {silhouette === 'kid-tee' && (
          <g>
            <path d="M62,56 L92,46 Q110,60 128,46 L158,56 L186,98 L158,114 L146,88 L146,216 L74,216 L74,88 L62,114 L34,98 Z" fill={primary} stroke="rgba(42,18,22,0.12)" strokeWidth="1.5" />
            <path d="M92,46 Q110,64 128,46" fill="none" stroke={secondary} strokeWidth="3.5" />
            {/* Subtle embroidered camel crest */}
            <circle cx="128" cy="108" r="11" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="2 2" />
            <circle cx="128" cy="108" r="4.5" fill={accent} />
            {/* Hem double stitch */}
            <line x1="76" y1="206" x2="144" y2="206" stroke={secondary} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
          </g>
        )}

        {silhouette === 'kid-jacket' && (
          <g>
            <path d="M64,46 L94,38 Q110,48 126,38 L156,46 L184,122 L158,132 L144,86 L146,214 L74,214 L76,86 L62,132 L36,122 Z" fill={primary} />
            {/* Reversible sand lining peek */}
            <path d="M96,40 L110,68 L124,40" fill={secondary} />
            {/* Kantha diamond quilt lines */}
            {[-40, -10, 20, 50, 80, 110].map((d) => (
              <line key={d} x1="74" y1={100 + d} x2="146" y2={140 + d} stroke={accent} strokeWidth="0.9" opacity="0.32" />
            ))}
            {[86, 118, 150, 182].map((cy) => (
              <circle key={cy} cx="110" cy={cy} r="3.2" fill={secondary} />
            ))}
            <rect x="82" y="158" width="20" height="24" rx="4" fill={secondary} opacity="0.24" stroke={accent} strokeWidth="1" />
            <rect x="118" y="158" width="20" height="24" rx="4" fill={secondary} opacity="0.24" stroke={accent} strokeWidth="1" />
          </g>
        )}

        {silhouette === 'kid-bottoms' && (
          <g>
            <path d="M64,54 L156,54 L172,224 L118,224 L110,126 L102,224 L48,224 Z" fill={primary} />
            <rect x="64" y="48" width="92" height="16" rx="8" fill={secondary} />
            <path d="M104,56 Q110,78 116,56" fill="none" stroke={primary} strokeWidth="2" />
            <path d="M70,104 L88,104 L84,126 L68,126" fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.6" />
            <path d="M150,104 L132,104 L136,126 L152,126" fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.6" />
          </g>
        )}
      </svg>

      {/* Bottom boutique fabric swatch strip */}
      <div
        aria-hidden="true"
        style={{
          width: '62%',
          height: 14,
          marginTop: -10,
          marginBottom: 4,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(83,27,36,0.16) 0%, rgba(83,27,36,0) 72%)',
        }}
      />
      <div
        style={{
          marginTop: 6,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 12px',
          borderRadius: 999,
          background: 'rgba(255,253,249,0.85)',
          fontSize: '0.68rem',
          fontWeight: 600,
          color: primary,
          border: '1px solid rgba(83,27,36,0.1)',
        }}
      >
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: primary }} />
        {isHover ? 'Hand-Finished Reverse View' : 'Atelier Flat-Lay • Pure Cotton'}
      </div>
    </div>
  );
};

export default KidsGarmentArt;
