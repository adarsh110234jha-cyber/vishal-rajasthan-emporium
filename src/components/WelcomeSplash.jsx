import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SESSION_KEY = 'vre_welcome_intro_seen_v1';

// Faint golden Rajasthani corner mandala pattern (pure 2D flat vector line art)
const CornerMandala = ({ cx, cy, className = '' }) => {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerPetals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <g transform={`translate(${cx}, ${cy})`} opacity="0.28">
      <g className={className}>
        <circle r="190" fill="none" stroke="#C59B43" strokeWidth="1.2" strokeDasharray="6 6" />
        <circle r="160" fill="none" stroke="#C59B43" strokeWidth="1.4" />
        <circle r="118" fill="none" stroke="#C59B43" strokeWidth="1.2" />
        <circle r="68" fill="none" stroke="#C59B43" strokeWidth="1.1" />
        <circle r="24" fill="none" stroke="#C59B43" strokeWidth="1.3" />
        {petals.map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path
              d="M0,-118 Q18,-142 0,-160 Q-18,-142 0,-118 Z"
              fill="none"
              stroke="#C59B43"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="-174" r="3" fill="#C59B43" />
            <path
              d="M0,-68 Q12,-92 0,-112 Q-12,-92 0,-68 Z"
              fill="#C59B43"
              fillOpacity="0.14"
              stroke="#C59B43"
              strokeWidth="1"
            />
          </g>
        ))}
        {innerPetals.map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path
              d="M0,-24 Q10,-46 0,-64 Q-10,-46 0,-24 Z"
              fill="none"
              stroke="#C59B43"
              strokeWidth="1.1"
            />
          </g>
        ))}
      </g>
    </g>
  );
};

