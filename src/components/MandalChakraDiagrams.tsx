import React, { useState } from 'react';
import {
  GRIHAVASTU_GRID_CELLS,
  GRIHAVASTU_OUTER_DEITIES,
  GrihavastuCellData,
  KUNDA_HASTADI_TABLE,
  NAVAGRAHA_ANKA_YANTRAS,
  NAVAGRAHA_CHAKRA_CELLS,
  SHODASHAMATRIKA_CELLS,
} from '../data/mandalChakraData';

const TONE_CLASSES: Record<'red' | 'yellow' | 'white' | 'black', string> = {
  red: 'bg-[#b91c1c] text-white border-stone-900',
  yellow: 'bg-[#facc15] text-[#111111] border-stone-900',
  white: 'bg-white text-[#111111] border-stone-900',
  black: 'bg-[#18181b] text-white border-stone-700',
};

/* 1. पञ्चवर्ण भद्र मण्डल SVG (सर्वतोभद्र / लिङ्गतोभद्र / हरिहर / गौरीतिलक) */
const BhadraMandalViewer: React.FC = () => {
  type BhadraId = 'sarvatobhadra' | 'ekalinga' | 'chaturlinga' | 'ashtalinga' | 'dwadashalinga' | 'gauritilaka';
  const [selected, setSelected] = useState<BhadraId>('sarvatobhadra');

  const specs: Record<
    BhadraId,
    { title: string; gridInfo: string; usage: string; cells: number }
  > = {
    sarvatobhadra: {
      title: 'सर्वतोभद्रचक्रम्',
      gridInfo: '१९ × १९ कोठा · मध्य पीत पीठमा रक्त अष्टदल कमल',
      usage: 'महायज्ञ, देवप्रतिष्ठा र सप्ताहमण्डपको मुख्य प्रधानवेदी',
      cells: 19,
    },
    ekalinga: {
      title: 'एकलिङ्गतोभद्रचक्रम्',
      gridInfo: '१३ × १३ कोठा · मध्य ऊर्ध्वमुख कृष्ण शिवलिङ्ग एवं पीत–रक्त पीठ',
      usage: 'लघुरुद्र एवं एकल शिवलिङ्ग प्रतिष्ठामा प्रयोग',
      cells: 13,
    },
    chaturlinga: {
      title: 'चतुर्लिङ्गतोभद्रचक्रम्',
      gridInfo: '१७ × १७ कोठा · चार दिशामा ४ कृष्ण लिङ्ग र मध्य अष्टदल कमल',
      usage: 'पञ्चायन एवं चातुर्मास्य शिवपूजनमा प्रयोग',
      cells: 17,
    },
    ashtalinga: {
      title: 'अष्टलिङ्गतोभद्रचक्रम्',
      gridInfo: '१९ × १९ कोठा · आठ दिशा र कुनामा ८ भद्र–लिङ्ग विन्यास',
      usage: 'महारुद्र एवं अष्टभैरव–शिव आराधनामा प्रयोग',
      cells: 19,
    },
    dwadashalinga: {
      title: 'द्वादशलिङ्गतोभद्रं हरिहरमण्डलम्',
      gridInfo: '२५ × २५ कोठा · पूर्व–पश्चिम ४–४ र उत्तर–दक्षिण २–२ गरी १२ ज्योतिर्लिङ्ग भद्र',
      usage: 'अतिरुद्र एवं हरिहर महोत्सवमा प्रयोग',
      cells: 25,
    },
    gauritilaka: {
      title: 'गौरीतिलक मण्डलम्',
      gridInfo: '४ सममित तिलक पङ्खुडी (रक्त–पीत–श्वेत–नील–कृष्ण) एवं मध्य तिलक',
      usage: 'गौरी–पार्वती व्रत, विवाह एवं देवी उद्यापनमा प्रयोग',
      cells: 16,
    },
  };

  const cur = specs[selected];

  // Authentic 19x19 Sarvatobhadra color pattern helper
  const getSarvatoCellColor = (r: number, c: number): string => {
    const dr = Math.abs(r - 9);
    const dc = Math.abs(c - 9);
    if (dr <= 2 && dc <= 2) {
      if (dr <= 1 && dc <= 1) return '#ffffff'; // center lotus zone
      return '#facc15'; // yellow peetha ring
    }
    // 4 cardinal shweta bhadras
    if ((dr === 0 || dr === 1 || dr === 2) && dc >= 4) {
      if (dc === 9 && dr >= 2) return '#b91c1c';
      if (dc === 8 && dr >= 2) return '#b91c1c';
      return '#ffffff';
    }
    if ((dc === 0 || dc === 1 || dc === 2) && dr >= 4) {
      if (dr === 9 && dc >= 2) return '#b91c1c';
      if (dr === 8 && dc >= 2) return '#b91c1c';
      return '#ffffff';
    }
    if ((dr === 3 && dc >= 5 && dc <= 7) || (dc === 3 && dr >= 5 && dr <= 7)) {
      return '#ffffff';
    }
    // Diagonals (harita & krishna karnikar)
    if (Math.abs(dr - dc) <= 1 && dr >= 3) {
      if (dr === dc && (dr === 4 || dr === 6 || dr === 8)) return '#18181b';
      if (dr === 9 && dc === 9) return '#ffffff';
      return '#15803d';
    }
    if (dr === 9 && dc === 9) return '#ffffff';
    return '#b91c1c';
  };

  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
        <div>
          <h4 className="font-bold text-sm sm:text-base text-[#8b1d1d]">
            चित्र–दर्शक: पञ्चवर्ण भद्र मण्डल विन्यास (पृष्ठ ५–१०)
          </h4>
          <p className="text-xs text-stone-600">{cur.gridInfo}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'sarvatobhadra', label: 'सर्वतोभद्र' },
              { id: 'ekalinga', label: 'एकलिङ्ग' },
              { id: 'chaturlinga', label: 'चतुर्लिङ्ग' },
              { id: 'ashtalinga', label: 'अष्टलिङ्ग' },
              { id: 'dwadashalinga', label: 'द्वादशलिङ्ग' },
              { id: 'gauritilaka', label: 'गौरीतिलक' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelected(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border whitespace-nowrap shrink-0 ${
                selected === tab.id
                  ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                  : 'bg-white text-stone-800 border-stone-300 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 items-center">
        <div className="flex justify-center">
          <svg
            viewBox="0 0 230 230"
            className="w-56 h-56 sm:w-64 sm:h-64 border-2 border-stone-900 bg-white shadow-xs"
            role="img"
            aria-label={cur.title}
          >
            {/* Outer red & white vithi */}
            <rect x="0" y="0" width="230" height="230" fill="#b91c1c" />
            <rect x="10" y="10" width="210" height="210" fill="#ffffff" stroke="#111111" strokeWidth="1" />

            {selected === 'sarvatobhadra' && (
              <g transform="translate(18, 18)">
                {Array.from({ length: 19 }).map((_, r) =>
                  Array.from({ length: 19 }).map((__, c) => (
                    <rect
                      key={`${r}-${c}`}
                      x={c * 10.2}
                      y={r * 10.2}
                      width={10.2}
                      height={10.2}
                      fill={getSarvatoCellColor(r, c)}
                      stroke="#111111"
                      strokeWidth="0.45"
                    />
                  ))
                )}
                {/* Central 8-petal lotus */}
                <circle cx="96.9" cy="96.9" r="13" fill="#fff7ed" stroke="#8b1d1d" strokeWidth="1.2" />
                {Array.from({ length: 8 }).map((_, i) => {
                  const angle = (i * 45 * Math.PI) / 180;
                  const px = 96.9 + Math.cos(angle) * 8.2;
                  const py = 96.9 + Math.sin(angle) * 8.2;
                  return (
                    <circle
                      key={i}
                      cx={px}
                      cy={py}
                      r="3.2"
                      fill="#b91c1c"
                      opacity="0.85"
                    />
                  );
                })}
                <circle cx="96.9" cy="96.9" r="3.6" fill="#facc15" stroke="#8b1d1d" strokeWidth="0.8" />
              </g>
            )}

            {selected === 'ekalinga' && (
              <g transform="translate(18, 18)">
                <rect x="0" y="0" width="194" height="194" fill="#b91c1c" stroke="#111" strokeWidth="1" />
                {/* 4 corner green rosettes */}
                {[
                  [32, 32],
                  [162, 32],
                  [32, 162],
                  [162, 162],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <circle cx={cx} cy={cy} r="24" fill="#15803d" stroke="#111" strokeWidth="1" />
                    <circle cx={cx} cy={cy} r="8" fill="#18181b" />
                  </g>
                ))}
                {/* Yellow base & upward Linga */}
                <rect x="52" y="78" width="90" height="24" fill="#facc15" stroke="#111" strokeWidth="1" />
                <path
                  d="M72,194 L72,108 Q72,72 97,72 Q122,72 122,108 L122,194 Z"
                  fill="#18181b"
                  stroke="#facc15"
                  strokeWidth="1.2"
                />
                <rect x="56" y="102" width="82" height="14" rx="4" fill="#18181b" stroke="#ffffff" strokeWidth="0.8" />
              </g>
            )}

            {selected === 'chaturlinga' && (
              <g transform="translate(18, 18)">
                <rect x="0" y="0" width="194" height="194" fill="#15803d" stroke="#111" strokeWidth="1" />
                {/* 4 Black cardinal linga zones */}
                <rect x="74" y="8" width="46" height="44" fill="#18181b" stroke="#ffffff" strokeWidth="1" />
                <rect x="74" y="142" width="46" height="44" fill="#18181b" stroke="#ffffff" strokeWidth="1" />
                <rect x="8" y="74" width="44" height="46" fill="#18181b" stroke="#ffffff" strokeWidth="1" />
                <rect x="142" y="74" width="44" height="46" fill="#18181b" stroke="#ffffff" strokeWidth="1" />
                {/* 4 white swastika crosses */}
                {[
                  [56, 30],
                  [138, 30],
                  [30, 56],
                  [164, 56],
                  [30, 138],
                  [164, 138],
                  [56, 164],
                  [138, 164],
                ].map(([cx, cy], i) => (
                  <rect key={i} x={cx - 9} y={cy - 9} width="18" height="18" fill="#ffffff" stroke="#111" strokeWidth="0.8" />
                ))}
                <rect x="56" y="56" width="82" height="82" fill="#b91c1c" stroke="#111" strokeWidth="1" />
                <rect x="68" y="68" width="58" height="58" fill="#facc15" stroke="#111" strokeWidth="1" />
                <rect x="80" y="80" width="34" height="34" fill="#ffffff" stroke="#111" strokeWidth="1" />
                <circle cx="97" cy="97" r="11" fill="#b91c1c" />
              </g>
            )}

            {selected === 'ashtalinga' && (
              <g transform="translate(18, 18)">
                <rect x="0" y="0" width="194" height="194" fill="#18181b" stroke="#111" strokeWidth="1" />
                {/* 4 Green diagonal corners + 4 white cardinal crosses */}
                {[
                  [24, 24],
                  [170, 24],
                  [24, 170],
                  [170, 170],
                ].map(([cx, cy], i) => (
                  <polygon
                    key={i}
                    points={`${cx},${cy - 20} ${cx + 20},${cy} ${cx},${cy + 20} ${cx - 20},${cy}`}
                    fill="#15803d"
                    stroke="#facc15"
                    strokeWidth="1.2"
                  />
                ))}
                {[
                  [97, 22],
                  [97, 172],
                  [22, 97],
                  [172, 97],
                ].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="14" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.2" />
                ))}
                <rect x="50" y="50" width="94" height="94" fill="#ffffff" stroke="#111" strokeWidth="1" />
                <rect x="62" y="62" width="70" height="70" fill="#facc15" stroke="#111" strokeWidth="1" />
                <rect x="74" y="74" width="46" height="46" fill="#15803d" stroke="#b91c1c" strokeWidth="1.5" />
                <circle cx="97" cy="97" r="9" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.5" />
              </g>
            )}

            {selected === 'dwadashalinga' && (
              <g transform="translate(18, 18)">
                <rect x="0" y="0" width="194" height="194" fill="#18181b" stroke="#111" strokeWidth="1" />
                {/* 12 White Bhadras around outer black band */}
                {[36, 76, 118, 158].map((pos, i) => (
                  <React.Fragment key={i}>
                    <rect x={pos - 10} y="8" width="20" height="16" fill="#ffffff" stroke="#b91c1c" strokeWidth="1" />
                    <rect x={pos - 10} y="170" width="20" height="16" fill="#ffffff" stroke="#b91c1c" strokeWidth="1" />
                  </React.Fragment>
                ))}
                {[68, 126].map((pos, i) => (
                  <React.Fragment key={i}>
                    <rect x="8" y={pos - 10} width="16" height="20" fill="#ffffff" stroke="#b91c1c" strokeWidth="1" />
                    <rect x="170" y={pos - 10} width="16" height="20" fill="#ffffff" stroke="#b91c1c" strokeWidth="1" />
                  </React.Fragment>
                ))}
                <rect x="34" y="34" width="126" height="126" fill="#facc15" stroke="#111" strokeWidth="1" />
                <rect x="44" y="44" width="106" height="106" fill="#18181b" stroke="#ffffff" strokeWidth="1" />
                <rect x="58" y="58" width="78" height="78" fill="#ffffff" stroke="#111" strokeWidth="1" />
                <rect x="70" y="70" width="54" height="54" fill="#b91c1c" stroke="#111" strokeWidth="1" />
                <circle cx="97" cy="97" r="13" fill="#facc15" stroke="#ffffff" strokeWidth="1.2" />
              </g>
            )}

            {selected === 'gauritilaka' && (
              <g transform="translate(18, 18)">
                <rect x="0" y="0" width="194" height="194" fill="#0284c7" stroke="#111" strokeWidth="1" />
                {[
                  [50, 50],
                  [144, 50],
                  [50, 144],
                  [144, 144],
                ].map(([cx, cy], i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r="36" fill="#b91c1c" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx={cx} cy={cy} r="25" fill="#facc15" stroke="#111" strokeWidth="1" />
                    <circle cx={cx} cy={cy} r="14" fill="#ffffff" stroke="#111" strokeWidth="1" />
                    <circle cx={cx} cy={cy} r="5.5" fill="#18181b" />
                  </g>
                ))}
                <circle cx="97" cy="97" r="22" fill="#facc15" stroke="#18181b" strokeWidth="1.5" />
                <circle cx="97" cy="97" r="8" fill="#b91c1c" />
              </g>
            )}
          </svg>
        </div>

        <div className="space-y-2.5 text-sm">
          <div className="font-bold text-[#8b1d1d] text-base">{cur.title}</div>
          <p className="text-stone-800">
            <span className="font-bold text-[#1558c0]">परिमाण र संरचना:</span> {cur.gridInfo}
          </p>
          <p className="text-stone-800">
            <span className="font-bold text-[#1558c0]">शास्त्रीय प्रयोग:</span> {cur.usage}
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold text-stone-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-white border border-stone-700 inline-block" /> श्वेत (भद्र)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#facc15] border border-stone-700 inline-block" /> पीत (पीठ)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#b91c1c] border border-stone-700 inline-block" /> रक्त (परिधि)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#15803d] border border-stone-700 inline-block" /> हरित (कर्ण)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#18181b] border border-stone-700 inline-block" /> कृष्ण (बिन्दु)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. नवग्रहचक्रम् (३×३ आकृति सहित) एवं वारुणमण्डलम् */
const NavagrahaVarunaViewer: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('ng-surya');
  const active = NAVAGRAHA_CHAKRA_CELLS.find((c) => c.id === activeId) ?? NAVAGRAHA_CHAKRA_CELLS[4];

  const renderPlanetShape = (id: string) => {
    switch (id) {
      case 'ng-surya':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <circle cx="30" cy="30" r="14" fill="#fca5a5" stroke="#991b1b" strokeWidth="2" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              return (
                <line
                  key={i}
                  x1={30 + Math.cos(a) * 15}
                  y1={30 + Math.sin(a) * 15}
                  x2={30 + Math.cos(a) * 24}
                  y2={30 + Math.sin(a) * 24}
                  stroke="#991b1b"
                  strokeWidth="2"
                />
              );
            })}
          </svg>
        );
      case 'ng-chandra':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <rect x="14" y="14" width="32" height="32" fill="#ffffff" stroke="#111111" strokeWidth="2.5" />
          </svg>
        );
      case 'ng-bhauma':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <polygon points="10,14 50,14 30,48" fill="#dc2626" stroke="#111111" strokeWidth="2" />
          </svg>
        );
      case 'ng-budha':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <line x1="30" y1="48" x2="30" y2="14" stroke="#15803d" strokeWidth="4" />
            <polygon points="30,6 20,20 40,20" fill="#15803d" />
            <polyline points="22,42 30,50 38,42" fill="none" stroke="#15803d" strokeWidth="3" />
          </svg>
        );
      case 'ng-guru':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <rect x="12" y="16" width="36" height="28" fill="#fef08a" stroke="#854d0e" strokeWidth="2" />
          </svg>
        );
      case 'ng-shukra':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <polygon points="30,8 50,24 42,48 18,48 10,24" fill="#ffffff" stroke="#111111" strokeWidth="2" />
          </svg>
        );
      case 'ng-shani':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <path d="M14,14 Q36,30 14,46" fill="none" stroke="#111111" strokeWidth="3.5" />
            <line x1="14" y1="14" x2="14" y2="46" stroke="#111111" strokeWidth="1.5" />
          </svg>
        );
      case 'ng-rahu':
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <polygon points="18,14 42,14 48,46 12,46" fill="#18181b" stroke="#111111" strokeWidth="2" />
          </svg>
        );
      case 'ng-ketu':
      default:
        return (
          <svg viewBox="0 0 60 60" className="w-11 h-11">
            <line x1="16" y1="10" x2="16" y2="50" stroke="#111111" strokeWidth="2.5" />
            <polygon points="16,12 48,22 16,32" fill="#18181b" />
          </svg>
        );
    }
  };

  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 space-y-4">
      <div className="border-b border-stone-200 pb-2">
        <h4 className="font-bold text-sm sm:text-base text-[#8b1d1d]">
          चित्र–दर्शक: नवग्रहचक्रम् (३ × ३ दिशा–आकृति–वर्ण विन्यास, पृष्ठ ११)
        </h4>
        <p className="text-xs text-stone-600">
          कुनै पनि ग्रह कोठामा क्लिक गरी दिशा, आकृति, रङ्ग र पूजन मन्त्र हेर्नुहोस्।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-4 items-center">
        {/* 3x3 Navagraha Chart with North Top, East Right */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-bold text-[#8b1d1d]">उत्तर (उ०)</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-[#8b1d1d] [writing-mode:vertical-rl]">पश्चिम (प०)</span>
            <div className="grid grid-cols-3 border-2 border-[#1558c0] bg-white">
              {NAVAGRAHA_CHAKRA_CELLS.map((cell) => {
                const isSel = cell.id === activeId;
                return (
                  <button
                    key={cell.id}
                    type="button"
                    onClick={() => setActiveId(cell.id)}
                    className={`w-22 h-22 sm:w-26 sm:h-24 border border-[#1558c0] p-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                      isSel ? 'bg-[#fef3c7]' : 'bg-white hover:bg-stone-50'
                    }`}
                  >
                    {renderPlanetShape(cell.id)}
                    <span className="text-xs font-bold text-[#111111] truncate max-w-full">
                      {cell.planetNe.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#8b1d1d] [writing-mode:vertical-rl]">पूर्व (पू०)</span>
          </div>
          <span className="text-xs font-bold text-[#8b1d1d]">दक्षिण (द०)</span>
        </div>

        {/* Details panel + Varuna mandala summary */}
        <div className="space-y-3">
          <div className="bg-white border border-stone-300 rounded-xl p-3.5 space-y-1.5 text-sm">
            <div className="font-bold text-[#8b1d1d] text-base">
              {active.planetNe} ({active.directionNe})
            </div>
            <p className="text-stone-800">
              <span className="font-bold text-[#1558c0]">आकृति:</span> {active.shapeNe}
            </p>
            <p className="text-stone-800">
              <span className="font-bold text-[#1558c0]">शास्त्रीय वर्ण:</span> {active.colorNe}
            </p>
            <p className="font-bold text-[#111111] pt-1">{active.mantra}</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-3 text-xs space-y-1 text-stone-700">
            <div className="font-bold text-[#8b1d1d]">वारुणमण्डल अष्टायुध क्रम (पृष्ठ १२):</div>
            <div>पूर्व: वज्र · आग्नेय: शक्ति · दक्षिण: दण्ड · नैऋत्य: खड्ग</div>
            <div>पश्चिम: पाश–चक्र · वायव्य: ध्वजा · उत्तर: गदा · ईशान: त्रिशूल–पद्म</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. ब्रह्माशिला र स्वर्णकूर्म (पृष्ठ १३) */
const BrahmashilaViewer: React.FC = () => {
  const sectors = [
    { num: '१', title: 'रथ–शीश–मनःशिला–हिंगुल' },
    { num: '२', title: 'व्रीहि–चाँदी–हरताल–रक्तचन्दन' },
    { num: '३', title: 'मटर–वैदूर्य–ताम्र–गुग्गुल' },
    { num: '४', title: 'कङ्कणी–शङ्ख–अर्जुन' },
    { num: '५', title: 'तिल–कासीस–मधु–यव' },
    { num: '६', title: 'उर्द–सौराष्ट्री–सीसा' },
    { num: '७', title: 'तिसी–गोरोचन–कांस्य' },
    { num: '८', title: 'शाली–नीलम–पित्तल' },
  ];
  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 items-center">
      <div className="flex justify-center">
        <svg viewBox="0 0 220 220" className="w-52 h-52">
          <circle cx="110" cy="110" r="100" fill="#ffffff" stroke="#7f1d1d" strokeWidth="4" />
          <circle cx="110" cy="110" r="93" fill="none" stroke="#7f1d1d" strokeWidth="1.5" />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = ((i * 45 - 22.5) * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={110 + Math.cos(a) * 30}
                y1={110 + Math.sin(a) * 30}
                x2={110 + Math.cos(a) * 93}
                y2={110 + Math.sin(a) * 93}
                stroke="#7f1d1d"
                strokeWidth="1.2"
              />
            );
          })}
          {sectors.map((s, i) => {
            const a = ((i * 45 - 90) * Math.PI) / 180;
            const x = 110 + Math.cos(a) * 65;
            const y = 110 + Math.sin(a) * 65;
            return (
              <text
                key={s.num}
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize="14"
                fontWeight="bold"
                fill="#111111"
              >
                {s.num}
              </text>
            );
          })}
          <circle cx="110" cy="110" r="30" fill="#fef3c7" stroke="#7f1d1d" strokeWidth="2.5" />
          <text x="110" y="115" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#8b1d1d">
            सुवर्ण
          </text>
        </svg>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {sectors.map((s) => (
          <div key={s.num} className="bg-white border border-stone-200 rounded-lg px-2.5 py-2">
            <span className="font-bold text-[#8b1d1d]">कोठा {s.num}:</span>{' '}
            <span className="text-stone-800 font-medium">{s.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 4. षोडशमातृकाचक्रम् (४×४) एवं वसोर्द्धाराचक्रम् (पृष्ठ १४–१५) */
const MatrikaVasordharaViewer: React.FC = () => {
  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4 items-center">
      <div className="space-y-2">
        <h4 className="font-bold text-sm text-[#8b1d1d]">
          षोडशमातृकाचक्रम् (४ × ४ पीत वेदी — पृष्ठ १४)
        </h4>
        <div className="grid grid-cols-4 border-2 border-[#7f1d1d] bg-[#fef08a]">
          {SHODASHAMATRIKA_CELLS.map((cell) => (
            <div
              key={cell.padNo}
              className="border border-[#7f1d1d] p-2 text-center flex flex-col justify-center min-h-[72px]"
            >
              <span className="text-xs font-bold text-[#111111] leading-snug">{cell.mantra}</span>
              <span className="text-[11px] font-extrabold text-[#8b1d1d] mt-1 tabular-nums">
                {cell.padNo}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 flex flex-col items-center">
        <h4 className="font-bold text-sm text-[#8b1d1d]">वसोर्द्धाराचक्रम् (२८ बिन्दु — पृष्ठ १५)</h4>
        <div className="bg-white border border-stone-300 rounded-xl p-4 flex flex-col items-center w-full">
          <span className="font-bold text-base text-[#8b1d1d] mb-2">॥ श्रीः ॥</span>
          <svg viewBox="0 0 180 170" className="w-44 h-40">
            {Array.from({ length: 7 }).map((_, rowIdx) => {
              const count = rowIdx + 1;
              const y = 12 + rowIdx * 16;
              return Array.from({ length: count }).map((__, colIdx) => {
                const x = 90 + (colIdx - (count - 1) / 2) * 20;
                return (
                  <circle
                    key={`${rowIdx}-${colIdx}`}
                    cx={x}
                    cy={y}
                    r="5.5"
                    fill="none"
                    stroke="#1558c0"
                    strokeWidth="2.8"
                  />
                );
              });
            })}
            {Array.from({ length: 7 }).map((_, i) => {
              const x = 30 + i * 20;
              return <line key={i} x1={x} y1="120" x2={x} y2="162" stroke="#451a03" strokeWidth="2.8" />;
            })}
            <line x1="16" y1="141" x2="164" y2="141" stroke="#451a03" strokeWidth="2.8" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/* 5. चतुःषष्टियोगिनी (६४) एवं क्षेत्रपालचक्रम् (४९) (पृष्ठ १६–१७) */
const YoginiKshetrapalaViewer: React.FC = () => {
  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* 64 Yogini Chart */}
      <div className="space-y-2">
        <h4 className="font-bold text-sm text-[#8b1d1d]">
          चतुःषष्टियोगिनीचक्रम् (६४ त्रिकोण पद — पृष्ठ १६)
        </h4>
        <div className="bg-white border border-stone-300 rounded-xl p-3 space-y-2">
          <div className="text-center text-xs font-bold text-[#8b1d1d]">पूर्व (माथि ३ शिखर — रक्त/पीत)</div>
          <div className="grid grid-cols-8 gap-0.5 border border-stone-800 bg-stone-800">
            {Array.from({ length: 8 }).map((_, r) =>
              Array.from({ length: 8 }).map((__, c) => {
                // Book p.16: col 7 (rightmost, South) bottom-to-top 1..8, col 0 (leftmost, North) 57..64
                const num = (7 - c) * 8 + (8 - r);
                return (
                  <div
                    key={`${r}-${c}`}
                    className="relative h-7 sm:h-8 bg-[#facc15] overflow-hidden flex items-center justify-center"
                  >
                    <svg viewBox="0 0 40 40" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                      <polygon points="0,0 40,0 20,38" fill="#b91c1c" />
                    </svg>
                    <span className="relative z-10 text-[10px] font-bold text-white tabular-nums">
                      {String(num).replace(/\d/g, (d) => '०१२३४५६७८९'[Number(d)])}
                    </span>
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-between text-[11px] font-bold text-stone-700">
            <span>उत्तर (बायाँ: ५७–६४)</span>
            <span>पश्चिम (तल)</span>
            <span>दक्षिण (दायाँ: १–८)</span>
          </div>
        </div>
      </div>

      {/* 49 Kshetrapal 3x3 */}
      <div className="space-y-2">
        <h4 className="font-bold text-sm text-[#8b1d1d]">
          क्षेत्रपालचक्रम् (३ × ३ मा ४९ पद — पृष्ठ १७)
        </h4>
        <div className="bg-white border border-stone-300 rounded-xl p-3 space-y-2">
          <div className="text-center text-xs font-bold text-[#8b1d1d]">पूर्व</div>
          <div className="grid grid-cols-3 border-2 border-[#1e3a8a] bg-[#fef08a]">
            {[
              { dir: 'ईशान', center: '४४', petals: '४५–४९' },
              { dir: 'पूर्व', center: '२', petals: '३–७' },
              { dir: 'आग्नेय', center: '८', petals: '९–१३' },
              { dir: 'उत्तर', center: '३८', petals: '३९–४३' },
              { dir: 'मध्य', center: '१', petals: 'प्रमुख' },
              { dir: 'दक्षिण', center: '१४', petals: '१५–१९' },
              { dir: 'वायव्य', center: '३२', petals: '३३–३७' },
              { dir: 'पश्चिम', center: '२६', petals: '२७–३१' },
              { dir: 'नैऋत्य', center: '२०', petals: '२१–२५' },
            ].map((box, i) => (
              <div
                key={i}
                className="border border-[#1e3a8a] p-2 flex flex-col items-center justify-center min-h-[72px] text-center"
              >
                <span className="text-[10px] font-bold text-stone-700">{box.dir}</span>
                <span className="w-7 h-7 rounded-full bg-[#b91c1c] text-white text-xs font-extrabold flex items-center justify-center my-0.5 border border-stone-900">
                  {box.center}
                </span>
                <span className="text-[10px] font-bold text-[#1e3a8a]">{box.petals}</span>
              </div>
            ))}
          </div>
          <div className="text-center text-[11px] font-bold text-stone-700">पश्चिम</div>
        </div>
      </div>
    </div>
  );
};

/* 6. पुस्तक पृष्ठ १९ — ॥ गृहवास्तुचक्रम् ॥ (Full Interactive 9×8 Vastu Grid + 16 Outer Guardians) */
const GrihavastuChakraViewer: React.FC = () => {
  const [selectedPad, setSelectedPad] = useState<{
    padNo: string;
    mantra: string;
    colorLabel: string;
    directionNe: string;
  }>({
    padNo: '४५ / ५१',
    mantra: 'ॐ ब्रह्मणे नमः (वृषवास्तु पद ५१)',
    colorLabel: 'पीत वा श्वेत',
    directionNe: 'ब्रह्मस्थान (मध्य)',
  });

  const renderCell = (cell: GrihavastuCellData) => {
    const styleObj: React.CSSProperties = {
      gridRow: cell.rowSpan ? `${cell.row} / span ${cell.rowSpan}` : `${cell.row}`,
      gridColumn: cell.colSpan ? `${cell.col} / span ${cell.colSpan}` : `${cell.col}`,
    };

    if (cell.splitTop && cell.splitBottom) {
      return (
        <div
          key={cell.id}
          style={styleObj}
          className="border border-stone-900 flex flex-col overflow-hidden min-h-[64px]"
        >
          <button
            type="button"
            onClick={() =>
              setSelectedPad({
                padNo: cell.splitTop!.padNo,
                mantra: cell.splitTop!.mantra,
                colorLabel: cell.splitTop!.colorLabel,
                directionNe: cell.directionNe,
              })
            }
            className={`flex-1 px-1 py-0.5 text-[9px] sm:text-[10px] leading-tight font-bold border-b border-stone-900 cursor-pointer text-center ${
              TONE_CLASSES[cell.splitTop.tone]
            }`}
          >
            <div>{cell.splitTop.mantra.replace('ॐ ', '').replace(' नमः', '')}</div>
            <div>
              {cell.splitTop.colorLabel} {cell.splitTop.padNo}
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              setSelectedPad({
                padNo: cell.splitBottom!.padNo,
                mantra: cell.splitBottom!.mantra,
                colorLabel: cell.splitBottom!.colorLabel,
                directionNe: cell.directionNe,
              })
            }
            className={`flex-1 px-1 py-0.5 text-[9px] sm:text-[10px] leading-tight font-bold cursor-pointer text-center ${
              TONE_CLASSES[cell.splitBottom.tone]
            }`}
          >
            <div>{cell.splitBottom.mantra.replace('ॐ ', '').replace(' नमः', '')}</div>
            <div>
              {cell.splitBottom.colorLabel} {cell.splitBottom.padNo}
            </div>
          </button>
        </div>
      );
    }

    const shortName = cell.mantra
      .replace('ॐ ', '')
      .replace(' नमः', '')
      .replace(' (वृषवास्तु पद ५१)', '');

    return (
      <button
        key={cell.id}
        type="button"
        style={styleObj}
        onClick={() =>
          setSelectedPad({
            padNo: cell.padNo,
            mantra: cell.mantra,
            colorLabel: cell.colorLabel,
            directionNe: cell.directionNe,
          })
        }
        className={`border border-stone-900 p-1 flex flex-col items-center justify-center text-center cursor-pointer transition-opacity hover:opacity-90 ${
          TONE_CLASSES[cell.tone]
        } ${cell.padNo.startsWith('४५') ? 'min-h-[140px]' : 'min-h-[46px]'}`}
      >
        <span className="text-[10px] sm:text-xs font-bold leading-tight">{shortName}</span>
        <span className="text-[9px] sm:text-[10px] font-semibold opacity-95 mt-0.5">
          {cell.colorLabel} · {cell.padNo}
        </span>
      </button>
    );
  };

  const eastOuter = GRIHAVASTU_OUTER_DEITIES.filter((d) => d.direction === 'पूर्व');
  const southOuter = GRIHAVASTU_OUTER_DEITIES.filter((d) => d.direction === 'दक्षिण');
  const westOuter = GRIHAVASTU_OUTER_DEITIES.filter((d) => d.direction === 'पश्चिम');
  const northOuter = GRIHAVASTU_OUTER_DEITIES.filter((d) => d.direction === 'उत्तर');

  return (
    <div className="my-4 border-2 border-[#8b1d1d] rounded-2xl bg-[#fcfaf6] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2">
        <div>
          <h4 className="font-bold text-base sm:text-lg text-[#8b1d1d]">
            ॥ गृहवास्तुचक्रम् ॥ (पुस्तक पृष्ठ १९ — ६३ पद संवादात्मक मानचित्र)
          </h4>
          <p className="text-xs text-stone-600">
            कुनै पनि कोठा वा बाह्य देवतामा क्लिक गरी पूर्ण मन्त्र, पद संख्या, दिशा र रङ्ग हेर्नुहोस्।
          </p>
        </div>
      </div>

      {/* Selected Pad Inspector */}
      <div className="bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div>
          <span className="font-bold text-[#8b1d1d]">पद {selectedPad.padNo}:</span>{' '}
          <span className="font-bold text-[#111111]">{selectedPad.mantra}</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-[#1558c0]">
          <span>दिशा: {selectedPad.directionNe}</span>
          <span>·</span>
          <span>वर्ण: {selectedPad.colorLabel}</span>
        </div>
      </div>

      {/* Scrollable Sacred Geometry Map */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[680px] border-2 border-stone-900 bg-white p-2 space-y-1.5">
          {/* पूर्व बाह्य पङ्क्ति */}
          <div className="text-center font-bold text-xs text-[#8b1d1d]">पूर्व (ईशान बायाँ · आग्नेय दायाँ)</div>
          <div className="grid grid-cols-3 gap-1 border border-stone-400 bg-stone-50 p-1.5">
            {eastOuter.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() =>
                  setSelectedPad({
                    padNo: d.padNo,
                    mantra: d.mantra,
                    colorLabel: d.colorNote,
                    directionNe: 'पूर्व बाह्य',
                  })
                }
                className="text-[11px] font-bold text-stone-900 hover:bg-amber-100 rounded px-1.5 py-1 cursor-pointer text-center"
              >
                {d.mantra} {d.padNo} ({d.colorNote})
              </button>
            ))}
          </div>

          {/* मध्य भाग: उत्तर बाह्य + ९×८ मुख्य वास्तु कोठा + दक्षिण बाह्य */}
          <div className="grid grid-cols-[120px_1fr_120px] gap-1.5 items-stretch">
            {/* उत्तर बाह्य */}
            <div className="border border-stone-400 bg-stone-50 p-1.5 flex flex-col justify-between gap-1">
              <div className="text-center font-bold text-xs text-[#8b1d1d] border-b border-stone-300 pb-1">
                उत्तर
              </div>
              {northOuter.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    setSelectedPad({
                      padNo: d.padNo,
                      mantra: d.mantra,
                      colorLabel: d.colorNote,
                      directionNe: 'उत्तर बाह्य',
                    })
                  }
                  className="text-[10px] font-bold text-stone-900 hover:bg-amber-100 rounded px-1 py-1 cursor-pointer text-left leading-tight"
                >
                  {d.mantra} {d.padNo} ({d.colorNote})
                </button>
              ))}
            </div>

            {/* ९×८ मुख्य गृहवास्तु ग्रिड */}
            <div
              className="grid border-2 border-stone-900"
              style={{ gridTemplateColumns: 'repeat(9, minmax(0, 1fr))' }}
            >
              {GRIHAVASTU_GRID_CELLS.map(renderCell)}
            </div>

            {/* दक्षिण बाह्य */}
            <div className="border border-stone-400 bg-stone-50 p-1.5 flex flex-col justify-between gap-1">
              <div className="text-center font-bold text-xs text-[#8b1d1d] border-b border-stone-300 pb-1">
                दक्षिण
              </div>
              {southOuter.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    setSelectedPad({
                      padNo: d.padNo,
                      mantra: d.mantra,
                      colorLabel: d.colorNote,
                      directionNe: 'दक्षिण बाह्य',
                    })
                  }
                  className="text-[10px] font-bold text-stone-900 hover:bg-amber-100 rounded px-1 py-1 cursor-pointer text-left leading-tight"
                >
                  {d.mantra} {d.padNo} ({d.colorNote})
                </button>
              ))}
            </div>
          </div>

          {/* पश्चिम बाह्य पङ्क्ति */}
          <div className="grid grid-cols-3 gap-1 border border-stone-400 bg-stone-50 p-1.5">
            {westOuter.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() =>
                  setSelectedPad({
                    padNo: d.padNo,
                    mantra: d.mantra,
                    colorLabel: d.colorNote,
                    directionNe: 'पश्चिम बाह्य',
                  })
                }
                className="text-[11px] font-bold text-stone-900 hover:bg-amber-100 rounded px-1.5 py-1 cursor-pointer text-center"
              >
                {d.mantra} {d.padNo} ({d.colorNote})
              </button>
            ))}
          </div>
          <div className="text-center font-bold text-xs text-[#8b1d1d]">पश्चिम (वायव्य बायाँ · नैऋत्य दायाँ)</div>
        </div>
      </div>
    </div>
  );
};

/* 7. तोरणद्वार एवं मण्डप वेदी विन्यास (पृष्ठ २३) */
const ToranaMandapViewer: React.FC = () => {
  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 space-y-2">
      <h4 className="font-bold text-sm sm:text-base text-[#8b1d1d]">
        चित्र–दर्शक: तोरणद्वारचक्रम् एवं यज्ञमण्डप वेदी मानचित्र (पृष्ठ २३)
      </h4>
      <div className="grid grid-cols-3 border-2 border-[#b91c1c] bg-white text-center text-xs">
        <div className="border border-[#b91c1c] p-3 bg-amber-50/40">
          <div className="font-bold text-[#8b1d1d]">वायव्य वेदी (५ × ८ हाथ)</div>
          <div className="text-stone-700 mt-1">नवग्रह एवं अन्य कलश वेदी</div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-stone-50">
          <div className="font-bold text-[#1558c0]">पूर्व तोरणद्वार (७ हाथ)</div>
          <div className="text-stone-700 mt-1">त्रिशूल–ध्वजा र द्वारपाल</div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-amber-50/40">
          <div className="font-bold text-[#8b1d1d]">ईशान योगिनीवेदी (५ × ५ हाथ)</div>
          <div className="text-stone-700 mt-1">वसोर्द्धारा · षोडशमातृका · वरुण कलश · गणेश</div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-stone-50 flex flex-col justify-center">
          <div className="font-bold text-[#1558c0]">उत्तर तोरणद्वार</div>
          <div className="text-stone-700 mt-1">पश्चिम पार्श्व: हवनकुण्ड</div>
        </div>
        <div className="border-2 border-[#8b1d1d] p-4 bg-[#fef3c7] flex flex-col justify-center">
          <div className="font-bold text-[#8b1d1d] text-sm">प्रधानवेदी (४८ अङ्गुल)</div>
          <div className="text-stone-800 mt-1 font-semibold">
            सर्वतोभद्र · लिङ्गतोभद्र · शय्याधिवास · प्रधानकुण्ड
          </div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-stone-50 flex flex-col justify-center">
          <div className="font-bold text-[#1558c0]">दक्षिण तोरणद्वार (७ हाथ)</div>
          <div className="text-stone-700 mt-1">हस्त १६ × १६ मुख्य मण्डप</div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-amber-50/40">
          <div className="font-bold text-[#8b1d1d]">नैऋत्य क्षेत्रपालवेदी (५ × ८ हाथ)</div>
          <div className="text-stone-700 mt-1">क्षेत्रपाल पूजा स्थान</div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-stone-50">
          <div className="font-bold text-[#1558c0]">पश्चिम तोरणद्वार (७ हाथ)</div>
          <div className="text-stone-700 mt-1">१६ हाथ मण्डप सीमा</div>
        </div>
        <div className="border border-[#b91c1c] p-3 bg-amber-50/40">
          <div className="font-bold text-[#8b1d1d]">आग्नेय वास्तुवेदी (५ × ५ हाथ)</div>
          <div className="text-stone-700 mt-1">वास्तुकलश · अन्नाधिवास</div>
        </div>
      </div>
    </div>
  );
};

/* 8. दशविध कुण्डस्वरूपम् SVG + कुण्डसिद्धि हस्तादिमानम् सारणी (पृष्ठ २४–३४) */
const KundaShapesAndTableViewer: React.FC = () => {
  const kundas = [
    { name: 'चतुरस्र कुण्ड', dim: '२४ × १० व्यास', shape: 'square' },
    { name: 'योनिकुण्ड', dim: 'लं. १७ / १२', shape: 'yoni' },
    { name: 'अर्द्धचन्द्र कुण्ड', dim: 'व्यासार्द्ध १२/६/४', shape: 'halfmoon' },
    { name: 'त्रिकोण कुण्ड', dim: 'लं. ३२ (८–६–६)', shape: 'triangle' },
    { name: 'वृत्त कुण्ड', dim: 'व्यासार्द्ध १३/४/२/५', shape: 'circle' },
    { name: 'विषम षडस्र', dim: 'व्यास १८–२', shape: 'star6' },
    { name: 'समभुज षडस्र', dim: 'सम ६ भुजा', shape: 'hex' },
    { name: 'पद्मकुण्ड (८/१६)', dim: 'व्यास २२ / १४', shape: 'lotus' },
    { name: 'विषम अष्टास्र', dim: 'व्यास १८–५', shape: 'star8' },
    { name: 'समभुज अष्टास्र', dim: 'व्यास १८–५–२–१', shape: 'oct' },
  ];

  const renderKundaSvg = (shape: string) => {
    switch (shape) {
      case 'square':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <rect x="8" y="8" width="64" height="64" fill="#b91c1c" stroke="#111" strokeWidth="1.5" />
            <rect x="13" y="13" width="54" height="54" fill="#facc15" stroke="#111" strokeWidth="1" />
            <rect x="18" y="18" width="44" height="44" fill="#7dd3fc" stroke="#15803d" strokeWidth="2.5" />
            <rect x="31" y="31" width="18" height="18" fill="#facc15" stroke="#111" strokeWidth="1" />
            <path d="M40,58 L46,72 Q40,76 34,72 Z" fill="#dc2626" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'yoni':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <path d="M40,8 C66,35 70,66 40,68 C10,66 14,35 40,8 Z" fill="#b91c1c" stroke="#111" strokeWidth="1.5" />
            <path d="M40,15 C60,37 62,60 40,62 C18,60 20,37 40,15 Z" fill="#facc15" />
            <path d="M40,21 C54,39 55,55 40,57 C25,55 26,39 40,21 Z" fill="#7dd3fc" stroke="#15803d" strokeWidth="2" />
            <circle cx="40" cy="43" r="6" fill="#dc2626" />
          </svg>
        );
      case 'halfmoon':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <path d="M8,22 L72,22 A32,32 0 0,1 8,22 Z" fill="#b91c1c" stroke="#111" strokeWidth="1.5" />
            <path d="M14,25 L66,25 A26,26 0 0,1 14,25 Z" fill="#facc15" />
            <path d="M19,28 L61,28 A21,21 0 0,1 19,28 Z" fill="#7dd3fc" stroke="#15803d" strokeWidth="2" />
            <path d="M40,46 L46,60 L34,60 Z" fill="#dc2626" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'triangle':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <polygon points="40,8 72,68 8,68" fill="#b91c1c" stroke="#111" strokeWidth="1.5" />
            <polygon points="40,16 64,63 16,63" fill="#facc15" />
            <polygon points="40,24 57,58 23,58" fill="#7dd3fc" stroke="#15803d" strokeWidth="2" />
            <polygon points="40,36 47,49 33,49" fill="#ffffff" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'circle':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <circle cx="40" cy="38" r="30" fill="#b91c1c" stroke="#111" strokeWidth="1.5" />
            <circle cx="40" cy="38" r="24" fill="#facc15" stroke="#111" strokeWidth="1" />
            <circle cx="40" cy="38" r="19" fill="#7dd3fc" stroke="#15803d" strokeWidth="2.5" />
            <circle cx="40" cy="38" r="7" fill="#ffffff" stroke="#111" strokeWidth="1" />
            <path d="M40,56 L46,72 Q40,76 34,72 Z" fill="#dc2626" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'star6':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <polygon points="40,8 68,56 12,56" fill="#7dd3fc" stroke="#b91c1c" strokeWidth="3" />
            <polygon points="40,68 68,20 12,20" fill="#7dd3fc" stroke="#b91c1c" strokeWidth="3" />
            <circle cx="40" cy="38" r="7" fill="#ffffff" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'hex':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <polygon points="24,12 56,12 72,40 56,68 24,68 8,40" fill="#b91c1c" stroke="#111" strokeWidth="1.5" />
            <polygon points="27,17 53,17 66,40 53,63 27,63 14,40" fill="#facc15" />
            <polygon points="30,22 50,22 60,40 50,58 30,58 20,40" fill="#7dd3fc" stroke="#15803d" strokeWidth="2" />
            <polygon points="35,31 45,31 50,40 45,49 35,49 30,40" fill="#ffffff" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'lotus':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * 45 * Math.PI) / 180;
              return (
                <circle
                  key={i}
                  cx={40 + Math.cos(a) * 20}
                  cy={40 + Math.sin(a) * 20}
                  r="12"
                  fill="#b91c1c"
                  stroke="#facc15"
                  strokeWidth="2"
                />
              );
            })}
            <circle cx="40" cy="40" r="16" fill="#facc15" stroke="#111" strokeWidth="1.5" />
            <circle cx="40" cy="40" r="6" fill="#ffffff" stroke="#111" strokeWidth="1" />
          </svg>
        );
      case 'star8':
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <rect x="16" y="16" width="48" height="48" fill="#7dd3fc" stroke="#b91c1c" strokeWidth="3" />
            <rect
              x="16"
              y="16"
              width="48"
              height="48"
              transform="rotate(45 40 40)"
              fill="#7dd3fc"
              stroke="#b91c1c"
              strokeWidth="3"
            />
            <circle cx="40" cy="40" r="8" fill="#dc2626" />
          </svg>
        );
      case 'oct':
      default:
        return (
          <svg viewBox="0 0 80 80" className="w-16 h-16">
            <polygon
              points="28,10 52,10 70,28 70,52 52,70 28,70 10,52 10,28"
              fill="#b91c1c"
              stroke="#111"
              strokeWidth="1.5"
            />
            <polygon
              points="30,15 50,15 65,30 65,50 50,65 30,65 15,50 15,30"
              fill="#facc15"
            />
            <polygon
              points="32,20 48,20 60,32 60,48 48,60 32,60 20,48 20,32"
              fill="#0284c7"
              stroke="#15803d"
              strokeWidth="2"
            />
            <circle cx="40" cy="40" r="8" fill="#ffffff" stroke="#111" strokeWidth="1" />
          </svg>
        );
    }
  };

  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 space-y-4">
      <h4 className="font-bold text-sm sm:text-base text-[#8b1d1d]">
        दशविध कुण्ड आकृति ग्यालेरी एवं हस्तादिमानम् तालिका (पृष्ठ २४–३४)
      </h4>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {kundas.map((k) => (
          <div
            key={k.name}
            className="bg-white border border-stone-200 rounded-xl p-2.5 flex flex-col items-center text-center gap-1"
          >
            {renderKundaSvg(k.shape)}
            <div className="text-xs font-bold text-[#8b1d1d] leading-tight">{k.name}</div>
            <div className="text-[11px] font-semibold text-stone-600">{k.dim}</div>
          </div>
        ))}
      </div>

      {/* Hastadi Manam Table */}
      <div className="overflow-x-auto bg-white border border-stone-300 rounded-xl">
        <table className="w-full text-center text-xs sm:text-sm border-collapse tabular-nums">
          <thead>
            <tr className="bg-[#8b1d1d] text-white font-bold">
              <th className="p-2 border border-stone-300">हस्त (ह०)</th>
              {KUNDA_HASTADI_TABLE.map((r) => (
                <th key={r.hasta} className="p-2 border border-stone-300">
                  {r.hasta}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="bg-amber-50/70">
              <td className="p-2 font-bold text-[#8b1d1d] border border-stone-300">अङ्गुल (अं०)</td>
              {KUNDA_HASTADI_TABLE.map((r) => (
                <td key={r.hasta} className="p-2 font-bold text-stone-900 border border-stone-300">
                  {r.angula}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-2 font-bold text-[#1558c0] border border-stone-300">यव (य०)</td>
              {KUNDA_HASTADI_TABLE.map((r) => (
                <td key={r.hasta} className="p-2 font-semibold text-stone-800 border border-stone-300">
                  {r.yava}
                </td>
              ))}
            </tr>
            <tr className="bg-stone-50">
              <td className="p-2 font-bold text-stone-700 border border-stone-300">यूका (यू०)</td>
              {KUNDA_HASTADI_TABLE.map((r) => (
                <td key={r.hasta} className="p-2 font-semibold text-stone-700 border border-stone-300">
                  {r.yuka}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 9. श्री नवग्रह अङ्क–यन्त्र संग्रह (पृष्ठ ३५) */
const NavagrahaAnkaYantrasViewer: React.FC = () => {
  return (
    <div className="my-4 border border-stone-300 rounded-2xl bg-[#fcfaf6] p-4 space-y-3">
      <div className="border-b border-stone-200 pb-2">
        <h4 className="font-bold text-sm sm:text-base text-[#8b1d1d]">
          ॥ श्री नवग्रहयन्त्रम् ॥ (पृष्ठ ३५ — ९ ग्रहका जादूई अङ्क–यन्त्र र बीजमन्त्र)
        </h4>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {NAVAGRAHA_ANKA_YANTRAS.map((y) => (
          <div
            key={y.id}
            className="bg-white border border-stone-300 rounded-xl p-3 flex flex-col items-center text-center gap-2"
          >
            <div className="text-sm font-bold" style={{ color: y.accentHex }}>
              {y.titleSanskrit} (योग: {y.rowSumNe})
            </div>
            <div className="grid grid-cols-3 border-2" style={{ borderColor: y.accentHex }}>
              {y.grid.flatMap((row, rIdx) =>
                row.map((val, cIdx) => (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className="w-9 h-9 flex items-center justify-center text-sm font-extrabold border tabular-nums"
                    style={{
                      borderColor: y.accentHex,
                      color: y.accentHex,
                    }}
                  >
                    {val}
                  </div>
                ))
              )}
            </div>
            <div className="text-[11px] font-bold text-stone-800">{y.beejMantra}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MandalChakraDiagramForChapter: React.FC<{ chapterId: string }> = ({ chapterId }) => {
  switch (chapterId) {
    case 'mandal-sarvatobhadra-lingatobhadra':
      return <BhadraMandalViewer />;
    case 'mandal-navagraha-varuna':
      return <NavagrahaVarunaViewer />;
    case 'mandal-brahmashila-swarnakurma':
      return <BrahmashilaViewer />;
    case 'mandal-shodashamatrika-vasordhara':
      return <MatrikaVasordharaViewer />;
    case 'mandal-yogini-kshetrapala':
      return <YoginiKshetrapalaViewer />;
    case 'mandal-chatushshashti-grihavastu':
      return <GrihavastuChakraViewer />;
    case 'mandal-vastupitha-devasnapana-torana':
      return <ToranaMandapViewer />;
    case 'mandal-kunda-svarupa':
      return <KundaShapesAndTableViewer />;
    case 'mandal-puja-yantrani':
      return <NavagrahaAnkaYantrasViewer />;
    default:
      return null;
  }
};
