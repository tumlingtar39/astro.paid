import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  Plus,
  Minus,
  Flame,
  Calendar,
  Compass,
  Gem,
  Gift,
  BookOpen,
} from 'lucide-react';
import { Language } from '../types';
import {
  NAVAGRAHA_MANTRAS,
  NAVAGRAHA_MANDALA_LAYOUT,
  GENERAL_MAHAMANTRAS,
  YOGINI_MANTRAS,
  GrahaMantraId,
  YoginiId,
  JapaCountMode,
  calculateJapaPlan,
  calculateYoginiJapaPlan,
} from '../data/navagrahaMantras';
import { toDevanagariDigits } from '../utils/panchang';
import { DigitalMala, DigitalMalaOption } from './common/DigitalMala';
import { MalaMaterialId } from '../utils/digitalMala';

interface MantraExplorerProps {
  lang: Language;
  compact?: boolean;
}

const STORAGE_KEY_PREFIX = 'jyotish_japa_count_';

function formatNumNe(val: number): string {
  return toDevanagariDigits(val.toLocaleString('en-IN'));
}

const GrahaVediSymbol: React.FC<{ grahaId: GrahaMantraId }> = ({ grahaId }) => {
  switch (grahaId) {
    case 'mercury':
      return (
        <svg viewBox="0 0 100 56" className="w-16 sm:w-20 h-10 sm:h-12" aria-hidden="true">
          <polygon
            points="6,28 30,8 30,21 76,21 92,8 92,48 76,35 30,35 30,48"
            fill="#008a00"
            stroke="#111827"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'venus':
      return (
        <svg viewBox="0 0 80 60" className="w-14 sm:w-16 h-10 sm:h-12" aria-hidden="true">
          <polygon
            points="22,6 58,6 74,30 58,54 22,54 6,30"
            fill="#ffffff"
            stroke="#111827"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 72 60" className="w-14 sm:w-16 h-10 sm:h-12" aria-hidden="true">
          <rect x="4" y="4" width="64" height="52" rx="4" fill="#eef2f6" />
          <path
            d="M46,11 A20,20 0 1,0 50,47 A15,15 0 1,1 46,11 Z"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="1"
          />
        </svg>
      );
    case 'jupiter':
      return (
        <svg viewBox="0 0 96 56" className="w-16 sm:w-20 h-10 sm:h-12" aria-hidden="true">
          <rect
            x="6"
            y="8"
            width="84"
            height="40"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 80 80" className="w-12 sm:w-14 h-12 sm:h-14" aria-hidden="true">
          {Array.from({ length: 16 }).map((_, idx) => {
            const angle = (idx * 22.5 * Math.PI) / 180;
            const rOuter = idx % 2 === 0 ? 37 : 31;
            const rInner = 19;
            const x1 = 40 + Math.cos(angle) * rInner;
            const y1 = 40 + Math.sin(angle) * rInner;
            const x2 = 40 + Math.cos(angle) * rOuter;
            const y2 = 40 + Math.sin(angle) * rOuter;
            const perpAngle = angle + Math.PI / 2;
            const w = idx % 2 === 0 ? 2.6 : 1.4;
            return (
              <polygon
                key={idx}
                points={`${x1 + Math.cos(perpAngle) * w},${y1 + Math.sin(perpAngle) * w} ${x2},${y2} ${x1 - Math.cos(perpAngle) * w},${y1 - Math.sin(perpAngle) * w}`}
                fill="#dc2626"
              />
            );
          })}
          <circle cx="40" cy="40" r="18" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
          <text
            x="40"
            y="44"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="12"
            fontWeight="bold"
            fontFamily="serif"
          >
            सूर्य
          </text>
        </svg>
      );
    case 'mars':
      return (
        <svg viewBox="0 0 84 60" className="w-14 sm:w-16 h-10 sm:h-12" aria-hidden="true">
          <polygon points="10,6 76,30 10,54" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.5" />
        </svg>
      );
    case 'ketu':
      return (
        <svg viewBox="0 0 84 60" className="w-14 sm:w-16 h-10 sm:h-12" aria-hidden="true">
          <line x1="16" y1="6" x2="16" y2="56" stroke="#09090b" strokeWidth="2.5" />
          <polygon points="16,6 76,22 16,38" fill="#09090b" />
        </svg>
      );
    case 'saturn':
      return (
        <svg viewBox="0 0 96 56" className="w-16 sm:w-20 h-10 sm:h-12" aria-hidden="true">
          <line x1="10" y1="12" x2="86" y2="12" stroke="#09090b" strokeWidth="2.5" />
          <path
            d="M12,12 C18,40 40,46 48,34 C56,46 78,40 84,12"
            fill="none"
            stroke="#09090b"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rahu':
      return (
        <svg viewBox="0 0 88 60" className="w-14 sm:w-16 h-10 sm:h-12" aria-hidden="true">
          <polygon points="12,16 76,6 76,54 12,44" fill="#09090b" />
        </svg>
      );
  }
};

export const MantraExplorer: React.FC<MantraExplorerProps> = ({
  lang,
  compact = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<'navagraha' | 'yogini' | 'mala' | 'mahamantra'>('navagraha');
  const [selectedGrahaId, setSelectedGrahaId] = useState<GrahaMantraId>('sun');
  const [selectedYoginiId, setSelectedYoginiId] = useState<YoginiId>('mangala');
  const [selectedMalaKey, setSelectedMalaKey] = useState<string>('sun');
  const [japaMode, setJapaMode] = useState<JapaCountMode>('mool');
  const [planDays, setPlanDays] = useState<number>(11);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [japaCounts, setJapaCounts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    if (typeof window !== 'undefined') {
      for (const g of NAVAGRAHA_MANTRAS) {
        try {
          const saved = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${g.id}`);
          initial[g.id] = saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
        } catch {
          initial[g.id] = 0;
        }
      }
      for (const y of YOGINI_MANTRAS) {
        try {
          const saved = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}yogini_${y.id}`);
          initial[`yogini_${y.id}`] = saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
        } catch {
          initial[`yogini_${y.id}`] = 0;
        }
      }
      for (const m of GENERAL_MAHAMANTRAS) {
        try {
          const saved = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}maha_${m.id}`);
          initial[`maha_${m.id}`] = saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
        } catch {
          initial[`maha_${m.id}`] = 0;
        }
      }
    }
    return initial;
  });

  const malaOptions: DigitalMalaOption[] = useMemo(() => {
    const grahaMaterialMap: Record<GrahaMantraId, MalaMaterialId> = {
      sun: 'rudraksha',
      moon: 'sphatik',
      mars: 'chandan',
      mercury: 'tulsi',
      jupiter: 'haldi',
      venus: 'sphatik',
      saturn: 'rudraksha',
      rahu: 'rudraksha',
      ketu: 'rudraksha',
    };

    const yoginiMaterialMap: Record<YoginiId, MalaMaterialId> = {
      mangala: 'sphatik',
      pingala: 'rudraksha',
      dhanya: 'haldi',
      bhramari: 'chandan',
      bhadrika: 'tulsi',
      ulka: 'rudraksha',
      siddha: 'sphatik',
      sankata: 'rudraksha',
      vikata: 'chandan',
    };

    const mahaTargets: Record<string, { target: number; material: MalaMaterialId }> = {
      gayatri: { target: 24000, material: 'chandan' },
      mahamrityunjaya: { target: 125000, material: 'rudraksha' },
      navagraha_shanti: { target: 108, material: 'sphatik' },
    };

    const grahaOpts: DigitalMalaOption[] = NAVAGRAHA_MANTRAS.map((g) => ({
      key: g.id,
      labelNe: `ग्रह: ${g.nameNe} (तान्त्रिक)`,
      labelEn: `Graha: ${g.nameEn}`,
      mantraText: g.tantrikMantra,
      defaultTarget: g.japaCountMool,
      suggestedMaterial: grahaMaterialMap[g.id],
    }));

    const yoginiOpts: DigitalMalaOption[] = YOGINI_MANTRAS.map((y) => ({
      key: `yogini_${y.id}`,
      labelNe: `योगिनी: ${y.shortCodeNe} ${y.nameNe}`,
      labelEn: `Yogini: ${y.nameEn}`,
      mantraText: y.beejMantra,
      defaultTarget: y.japaCountMool,
      suggestedMaterial: yoginiMaterialMap[y.id],
    }));

    const mahaOpts: DigitalMalaOption[] = GENERAL_MAHAMANTRAS.map((m) => ({
      key: `maha_${m.id}`,
      labelNe: `महामन्त्र: ${m.titleNe}`,
      labelEn: m.titleNe,
      mantraText: m.mantra,
      defaultTarget: mahaTargets[m.id]?.target || 108,
      suggestedMaterial: mahaTargets[m.id]?.material || 'rudraksha',
    }));

    return [...grahaOpts, ...yoginiOpts, ...mahaOpts];
  }, []);

  const selectedGraha = useMemo(
    () => NAVAGRAHA_MANTRAS.find((g) => g.id === selectedGrahaId) || NAVAGRAHA_MANTRAS[0],
    [selectedGrahaId]
  );

  const selectedYogini = useMemo(
    () => YOGINI_MANTRAS.find((y) => y.id === selectedYoginiId) || YOGINI_MANTRAS[0],
    [selectedYoginiId]
  );

  const japaPlan = useMemo(
    () => calculateJapaPlan(selectedGrahaId, japaMode, planDays),
    [selectedGrahaId, japaMode, planDays]
  );

  const yoginiJapaPlan = useMemo(
    () => calculateYoginiJapaPlan(selectedYoginiId, japaMode, planDays),
    [selectedYoginiId, japaMode, planDays]
  );

  const currentCount = japaCounts[selectedGrahaId] || 0;
  const completedMalas = Math.floor(currentCount / 108);
  const currentBeadInMala = currentCount % 108;
  const progressPct = Math.min(100, Math.round((currentCount / japaPlan.targetJapa) * 100));

  const yoginiStorageKey = `yogini_${selectedYoginiId}`;
  const currentYoginiCount = japaCounts[yoginiStorageKey] || 0;
  const completedYoginiMalas = Math.floor(currentYoginiCount / 108);
  const currentYoginiBeadInMala = currentYoginiCount % 108;
  const yoginiProgressPct = Math.min(
    100,
    Math.round((currentYoginiCount / yoginiJapaPlan.targetJapa) * 100)
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          `${STORAGE_KEY_PREFIX}${selectedGrahaId}`,
          String(currentCount)
        );
      } catch {
        // ignore storage quota errors
      }
    }
  }, [selectedGrahaId, currentCount]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          `${STORAGE_KEY_PREFIX}${yoginiStorageKey}`,
          String(currentYoginiCount)
        );
      } catch {
        // ignore storage quota errors
      }
    }
  }, [yoginiStorageKey, currentYoginiCount]);

  const setJapaCountByKey = (key: string, nextCount: number) => {
    const safeCount = Math.max(0, Math.floor(nextCount) || 0);
    setJapaCounts((prev) => ({
      ...prev,
      [key]: safeCount,
    }));
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(`${STORAGE_KEY_PREFIX}${key}`, String(safeCount));
      } catch {
        // ignore storage quota errors
      }
    }
  };

  const openDigitalMalaFor = (key: string) => {
    setSelectedMalaKey(key);
    setActiveCategory('mala');
  };

  const updateCount = (delta: number) => {
    setJapaCountByKey(selectedGrahaId, currentCount + delta);
  };

  const resetCount = () => {
    setJapaCountByKey(selectedGrahaId, 0);
  };

  const updateYoginiCount = (delta: number) => {
    setJapaCountByKey(yoginiStorageKey, currentYoginiCount + delta);
  };

  const resetYoginiCount = () => {
    setJapaCountByKey(yoginiStorageKey, 0);
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    }).catch(() => {});
  };

  return (
    <div className="space-y-4">
      {/* Category Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-amber-950/70 p-1.5 rounded-xl border border-amber-800/60">
        <button
          type="button"
          onClick={() => setActiveCategory('navagraha')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeCategory === 'navagraha'
              ? 'bg-amber-500 text-amber-950 shadow'
              : 'text-amber-200 hover:bg-amber-900/50'
          }`}
        >
          {lang === 'ne'
            ? '🪐 नवग्रह तान्त्रिक एवं वैदिक जप'
            : '🪐 Navagraha Tantric & Vedic'}
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('yogini')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeCategory === 'yogini'
              ? 'bg-amber-500 text-amber-950 shadow'
              : 'text-amber-200 hover:bg-amber-900/50'
          }`}
        >
          {lang === 'ne'
            ? '🔱 अष्ट योगिनी मन्त्र र दशा जप'
            : '🔱 Ashta Yogini Mantras'}
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('mala')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeCategory === 'mala'
              ? 'bg-amber-500 text-amber-950 shadow'
              : 'text-amber-200 hover:bg-amber-900/50'
          }`}
        >
          {lang === 'ne'
            ? '📿 डिजिटल माला (१०८)'
            : '📿 Digital Mala (108)'}
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('mahamantra')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeCategory === 'mahamantra'
              ? 'bg-amber-500 text-amber-950 shadow'
              : 'text-amber-200 hover:bg-amber-900/50'
          }`}
        >
          {lang === 'ne'
            ? 'ॐ वैदिक महामन्त्र संग्रह'
            : 'ॐ Vedic Mahamantras'}
        </button>
      </div>

      {activeCategory === 'navagraha' ? (
        <div className="space-y-4">
          {/* 3x3 East-Facing Navagraha Vedi / Graha Chart Selector */}
          <div className="bg-gradient-to-b from-amber-950/90 via-stone-950/90 to-amber-950/90 rounded-2xl border-2 border-amber-700/60 p-3.5 sm:p-4 space-y-3 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-amber-800/50 pb-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs sm:text-sm font-bold text-amber-200 font-serif">
                  {lang === 'ne'
                    ? 'नवग्रह वेदी चार्ट (पूर्वोन्मुख ३×३ स्थान क्रम)'
                    : 'Navagraha Vedi Chart (East-Facing 3×3 Layout)'}
                </h2>
              </div>
              <span className="text-[10px] text-amber-300/85">
                {lang === 'ne'
                  ? 'ग्रहमा क्लिक गरी तान्त्रिक/वैदिक मन्त्र र जप हेर्नुहोस्'
                  : 'Tap any Graha cell for Mantras & Japa'}
              </span>
            </div>

            {/* Compass Orientation Header: East at Top (पू.) */}
            <div className="text-center text-[10px] font-bold text-amber-400 tracking-wide">
              ⬆ पूर्व (पू. • East)
            </div>

            <div className="flex items-center gap-2">
              {/* North Indicator on Left (उ.) */}
              <div className="hidden sm:flex flex-col items-center justify-center text-[10px] font-bold text-amber-400/90 shrink-0 w-5">
                <span className="[writing-mode:vertical-rl] rotate-180">उत्तर (उ.)</span>
              </div>

              {/* 3x3 Navagraha Vedi Grid with Red & Black Ritual Frame */}
              <div className="flex-1 max-w-2xl mx-auto rounded-xl border-[3px] border-red-600 p-0.5 bg-stone-950 shadow-lg">
                <div className="grid grid-cols-3 border border-stone-900 bg-[#fffdf8] rounded-lg overflow-hidden">
                  {NAVAGRAHA_MANDALA_LAYOUT.map((cell) => {
                    const g = NAVAGRAHA_MANTRAS.find((item) => item.id === cell.grahaId)!;
                    const isSelected = g.id === selectedGrahaId;
                    const target = japaMode === 'kaliyuga' ? g.japaCountKaliyuga : g.japaCountMool;
                    const isCardinal = ['venus', 'jupiter', 'mars', 'saturn'].includes(g.id);
                    const displayName =
                      g.id === 'jupiter'
                        ? 'वृहस्पति'
                        : g.id === 'mars'
                          ? 'मंगल'
                          : g.id === 'moon'
                            ? 'चन्द्रमा'
                            : g.nameNe.split(' ')[0];

                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGrahaId(g.id)}
                        aria-pressed={isSelected}
                        className={`relative p-2 sm:p-3 border border-stone-800/80 text-center transition-all cursor-pointer flex flex-col items-center justify-between min-h-[96px] sm:min-h-[112px] ${
                          isSelected
                            ? 'bg-amber-100 ring-2 ring-inset ring-amber-500 shadow-inner z-10'
                            : 'bg-white hover:bg-amber-50/70'
                        }`}
                      >
                        {/* Top row inside cell: Direction mark & Planet Name */}
                        <div className="w-full flex items-center justify-between gap-1 text-[10px] sm:text-xs font-bold leading-tight">
                          <span
                            className={`px-1 rounded ${
                              isCardinal
                                ? 'text-blue-700 bg-blue-50 border border-blue-200'
                                : 'text-stone-500 text-[9px]'
                            }`}
                          >
                            {cell.directionShortNe}
                          </span>
                          <span className="text-stone-900 font-serif truncate">{displayName}</span>
                        </div>

                        {/* Authentic Vedi Geometric Shape */}
                        <div className="my-1 flex items-center justify-center w-full h-11 sm:h-14">
                          <GrahaVediSymbol grahaId={g.id} />
                        </div>

                        {/* Bottom row: Japa count & active badge */}
                        <div className="w-full flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold">
                          <span className={isSelected ? 'text-red-700' : 'text-stone-600'}>
                            जप: {formatNumNe(target)}
                          </span>
                          {isSelected && (
                            <span className="text-[9px] bg-amber-500 text-amber-950 px-1.5 py-0.5 rounded font-bold">
                              चयनित
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* South Indicator on Right (द.) */}
              <div className="hidden sm:flex flex-col items-center justify-center text-[10px] font-bold text-amber-400/90 shrink-0 w-5">
                <span className="[writing-mode:vertical-rl]">दक्षिण (द.)</span>
              </div>
            </div>

            {/* Compass Orientation Footer: West at Bottom (प.) */}
            <div className="flex items-center justify-center gap-4 text-[10px] font-bold text-amber-400 tracking-wide">
              <span className="sm:hidden text-amber-300/80">⬅ उत्तर (उ.)</span>
              <span>⬇ पश्चिम (प. • West)</span>
              <span className="sm:hidden text-amber-300/80">दक्षिण (द.) ➡</span>
            </div>
          </div>

          {/* Selected Planet Header & Japa Mode Toggle */}
          <div className="bg-gradient-to-br from-amber-950/95 via-stone-900/90 to-amber-950/95 rounded-2xl border-2 border-amber-600/60 p-4 sm:p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-800/60 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl shrink-0">
                  {selectedGraha.symbol}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold font-serif text-amber-100">
                    {selectedGraha.nameNe} तान्त्रिक एवं वैदिक जप
                  </h2>
                  <p className="text-[11px] text-amber-300/85">
                    {selectedGraha.lordDayNe} • {selectedGraha.bestTimeNe}
                  </p>
                </div>
              </div>

              {/* Mool vs Kaliyuga 4x Mode Toggle */}
              <div className="flex items-center gap-1.5 bg-stone-950/80 p-1 rounded-xl border border-amber-800/60 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setJapaMode('mool')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    japaMode === 'mool'
                      ? 'bg-amber-500 text-amber-950'
                      : 'text-amber-200 hover:bg-amber-900/40'
                  }`}
                >
                  मूल संख्या ({formatNumNe(selectedGraha.japaCountMool)})
                </button>
                <button
                  type="button"
                  onClick={() => setJapaMode('kaliyuga')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    japaMode === 'kaliyuga'
                      ? 'bg-amber-500 text-amber-950'
                      : 'text-amber-200 hover:bg-amber-900/40'
                  }`}
                >
                  कलियुग ४ गुणा ({formatNumNe(selectedGraha.japaCountKaliyuga)})
                </button>
              </div>
            </div>

            {/* Tantric, Beej & Vedic Mantras */}
            <div className="space-y-3">
              {/* 1. Tantric Mantra */}
              <div className="bg-amber-900/35 rounded-xl border border-amber-600/60 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>१. तान्त्रिक मन्त्र (Tantric Mantra):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('tantrik', selectedGraha.tantrikMantra)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/70 hover:bg-amber-950 border border-amber-700/60 text-[10px] text-amber-200 cursor-pointer"
                  >
                    {copiedId === 'tantrik' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'tantrik' ? 'कपि भयो' : 'कपि'}</span>
                  </button>
                </div>
                <p className="text-sm sm:text-base font-serif font-bold text-amber-100 leading-relaxed">
                  {selectedGraha.tantrikMantra}
                </p>
                <p className="text-xs text-amber-200/90">
                  <span className="font-semibold text-amber-300">त्र्याक्षरी बीज मन्त्र: </span>
                  {selectedGraha.beejLaghupadMantra}
                </p>
              </div>

              {/* 2. Vedic Mantra */}
              <div className="bg-amber-900/25 rounded-xl border border-amber-700/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span>२. वैदिक मन्त्र (Vedic Mantra):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('vaidik', selectedGraha.vaidikMantra)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/70 hover:bg-amber-950 border border-amber-700/60 text-[10px] text-amber-200 cursor-pointer"
                  >
                    {copiedId === 'vaidik' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'vaidik' ? 'कपि भयो' : 'कपि'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-serif text-amber-100 leading-loose">
                  {selectedGraha.vaidikMantra}
                </p>
              </div>

              {/* 3. Pauranik Stuti Mantra */}
              <div className="bg-amber-950/60 rounded-xl border border-amber-800/60 p-3.5 space-y-1.5">
                <span className="text-xs font-bold text-amber-300 block">
                  ३. पौराणिक ध्यान मन्त्र (Pauranik Mantra):
                </span>
                <p className="text-xs sm:text-sm font-serif text-amber-200 italic leading-relaxed">
                  {selectedGraha.pauranikMantra}
                </p>
              </div>

              {selectedGraha.altNoteNe && (
                <p className="text-[11px] text-amber-300/90 bg-amber-900/30 border border-amber-800/50 rounded-lg px-3 py-1.5">
                  नोट: {selectedGraha.altNoteNe}
                </p>
              )}
            </div>

            {/* Japa Count & Dashansh Vidhi Calculator */}
            <div className="bg-stone-950/80 rounded-xl border border-amber-700/60 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>शास्त्रीय जप संख्या र दशांश विधान गणना (Japa & Dashansh Logic)</span>
                </h3>
                <div className="flex items-center gap-1.5 text-xs">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-200">अवधि (दिन):</span>
                  <select
                    value={planDays}
                    onChange={(e) => setPlanDays(Number(e.target.value))}
                    className="bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1 text-amber-100 text-xs focus:outline-none cursor-pointer"
                  >
                    <option value={1}>१ दिन (एकदिने अनुष्ठान)</option>
                    <option value={7}>७ दिन (सप्ताह)</option>
                    <option value={11}>११ दिन</option>
                    <option value={21}>२१ दिन</option>
                    <option value={40}>४० दिन</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">कुल जप संख्या</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(japaPlan.targetJapa)}</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">कुल माला (१०८)</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(japaPlan.totalMalas)} माला</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">दशांश हवन (१०%)</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(japaPlan.havanCount)} आहुति</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">तर्पण (१०% हवन)</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(japaPlan.tarpanCount)}</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">मार्जन (१०% तर्पण)</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(japaPlan.marjanCount)}</strong>
                </div>
                <div className="bg-emerald-950/60 p-2.5 rounded-lg border border-emerald-700/60">
                  <span className="text-[10px] text-emerald-300 block">दैनिक ({formatNumNe(japaPlan.days)} दिन)</span>
                  <strong className="text-sm text-emerald-100">
                    {formatNumNe(japaPlan.dailyMalas)} माला ({formatNumNe(japaPlan.dailyJapa)})
                  </strong>
                </div>
              </div>
            </div>

            {/* Interactive Live Japa & Mala Counter */}
            <div className="bg-amber-900/30 rounded-xl border border-amber-600/50 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-amber-300">
                    प्रत्यक्ष जप काउन्टर (Live Japa & Mala Tracker)
                  </h3>
                  <p className="text-[11px] text-amber-200/85">
                    जप गरिएको: <strong>{formatNumNe(currentCount)}</strong> / {formatNumNe(japaPlan.targetJapa)} ({formatNumNe(progressPct)}%) •{' '}
                    पूरा माला: <strong>{formatNumNe(completedMalas)}</strong> (हालको माला: {formatNumNe(currentBeadInMala)}/१०८)
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => updateCount(-1)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-700/60 text-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                    <span>१</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCount(1)}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+१ जप</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCount(108)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+१ माला (१०८)</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetCount}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    title="शून्य गर्नुहोस्"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>रिसेट</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openDigitalMalaFor(selectedGrahaId)}
                    className="px-3 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-800 border border-amber-500/70 text-amber-200 text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
                  >
                    <span>📿</span>
                    <span>डिजिटल मालामा जप</span>
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-stone-950 rounded-full overflow-hidden border border-amber-800/60">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Graha Direction, Gemstone & Dana Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-800/50 flex items-start gap-2">
                <Compass className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-amber-400 block font-bold">दिशा र रङ</span>
                  <p className="text-amber-100">{selectedGraha.directionNe} • {selectedGraha.colorNe}</p>
                </div>
              </div>
              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-800/50 flex items-start gap-2">
                <Gem className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-amber-400 block font-bold">रत्न (Gemstone)</span>
                  <p className="text-amber-100">{selectedGraha.gemstoneNe}</p>
                </div>
              </div>
              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-800/50 flex items-start gap-2">
                <Gift className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-amber-400 block font-bold">दान सामग्री</span>
                  <p className="text-amber-100">{selectedGraha.danaNe}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Reference Summary Table of All 9 Grahas Japa Counts */}
          {!compact && (
            <div className="bg-amber-950/70 rounded-2xl border border-amber-800/60 p-4 space-y-2.5 overflow-x-auto">
              <h3 className="text-xs font-bold text-amber-300">
                नवग्रह जप संख्या सारिणी (मूल संख्या र कलियुग ४ गुणा संख्या):
              </h3>
              <table className="w-full text-xs text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-amber-800/60 text-amber-300">
                    <th className="py-2 pr-3">ग्रह</th>
                    <th className="py-2 pr-3">तान्त्रिक मन्त्र</th>
                    <th className="py-2 pr-3">मूल जप</th>
                    <th className="py-2 pr-3">कलियुग (४ गुणा)</th>
                    <th className="py-2">दशांश हवन</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/40 text-amber-100">
                  {NAVAGRAHA_MANTRAS.map((g) => (
                    <tr
                      key={g.id}
                      onClick={() => setSelectedGrahaId(g.id)}
                      className={`cursor-pointer transition-colors ${
                        g.id === selectedGrahaId ? 'bg-amber-900/40' : 'hover:bg-amber-900/20'
                      }`}
                    >
                      <td className="py-2 pr-3 font-bold whitespace-nowrap">{g.symbol} {g.nameNe}</td>
                      <td className="py-2 pr-3 font-serif">{g.tantrikMantra}</td>
                      <td className="py-2 pr-3 font-semibold">{formatNumNe(g.japaCountMool)}</td>
                      <td className="py-2 pr-3 font-semibold text-amber-300">{formatNumNe(g.japaCountKaliyuga)}</td>
                      <td className="py-2">{formatNumNe(Math.round(g.japaCountMool * 0.1))} / {formatNumNe(Math.round(g.japaCountKaliyuga * 0.1))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeCategory === 'yogini' ? (
        <div className="space-y-4">
          {/* 8 Yogini Selector Grid (मङ्गलादेखि सङ्कटासम्म) */}
          <div className="bg-gradient-to-b from-amber-950/90 via-stone-950/90 to-amber-950/90 rounded-2xl border-2 border-amber-700/60 p-3.5 sm:p-4 space-y-3 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-amber-800/50 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs sm:text-sm font-bold text-amber-200 font-serif">
                  {lang === 'ne'
                    ? 'योगिनीहरूको तान्त्रिक मन्त्र र चक्र (मं. देखि वि. सम्म — ९ योगिनी)'
                    : 'Yogini Tantric Mantras & Cycle (Mangala to Vikata)'}
                </h2>
              </div>
              <span className="text-[10px] text-amber-300/85">
                {lang === 'ne'
                  ? 'योगिनीमा क्लिक गरी तान्त्रिक मन्त्र र जप हेर्नुहोस्'
                  : 'Select a Yogini for Tantric Mantra & Dasha Shanti Japa'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {YOGINI_MANTRAS.map((y) => {
                const isSelected = y.id === selectedYoginiId;
                const target =
                  japaMode === 'kaliyuga' ? y.japaCountKaliyuga : y.japaCountMool;
                return (
                  <button
                    key={y.id}
                    type="button"
                    onClick={() => setSelectedYoginiId(y.id)}
                    aria-pressed={isSelected}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/50 shadow-lg'
                        : 'bg-amber-950/60 border-amber-800/60 hover:border-amber-600 hover:bg-amber-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base">{y.symbol}</span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                          y.isAuspicious
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                            : 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                        }`}
                      >
                        {y.natureNe}
                      </span>
                    </div>
                    <div>
                      <div className="font-serif font-bold text-xs sm:text-sm text-amber-100">
                        {y.shortCodeNe} {y.nameNe}
                      </div>
                      <div className="text-[10px] text-amber-300/85">
                        स्वामी: {y.rulerNe} • {y.years > 0 ? `${toDevanagariDigits(y.years)} वर्ष` : 'नवम शक्ति'}
                      </div>
                    </div>
                    <div className="pt-1 border-t border-amber-800/40 flex items-center justify-between text-[10px]">
                      <span className="text-amber-300 font-semibold">
                        जप: {formatNumNe(target)}
                      </span>
                      {isSelected && (
                        <span className="bg-amber-500 text-amber-950 px-1.5 py-0.5 rounded font-bold text-[9px]">
                          चयनित
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Yogini Detail Card */}
          <div className="bg-gradient-to-br from-amber-950/95 via-stone-900/90 to-amber-950/95 rounded-2xl border-2 border-amber-600/60 p-4 sm:p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-800/60 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl shrink-0">
                  {selectedYogini.symbol}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold font-serif text-amber-100">
                    {selectedYogini.shortCodeNe} {selectedYogini.nameNe} तान्त्रिक मन्त्र एवं जप
                  </h2>
                  <p className="text-[11px] text-amber-300/85">
                    स्वामी ग्रह: {selectedYogini.rulerNe} • {selectedYogini.years > 0 ? `अवधि: ${toDevanagariDigits(selectedYogini.years)} वर्ष` : 'नवम विशेष तान्त्रिक योगिनी'} • देवी: {selectedYogini.deityNe}
                  </p>
                </div>
              </div>

              {/* Mool vs Kaliyuga 4x Toggle */}
              <div className="flex items-center gap-1.5 bg-stone-950/80 p-1 rounded-xl border border-amber-800/60 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setJapaMode('mool')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    japaMode === 'mool'
                      ? 'bg-amber-500 text-amber-950'
                      : 'text-amber-200 hover:bg-amber-900/40'
                  }`}
                >
                  मूल संख्या ({formatNumNe(selectedYogini.japaCountMool)})
                </button>
                <button
                  type="button"
                  onClick={() => setJapaMode('kaliyuga')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    japaMode === 'kaliyuga'
                      ? 'bg-amber-500 text-amber-950'
                      : 'text-amber-200 hover:bg-amber-900/40'
                  }`}
                >
                  कलियुग ४ गुणा ({formatNumNe(selectedYogini.japaCountKaliyuga)})
                </button>
              </div>
            </div>

            {/* Yogini Mantras */}
            <div className="space-y-3">
              <div className="bg-amber-900/35 rounded-xl border border-amber-600/60 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>१. योगिनी तान्त्रिक मन्त्र (Yogini Tantric Mantra):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('yog_beej', selectedYogini.beejMantra)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/70 hover:bg-amber-950 border border-amber-700/60 text-[10px] text-amber-200 cursor-pointer"
                  >
                    {copiedId === 'yog_beej' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'yog_beej' ? 'कपि भयो' : 'कपि'}</span>
                  </button>
                </div>
                <p className="text-sm sm:text-base font-serif font-bold text-amber-100 leading-relaxed">
                  {selectedYogini.beejMantra}
                </p>
              </div>

              <div className="bg-amber-900/25 rounded-xl border border-amber-700/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span>२. लघु बीज मन्त्र (Short Beej Mantra):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('yog_sadhana', selectedYogini.tantrikSadhanaMantra)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/70 hover:bg-amber-950 border border-amber-700/60 text-[10px] text-amber-200 cursor-pointer"
                  >
                    {copiedId === 'yog_sadhana' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'yog_sadhana' ? 'कपि भयो' : 'कपि'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-serif text-amber-100 leading-loose">
                  {selectedYogini.tantrikSadhanaMantra}
                </p>
              </div>

              <div className="bg-amber-950/60 rounded-xl border border-amber-800/60 p-3.5 space-y-1.5">
                <span className="text-xs font-bold text-amber-300 block">
                  ३. योगिनी ध्यान एवं स्तुति श्लोक (Dhyana & Shanti Stuti):
                </span>
                <p className="text-xs sm:text-sm font-serif text-amber-200 italic leading-relaxed">
                  {selectedYogini.dhyanaShloka}
                </p>
              </div>
            </div>

            {/* Yogini Japa & Dashansh Havan Plan */}
            <div className="bg-stone-950/80 rounded-xl border border-amber-700/60 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>योगिनी दशा शान्ति जप र दशांश विधान गणना</span>
                </h3>
                <div className="flex items-center gap-1.5 text-xs">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-200">अवधि (दिन):</span>
                  <select
                    value={planDays}
                    onChange={(e) => setPlanDays(Number(e.target.value))}
                    className="bg-amber-950 border border-amber-700/60 rounded-lg px-2 py-1 text-amber-100 text-xs focus:outline-none cursor-pointer"
                  >
                    <option value={1}>१ दिन</option>
                    <option value={7}>७ दिन</option>
                    <option value={11}>११ दिन</option>
                    <option value={21}>२१ दिन</option>
                    <option value={40}>४० दिन</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">कुल जप संख्या</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(yoginiJapaPlan.targetJapa)}</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">कुल माला (१०८)</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(yoginiJapaPlan.totalMalas)} माला</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">दशांश हवन (१०%)</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(yoginiJapaPlan.havanCount)} आहुति</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">तर्पण</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(yoginiJapaPlan.tarpanCount)}</strong>
                </div>
                <div className="bg-amber-900/40 p-2.5 rounded-lg border border-amber-700/50">
                  <span className="text-[10px] text-amber-400 block">मार्जन</span>
                  <strong className="text-sm text-amber-100">{formatNumNe(yoginiJapaPlan.marjanCount)}</strong>
                </div>
                <div className="bg-emerald-950/60 p-2.5 rounded-lg border border-emerald-700/60">
                  <span className="text-[10px] text-emerald-300 block">दैनिक ({formatNumNe(yoginiJapaPlan.days)} दिन)</span>
                  <strong className="text-sm text-emerald-100">
                    {formatNumNe(yoginiJapaPlan.dailyMalas)} माला ({formatNumNe(yoginiJapaPlan.dailyJapa)})
                  </strong>
                </div>
              </div>
            </div>

            {/* Interactive Live Yogini Japa Counter */}
            <div className="bg-amber-900/30 rounded-xl border border-amber-600/50 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-amber-300">
                    प्रत्यक्ष योगिनी जप काउन्टर ({selectedYogini.nameNe})
                  </h3>
                  <p className="text-[11px] text-amber-200/85">
                    जप गरिएको: <strong>{formatNumNe(currentYoginiCount)}</strong> / {formatNumNe(yoginiJapaPlan.targetJapa)} ({formatNumNe(yoginiProgressPct)}%) •{' '}
                    पूरा माला: <strong>{formatNumNe(completedYoginiMalas)}</strong> (हालको माला: {formatNumNe(currentYoginiBeadInMala)}/१०८)
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => updateYoginiCount(-1)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-700/60 text-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                    <span>१</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateYoginiCount(1)}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+१ जप</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateYoginiCount(108)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+१ माला (१०८)</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetYoginiCount}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    title="शून्य गर्नुहोस्"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>रिसेट</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openDigitalMalaFor(yoginiStorageKey)}
                    className="px-3 py-1.5 rounded-lg bg-amber-950 hover:bg-amber-800 border border-amber-500/70 text-amber-200 text-xs font-bold inline-flex items-center gap-1 shadow cursor-pointer"
                  >
                    <span>📿</span>
                    <span>डिजिटल मालामा जप</span>
                  </button>
                </div>
              </div>

              <div className="w-full h-2.5 bg-stone-950 rounded-full overflow-hidden border border-amber-800/60">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${yoginiProgressPct}%` }}
                />
              </div>
            </div>

            {/* Yogini Phal, Day/Direction & Dana Remedy */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-800/50 flex items-start gap-2">
                <Compass className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-amber-400 block font-bold">शुभ बार र दिशा</span>
                  <p className="text-amber-100">{selectedYogini.dayNe} • {selectedYogini.directionNe}</p>
                </div>
              </div>
              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-800/50 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-amber-400 block font-bold">दशा फल एवं शान्ति लाभ</span>
                  <p className="text-amber-100">{selectedYogini.phalSummaryNe}</p>
                </div>
              </div>
              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-800/50 flex items-start gap-2">
                <Gift className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-amber-400 block font-bold">दान एवं शान्ति उपाय</span>
                  <p className="text-amber-100">{selectedYogini.danaRemedyNe}</p>
                </div>
              </div>
            </div>
          </div>

          {/* All 9 Yoginis Reference Table */}
          {!compact && (
            <div className="bg-amber-950/70 rounded-2xl border border-amber-800/60 p-4 space-y-2.5 overflow-x-auto">
              <h3 className="text-xs font-bold text-amber-300">
                योगिनीहरूको तान्त्रिक मन्त्र र जप संख्या सारिणी (मं. देखि वि. सम्म):
              </h3>
              <table className="w-full text-xs text-left border-collapse min-w-[620px]">
                <thead>
                  <tr className="border-b border-amber-800/60 text-amber-300">
                    <th className="py-2 pr-3">योगिनी (स्वामी)</th>
                    <th className="py-2 pr-3">अवधि</th>
                    <th className="py-2 pr-3">तान्त्रिक मन्त्र</th>
                    <th className="py-2 pr-3">मूल जप</th>
                    <th className="py-2 pr-3">कलियुग (४ गुणा)</th>
                    <th className="py-2">दशांश हवन</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/40 text-amber-100">
                  {YOGINI_MANTRAS.map((y) => (
                    <tr
                      key={y.id}
                      onClick={() => setSelectedYoginiId(y.id)}
                      className={`cursor-pointer transition-colors ${
                        y.id === selectedYoginiId ? 'bg-amber-900/40' : 'hover:bg-amber-900/20'
                      }`}
                    >
                      <td className="py-2 pr-3 font-bold whitespace-nowrap">
                        {y.shortCodeNe} {y.nameNe} ({y.rulerNe})
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {y.years > 0 ? `${toDevanagariDigits(y.years)} वर्ष` : 'तान्त्रिक'}
                      </td>
                      <td className="py-2 pr-3 font-serif">{y.beejMantra}</td>
                      <td className="py-2 pr-3 font-semibold">{formatNumNe(y.japaCountMool)}</td>
                      <td className="py-2 pr-3 font-semibold text-amber-300">
                        {formatNumNe(y.japaCountKaliyuga)}
                      </td>
                      <td className="py-2">
                        {formatNumNe(Math.round(y.japaCountMool * 0.1))} /{' '}
                        {formatNumNe(Math.round(y.japaCountKaliyuga * 0.1))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeCategory === 'mala' ? (
        <DigitalMala
          lang={lang}
          options={malaOptions}
          selectedOptionKey={selectedMalaKey}
          onSelectOptionKey={setSelectedMalaKey}
          countsByKey={japaCounts}
          onChangeCount={setJapaCountByKey}
        />
      ) : (
        <div className="space-y-3">
          {GENERAL_MAHAMANTRAS.map((item, idx) => {
            const mahaKey = `maha_${item.id}`;
            const mahaCount = japaCounts[mahaKey] || 0;
            return (
              <div
                key={item.id}
                className="bg-amber-950/80 rounded-2xl border border-amber-700/60 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-bold text-sm text-amber-300">
                    {toDevanagariDigits(idx + 1)}. {item.titleNe}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openDigitalMalaFor(mahaKey)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 text-[11px] font-bold cursor-pointer shadow"
                    >
                      <span>📿</span>
                      <span>डिजिटल माला ({formatNumNe(mahaCount)})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.mantra)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-900/60 hover:bg-amber-800 border border-amber-700/60 text-[11px] text-amber-200 cursor-pointer"
                    >
                      {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === item.id ? 'कपि भयो' : 'कपि'}</span>
                    </button>
                  </div>
                </div>
                <p className="font-serif text-sm sm:text-base text-amber-100 leading-loose">
                  {item.mantra}
                </p>
                <p className="text-xs text-emerald-300 font-semibold">
                  जप संख्या: {item.japaNe}
                </p>
                <p className="text-xs text-amber-200/85">{item.benefitNe}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface MantraSectionProps {
  lang: Language;
}

export const MantraSection: React.FC<MantraSectionProps> = ({ lang }) => {
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      <div className="bg-gradient-to-r from-amber-950/90 via-red-950/60 to-amber-950/90 rounded-2xl border-2 border-amber-600/60 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-900/50 border border-red-600/50 flex items-center justify-center font-serif font-bold text-2xl text-amber-300 shrink-0">
            ॐ
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif text-amber-100">
              {lang === 'ne'
                ? 'नवग्रह एवं योगिनी तान्त्रिक/वैदिक मन्त्र र डिजिटल जप माला'
                : 'Navagraha & Yogini Mantras with Digital Mala (108)'}
            </h1>
            <p className="text-xs text-amber-300/85 mt-1">
              {lang === 'ne'
                ? 'सूर्य–केतु नवग्रह र मङ्गला–विकटा योगिनीको तान्त्रिक/वैदिक मन्त्र, जप संख्या, दशांश हवन तथा १०८ दाना डिजिटल जप माला।'
                : 'Tantric & Vedic mantras for 9 Grahas & Yoginis, Dashansh Havan calculations, and 108-bead Digital Japa Mala.'}
            </p>
          </div>
        </div>
      </div>

      <MantraExplorer lang={lang} />
    </div>
  );
};