// Delicate golden 4-point sparkle star (outer <g> positions, inner <g> animates)
const Sparkle = ({ x, y, scale = 1, delay = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <g className="welcome-sparkle" style={{ animationDelay: `${delay}s` }}>
      <path
        d="M0,-15 Q2.2,-2.2 15,0 Q2.2,2.2 0,15 Q-2.2,2.2 -15,0 Q-2.2,-2.2 0,-15 Z"
        fill="#D9AC46"
      />
      <circle r="2.2" fill="#FFF3C8" />
    </g>
  </g>
);

// Gently floating orange marigold petal (outer <g> positions, inner <g> drifts)
const MarigoldPetal = ({ x, y, rot = 0, scale = 1, color = '#EA761C', delay = 0 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <g className="welcome-petal" style={{ animationDelay: `${delay}s` }}>
      <g transform={`rotate(${rot}) scale(${scale})`}>
        <path
          d="M0,-16 C12,-14 14,4 0,18 C-14,4 -12,-14 0,-16 Z"
          fill={color}
          stroke="#B84B10"
          strokeWidth="0.9"
          opacity="0.92"
        />
        <path d="M0,-11 Q2,2 0,14" fill="none" stroke="#FFD27D" strokeWidth="1.1" opacity="0.75" />
      </g>
    </g>
  </g>
);

export const WelcomeSplash = () => {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(() => {
    try {
      const forceIntro = new URLSearchParams(window.location.search).get('intro') === '1';
      const isAdminRoute = window.location.hash.startsWith('#/admin');
      if (isAdminRoute && !forceIntro) return false;
      if (forceIntro) return true;
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [fadingOut, setFadingOut] = useState(false);

  const dismiss = () => {
    if (fadingOut) return;
    setFadingOut(true);
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setTimeout(() => setVisible(false), 620);
  };

  // Hide scrollbar cleanly on both html & body while welcome splash plays
  useEffect(() => {
    if (!visible) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [visible]);

  useEffect(() => {
    if (pathname.startsWith('/admin') && visible) {
      dismiss();
      return;
    }
    if (!visible) return;
    // Complete 6-second sequence, then smoothly fade out to reveal storefront
    const timer = setTimeout(dismiss, 6000);
    return () => clearTimeout(timer);
  }, [visible, pathname]);

  if (!visible) return null;

  return (
    <div
      className={`welcome-splash-overlay ${fadingOut ? 'is-fading' : ''}`}
      role="dialog"
      aria-label="Welcome to Vishal Rajasthan Emporium"
    >
      {/* Four independent corner mandalas anchored to viewport corners on ALL screen ratios */}
      {[
        { cls: 'welcome-corner-tl', spin: 'welcome-mandala-slow' },
        { cls: 'welcome-corner-tr', spin: 'welcome-mandala-slow-rev' },
        { cls: 'welcome-corner-bl', spin: 'welcome-mandala-slow-rev' },
        { cls: 'welcome-corner-br', spin: 'welcome-mandala-slow' },
      ].map(({ cls, spin }) => (
        <svg
          key={cls}
          className={`welcome-corner-mandala ${cls}`}
          viewBox="-205 -205 410 410"
          aria-hidden="true"
        >
          <CornerMandala cx="0" cy="0" className={spin} />
        </svg>
      ))}

      <div className="welcome-frame-border" aria-hidden="true" />

      <div className="welcome-stage">
        <svg
          viewBox="0 0 1280 720"
          className="welcome-svg"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="2D illustrated Rajasthani Namaste hands joining, revealing नमस्ते then WELCOME"
        >
          <defs>
            {/* Golden serif & calligraphy sheen */}
            <linearGradient id="wreGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9A6B21" />
              <stop offset="42%" stopColor="#DFBA5F" />
              <stop offset="72%" stopColor="#B88732" />
              <stop offset="100%" stopColor="#E7C875" />
            </linearGradient>

            {/* Metallic gold kada gradient */}
            <linearGradient id="wreKadaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F0D484" />
              <stop offset="50%" stopColor="#C89639" />
              <stop offset="100%" stopColor="#8E631B" />
            </linearGradient>

            {/* Center sacred warmth behind joined palms */}
            <radialGradient id="wreCenterGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F2CE74" stopOpacity="0.52" />
              <stop offset="55%" stopColor="#E5B95B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#E5B95B" stopOpacity="0" />
            </radialGradient>

            {/* Maroon embroidered sleeve gradient */}
            <linearGradient id="wreMaroonSleeve" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6D202C" />
              <stop offset="55%" stopColor="#531B24" />
              <stop offset="100%" stopColor="#3B1017" />
            </linearGradient>

            {/* Cream kurta sleeve gradient */}
            <linearGradient id="wreCreamSleeve" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FCF7EE" />
              <stop offset="65%" stopColor="#EFE4D2" />
              <stop offset="100%" stopColor="#DFCEB3" />
            </linearGradient>
          </defs>

          {/* Center Golden Glow (blooms at 2s when palms join) */}
          <circle cx="640" cy="300" r="220" fill="url(#wreCenterGlow)" className="welcome-center-glow" />

          {/* Delicate Golden Sparkles & Floating Orange Marigold Petals (Seconds 2–6) */}
          <g aria-hidden="true">
            <Sparkle x="462" y="192" scale={0.95} delay={2.05} />
            <Sparkle x="818" y="198" scale={1.08} delay={2.18} />
            <Sparkle x="546" y="128" scale={0.72} delay={2.3} />
            <Sparkle x="742" y="132" scale={0.82} delay={2.4} />
            <Sparkle x="424" y="346" scale={0.65} delay={2.55} />
            <Sparkle x="858" y="340" scale={0.75} delay={2.7} />
            <Sparkle x="640" y="96" scale={0.9} delay={2.25} />
            <Sparkle x="498" y="516" scale={0.62} delay={2.85} />
            <Sparkle x="782" y="512" scale={0.68} delay={3.05} />

            <MarigoldPetal x="360" y="156" rot={-22} scale={1.12} color="#EA761C" delay={2.05} />
            <MarigoldPetal x="910" y="148" rot={28} scale={1.05} color="#F59B23" delay={2.18} />
            <MarigoldPetal x="496" y="92" rot={15} scale={0.9} color="#DF5F1A" delay={2.32} />
            <MarigoldPetal x="788" y="102" rot={-32} scale={0.95} color="#F28A20" delay={2.42} />
            <MarigoldPetal x="305" y="495" rot={40} scale={1.0} color="#F59B23" delay={2.58} />
            <MarigoldPetal x="975" y="488" rot={-18} scale={1.08} color="#EA761C" delay={2.72} />
            <MarigoldPetal x="415" y="458" rot={-45} scale={0.78} color="#E66919" delay={2.86} />
            <MarigoldPetal x="865" y="462" rot={36} scale={0.82} color="#F6A229" delay={2.98} />
          </g>

          {/* LEFT: Rajasthani Woman's Forearm & Hand (Mehndi + Red/White Chooda + Maroon Embroidered Sleeve) */}
          <g className="welcome-hand-left">
            {/* Maroon Embroidered Sleeve */}
            <path
              d="M-320,318 C-140,316 95,314 272,308 L296,438 C115,442 -135,446 -320,444 Z"
              fill="url(#wreMaroonSleeve)"
              stroke="#2D0C12"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Gold zari diamond motifs on maroon sleeve */}
            {[40, 108, 176, 234].map((x) => (
              <g key={x} transform={`translate(${x}, 376)`} opacity="0.82">
                <path d="M0,-14 L12,0 L0,14 L-12,0 Z" fill="none" stroke="#DFBA5F" strokeWidth="1.6" />
                <circle r="3" fill="#DFBA5F" />
              </g>
            ))}
            {[74, 142, 206].map((x) => (
              <circle key={x} cx={x} cy="338" r="2.6" fill="#E6C674" opacity="0.85" />
            ))}
            {[74, 142, 206].map((x) => (
              <circle key={x} cx={x} cy="412" r="2.6" fill="#E6C674" opacity="0.85" />
            ))}
            {/* Ornate Double Golden Cuff Border */}
            <path d="M262,308 L282,307 L306,438 L286,439 Z" fill="url(#wreKadaGrad)" stroke="#2D0C12" strokeWidth="2.2" />
            <path d="M250,309 L258,309 L282,439 L274,439 Z" fill="#DFBA5F" stroke="#2D0C12" strokeWidth="1.4" />
            {/* Tiny golden beaded fringe neatly along the slanted cuff edge */}
            {[0, 1, 2, 3, 4].map((idx) => {
              const t = (idx + 0.5) / 5;
              const bx = 282 + t * 24;
              const by = 310 + t * 124;
              return (
                <circle key={idx} cx={bx} cy={by} r="2.5" fill="#F2D483" stroke="#7A5216" strokeWidth="0.9" />
              );
            })}

            {/* Feminine Forearm Skin */}
            <path
              d="M286,324 C362,320 434,316 498,302 C518,298 532,292 544,284 L568,392 C522,402 436,416 306,422 Z"
              fill="#E2AE84"
              stroke="#3C1E14"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M310,336 C380,332 438,326 488,314"
              fill="none"
              stroke="#F3CFAF"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.48"
            />

            {/* Red & White Stacked Chooda Bangles */}
            {[
              { x: 320, fill: '#B92424' },
              { x: 331, fill: '#FAF4EA' },
              { x: 342, fill: '#DFBA5F', w: 5 },
              { x: 351, fill: '#C82828' },
              { x: 363, fill: '#C82828' },
              { x: 375, fill: '#FAF4EA' },
              { x: 387, fill: '#FAF4EA' },
              { x: 399, fill: '#DFBA5F', w: 5 },
              { x: 408, fill: '#B92424' },
              { x: 420, fill: '#FAF4EA' },
              { x: 432, fill: '#C82828' },
              { x: 444, fill: '#DFBA5F', w: 4 },
            ].map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={308 - i * 0.6}
                width={b.w || 9.5}
                height={108 - i * 0.8}
                rx="5"
                transform={`rotate(-7 ${b.x} 360)`}
                fill={b.fill}
                stroke="#3C1E14"
                strokeWidth="1.5"
              />
            ))}

            {/* Intricate Dark Mehndi (Henna) on Wrist & Back of Hand */}
            <g fill="none" stroke="#4D2212" strokeWidth="1.5" strokeLinecap="round" opacity="0.88">
              <path d="M454,322 Q466,332 458,346 Q468,358 462,374 Q470,388 464,400" />
              <circle cx="476" cy="360" r="14" strokeWidth="1.4" />
              <circle cx="476" cy="360" r="6" fill="#4D2212" fillOpacity="0.65" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse key={deg} cx="476" cy="340" rx="3.2" ry="5.5" transform={`rotate(${deg} 476 360)`} fill="#4D2212" fillOpacity="0.55" stroke="none" />
              ))}
              <path d="M492,350 C512,338 524,332 544,316" />
              <path d="M494,368 C514,368 532,360 554,344" />
              <circle cx="516" cy="342" r="2" fill="#4D2212" />
              <circle cx="528" cy="358" r="2" fill="#4D2212" />
            </g>

            {/* Graceful Feminine Hand Raised Into Namaste Mudra */}
            <path
              d="M532,294
                 C548,266 574,228 606,184
                 C618,166 631,158 637,164
                 L639,388
                 C614,394 584,396 558,392
                 C542,376 528,334 532,294 Z"
              fill="#E2AE84"
              stroke="#3C1E14"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M604,186 C616,168 630,160 636,166 L637,204 C624,200 612,194 604,186 Z" fill="#A82D24" opacity="0.65" />
            <path d="M582,256 C598,236 616,216 634,200" fill="none" stroke="#3C1E14" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M578,300 C596,284 614,264 636,240" fill="none" stroke="#3C1E14" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
            <path d="M556,318 C578,292 600,262 618,224" fill="none" stroke="#4D2212" strokeWidth="1.6" strokeLinecap="round" opacity="0.82" />
            <circle cx="578" cy="306" r="4" fill="#4D2212" opacity="0.75" />
            <circle cx="596" cy="276" r="3.2" fill="#4D2212" opacity="0.75" />
            <circle cx="612" cy="242" r="2.6" fill="#4D2212" opacity="0.75" />
            <path
              d="M558,342 C572,314 584,284 590,266 C594,256 604,260 604,272 L600,342"
              fill="#DFAA80"
              stroke="#3C1E14"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          {/* RIGHT: Rajasthani Man's Forearm & Hand (Cream Kurta Sleeve + Gold Kada Bracelet) */}
          <g className="welcome-hand-right">
            <path
              d="M1600,316 C1420,314 1185,310 1004,304 L980,442 C1162,446 1412,450 1600,448 Z"
              fill="url(#wreCreamSleeve)"
              stroke="#3C1E14"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {[1042, 1112, 1182, 1252].map((x) => (
              <g key={x} transform={`translate(${x}, 372)`} opacity="0.72">
                <path d="M0,-10 L8,0 L0,10 L-8,0 Z" fill="#C99A3B" fillOpacity="0.25" stroke="#B88732" strokeWidth="1.4" />
                <circle r="2" fill="#B88732" />
              </g>
            ))}
            {[1078, 1148, 1218].map((x) => (
              <circle key={x} cx={x} cy="336" r="2.2" fill="#C99A3B" opacity="0.7" />
            ))}
            {[1078, 1148, 1218].map((x) => (
              <circle key={x} cx={x} cy="414" r="2.2" fill="#C99A3B" opacity="0.7" />
            ))}
            <path d="M992,304 L1014,304 L990,442 L968,442 Z" fill="url(#wreKadaGrad)" stroke="#3C1E14" strokeWidth="2.2" />
            <path d="M1022,305 L1029,305 L1005,442 L998,442 Z" fill="#DFBA5F" stroke="#3C1E14" strokeWidth="1.2" opacity="0.85" />

            <path
              d="M984,322 C906,318 836,314 776,300 C756,295 742,290 732,284 L710,396 C758,406 842,422 970,428 Z"
              fill="#D49B72"
              stroke="#3C1E14"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M960,336 C892,332 832,326 782,314"
              fill="none"
              stroke="#EAB892"
              strokeWidth="5.5"
              strokeLinecap="round"
              opacity="0.45"
            />

            {/* Traditional Solid Gold Kada Bracelet */}
            <g transform="rotate(6 882 364)">
              <rect
                x="864"
                y="302"
                width="28"
                height="122"
                rx="11"
                fill="url(#wreKadaGrad)"
                stroke="#3C1E14"
                strokeWidth="2.2"
              />
              <line x1="872" y1="308" x2="872" y2="418" stroke="#F8E2A0" strokeWidth="1.6" opacity="0.7" />
              <line x1="884" y1="308" x2="884" y2="418" stroke="#7A5216" strokeWidth="1.2" opacity="0.65" />
              {[326, 352, 378, 402].map((y) => (
                <path key={y} d={`M878,${y - 6} L884,${y} L878,${y + 6} L872,${y} Z`} fill="#FAF0CD" stroke="#7A5216" strokeWidth="0.9" opacity="0.85" />
              ))}
            </g>

            {/* Masculine Hand Raised Into Namaste Mudra */}
            <path
              d="M748,292
                 C732,262 706,222 672,178
                 C660,162 648,156 643,164
                 L641,388
                 C666,396 696,398 722,394
                 C738,378 752,332 748,292 Z"
              fill="#D49B72"
              stroke="#3C1E14"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M698,256 C682,236 664,214 646,198" fill="none" stroke="#3C1E14" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M704,300 C686,284 668,264 646,240" fill="none" stroke="#3C1E14" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <path
              d="M722,340 C708,312 696,282 690,264 C686,254 676,258 676,270 L680,340"
              fill="#CD9369"
              stroke="#3C1E14"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          {/* Subtle center vertical line where palms meet cleanly */}
          <line
            x1="640"
            y1="162"
            x2="640"
            y2="390"
            stroke="#3C1E14"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="welcome-center-seam"
          />

          {/* Decorative Golden Ornament Line Under Joined Hands (solid color so SVG horizontal lines never vanish!) */}
          <g transform="translate(640, 444)">
            <g className="welcome-ornament-line">
              <line x1="-156" y1="0" x2="-18" y2="0" stroke="#C59B43" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="18" y1="0" x2="156" y2="0" stroke="#C59B43" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M0,-8 L8,0 L0,8 L-8,0 Z" fill="#C59B43" />
              <circle cx="-164" cy="0" r="3" fill="#C59B43" />
              <circle cx="164" cy="0" r="3" fill="#C59B43" />
            </g>
          </g>

          {/* TEXT SEQUENCE: Seconds 2–4 "नमस्ते" → Seconds 4–6 "WELCOME" */}
          <g textAnchor="middle">
            <text x="640" y="564" fill="url(#wreGoldGrad)" className="welcome-text-hindi">
              नमस्ते
            </text>

            <text x="640" y="556" fill="url(#wreGoldGrad)" className="welcome-text-english">
              WELCOME
            </text>
          </g>

          <text x="640" y="624" textAnchor="middle" fill="#7C5E37" className="welcome-brand-sub">
            VISHAL RAJASTHAN EMPORIUM
          </text>
        </svg>
      </div>

      <button type="button" className="welcome-skip-btn" onClick={dismiss} aria-label="Skip welcome animation">
        Skip Intro →
      </button>
    </div>
  );
};

export default WelcomeSplash;
