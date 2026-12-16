import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Play,
  Pause,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language } from '../../types';
import {
  BEADS_PER_MALA,
  computeDigitalMalaState,
  MALA_MATERIALS,
  MalaMaterialId,
  playMalaFeedbackSound,
  stepDigitalMala,
} from '../../utils/digitalMala';
import { toDevanagariDigits } from '../../utils/panchang';

export interface DigitalMalaOption {
  key: string;
  labelNe: string;
  labelEn: string;
  mantraText: string;
  defaultTarget: number;
  suggestedMaterial?: MalaMaterialId;
}

interface DigitalMalaProps {
  lang: Language;
  options: DigitalMalaOption[];
  selectedOptionKey: string;
  onSelectOptionKey: (key: string) => void;
  countsByKey: Record<string, number>;
  onChangeCount: (key: string, nextCount: number) => void;
}

function formatNumNe(val: number): string {
  return toDevanagariDigits(val.toLocaleString('en-IN'));
}

export const DigitalMala: React.FC<DigitalMalaProps> = ({
  lang,
  options,
  selectedOptionKey,
  onSelectOptionKey,
  countsByKey,
  onChangeCount,
}) => {
  const activeOption = useMemo(
    () => options.find((o) => o.key === selectedOptionKey) || options[0],
    [options, selectedOptionKey]
  );

  const [materialId, setMaterialId] = useState<MalaMaterialId>(
    activeOption?.suggestedMaterial || 'rudraksha'
  );
  const [customTarget, setCustomTarget] = useState<number>(
    activeOption?.defaultTarget || BEADS_PER_MALA
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [autoChantSec, setAutoChantSec] = useState<number>(0); // 0 = off, 2/3/5 sec
  const [malaBannerVisible, setMalaBannerVisible] = useState<boolean>(false);

  // Sync suggested material & target when switching mantra preset
  useEffect(() => {
    if (activeOption?.suggestedMaterial) {
      setMaterialId(activeOption.suggestedMaterial);
    }
    if (activeOption?.defaultTarget) {
      setCustomTarget(activeOption.defaultTarget);
    }
  }, [activeOption?.key, activeOption?.suggestedMaterial, activeOption?.defaultTarget]);

  const material = useMemo(
    () => MALA_MATERIALS.find((m) => m.id === materialId) || MALA_MATERIALS[0],
    [materialId]
  );

  const currentCount = countsByKey[activeOption.key] || 0;
  const malaState = useMemo(
    () => computeDigitalMalaState(currentCount, customTarget),
    [currentCount, customTarget]
  );

  const handleStep = useCallback(
    (delta: number) => {
      const result = stepDigitalMala(currentCount, delta);
      onChangeCount(activeOption.key, result.nextCount);

      if (result.completedNewMala) {
        if (soundEnabled) playMalaFeedbackSound('malaComplete');
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          try {
            navigator.vibrate([40, 40, 80]);
          } catch {
            // ignore
          }
        }
        setMalaBannerVisible(true);
        setTimeout(() => setMalaBannerVisible(false), 3200);
      } else if (delta > 0) {
        if (soundEnabled) playMalaFeedbackSound('bead');
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          try {
            navigator.vibrate(15);
          } catch {
            // ignore
          }
        }
      }
    },
    [currentCount, activeOption.key, onChangeCount, soundEnabled]
  );

  // Auto-chant rhythm interval
  useEffect(() => {
    if (autoChantSec <= 0) return;
    const timer = window.setInterval(() => {
      handleStep(1);
    }, autoChantSec * 1000);
    return () => window.clearInterval(timer);
  }, [autoChantSec, handleStep]);

  // Precompute 108 circular bead coordinates around (160, 160), Sumeru at top (-90 deg)
  const beadPositions = useMemo(() => {
    const cx = 160;
    const cy = 160;
    const radius = 128;
    const items: Array<{ index: number; x: number; y: number }> = [];

    for (let i = 0; i < BEADS_PER_MALA; i++) {
      // Leave small gap around Sumeru at -90 deg (top)
      const angleDeg = -84 + (i / (BEADS_PER_MALA - 1)) * 348;
      const rad = (angleDeg * Math.PI) / 180;
      items.push({
        index: i + 1,
        x: cx + Math.cos(rad) * radius,
        y: cy + Math.sin(rad) * radius,
      });
    }
    return items;
  }, []);

  return (
    <div className="space-y-4">
      {/* Selector Row: Active Mantra & Mala Type */}
      <div className="bg-gradient-to-b from-amber-950/90 via-stone-950/90 to-amber-950/90 rounded-2xl border-2 border-amber-700/60 p-4 space-y-3 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-800/50 pb-2.5">
          <div>
            <h2 className="text-sm sm:text-base font-bold font-serif text-amber-100 flex items-center gap-2">
              <span>📿</span>
              <span>
                {lang === 'ne'
                  ? 'डिजिटल जप माला (१०८ दाना + सुमेरु मणि)'
                  : 'Digital Japa Mala (108 Beads + Sumeru)'}
              </span>
            </h2>
            <p className="text-[11px] text-amber-300/80">
              {lang === 'ne'
                ? 'मन्त्र र माला छान्नुहोस्, तलको दाना वा ठूलो बटनमा ट्याप गरी जप गर्नुहोस् (१०८ पूरा भएपछि सुमेरुबाट स्वतः अर्को माला सुरु हुन्छ)'
                : 'Select your Mantra & Mala beads, tap to chant 108 beads with Sumeru turnaround'}
            </p>
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer self-start sm:self-center ${
              soundEnabled
                ? 'bg-emerald-950/70 border-emerald-600/60 text-emerald-200'
                : 'bg-stone-900 border-amber-800/50 text-amber-300/70'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'ध्वनि अन' : 'ध्वनि अफ'}</span>
          </button>
        </div>

        {/* Mantra Preset & Target Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] text-amber-300 font-bold block">
              १. जप गर्ने मन्त्र छान्नुहोस्:
            </label>
            <select
              value={activeOption.key}
              onChange={(e) => {
                setAutoChantSec(0);
                onSelectOptionKey(e.target.value);
              }}
              className="w-full bg-amber-950 border border-amber-700/70 rounded-xl px-3 py-2 text-amber-100 text-xs focus:outline-none cursor-pointer"
            >
              {options.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {lang === 'ne' ? opt.labelNe : opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-amber-300 font-bold block">
              २. मालाको संकल्प लक्ष्य (Target):
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { label: '१ माला (१०८)', value: 108 },
                { label: '१० माला (१,०८०)', value: 1080 },
                { label: 'शास्त्रीय मूल', value: activeOption.defaultTarget },
                { label: 'कलियुग ४×', value: activeOption.defaultTarget * 4 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCustomTarget(preset.value)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    customTarget === preset.value
                      ? 'bg-amber-500 text-amber-950 border-amber-400'
                      : 'bg-amber-950/70 text-amber-200 border-amber-800/60 hover:bg-amber-900/50'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mala Bead Material Selector */}
        <div className="space-y-1.5">
          <span className="text-[11px] text-amber-300 font-bold block">
            ३. मालाको प्रकार (रुद्राक्ष, स्फटिक, रक्तचन्दन, तुलसी, हल्दी):
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {MALA_MATERIALS.map((mat) => {
              const isActive = mat.id === material.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setMaterialId(mat.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500/20 border-amber-400 text-amber-100 ring-1 ring-amber-400/50'
                      : 'bg-amber-950/60 border-amber-800/60 text-amber-300/85 hover:bg-amber-900/40'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                    style={{ backgroundColor: mat.beadColor }}
                  />
                  <span>{mat.nameNe}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-amber-300/75">
            उपयुक्तता: {material.suitableNe}
          </p>
        </div>
      </div>

      {/* Interactive 108-Bead Circular Digital Mala & Controls */}
      <div className="bg-gradient-to-br from-amber-950/95 via-stone-900/95 to-amber-950/95 rounded-2xl border-2 border-amber-600/60 p-4 sm:p-6 shadow-2xl space-y-5">
        {/* Active Mantra Banner */}
        <div className="bg-amber-900/35 border border-amber-600/50 rounded-xl p-3 text-center space-y-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300 block">
            {lang === 'ne' ? activeOption.labelNe : activeOption.labelEn}
          </span>
          <p className="font-serif font-bold text-base sm:text-lg text-amber-100 leading-relaxed">
            {activeOption.mantraText}
          </p>
        </div>

        {/* Completion Alert Banner */}
        {malaBannerVisible && (
          <div className="bg-emerald-950/90 border border-emerald-500/70 rounded-xl px-4 py-2.5 text-center text-xs font-bold text-emerald-200 flex items-center justify-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              १०८ दाना (१ माला) पूर्ण भयो! सुमेरु मणि वन्दना गरी माला फर्काउनुहोस्। (पूरा माला:{' '}
              {formatNumNe(malaState.completedMalas)})
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: 108-Bead Interactive SVG Mala Ring */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label={lang === 'ne' ? 'जप दाना थिच्नुहोस् (+१)' : 'Tap to advance 1 Mala bead'}
              className="relative group cursor-pointer focus:outline-none select-none active:scale-[0.98] transition-transform"
            >
              <svg viewBox="0 0 320 320" className="w-64 h-64 sm:w-80 sm:h-80 drop-shadow-xl">
                {/* Inner Guide Thread */}
                <circle
                  cx="160"
                  cy="160"
                  r="128"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  opacity="0.7"
                />

                {/* Top Sumeru / Guru Bead + Tassel */}
                <line x1="160" y1="8" x2="160" y2="24" stroke="#f59e0b" strokeWidth="2.5" />
                <polygon points="154,6 166,6 160,15" fill="#dc2626" />
                <circle
                  cx="160"
                  cy="28"
                  r="9"
                  fill={malaState.justCompletedMala ? '#22c55e' : material.sumeruColor}
                  stroke="#f59e0b"
                  strokeWidth="2"
                />
                <text
                  x="160"
                  y="31"
                  textAnchor="middle"
                  fill="#451a03"
                  fontSize="8"
                  fontWeight="bold"
                >
                  ॐ
                </text>

                {/* 108 Tactile Beads */}
                {beadPositions.map((b) => {
                  const isDone = b.index <= malaState.displayBeadsLit;
                  const isCurrent =
                    b.index === malaState.displayBeadsLit && malaState.displayBeadsLit > 0;
                  return (
                    <circle
                      key={b.index}
                      cx={b.x}
                      cy={b.y}
                      r={isCurrent ? 5.2 : 3.4}
                      fill={
                        isCurrent
                          ? material.activeGlow
                          : isDone
                            ? material.doneColor
                            : material.beadColor
                      }
                      stroke={isCurrent ? '#fef08a' : material.beadStroke}
                      strokeWidth={isCurrent ? 1.5 : 0.8}
                      opacity={isDone ? 1 : 0.65}
                    />
                  );
                })}

                {/* Center Tap Hub */}
                <circle
                  cx="160"
                  cy="160"
                  r="78"
                  fill="#1c1209"
                  stroke="#d97706"
                  strokeWidth="2"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="70"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1"
                  strokeOpacity="0.4"
                />
                <text
                  x="160"
                  y="132"
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="12"
                  fontWeight="bold"
                >
                  हालको माला दाना
                </text>
                <text
                  x="160"
                  y="168"
                  textAnchor="middle"
                  fill="#fef3c7"
                  fontSize="30"
                  fontWeight="bold"
                  fontFamily="serif"
                >
                  {formatNumNe(malaState.displayBeadsLit)} / १०८
                </text>
                <text
                  x="160"
                  y="194"
                  textAnchor="middle"
                  fill="#34d399"
                  fontSize="12"
                  fontWeight="bold"
                >
                  पूरा माला: {formatNumNe(malaState.completedMalas)}
                </text>
                <text
                  x="160"
                  y="214"
                  textAnchor="middle"
                  fill="#fcd34d"
                  fontSize="10"
                  opacity="0.85"
                >
                  (ट्याप गरी +१ जप)
                </text>
              </svg>
            </button>
          </div>

          {/* Right: Live Counters, Tactile Buttons & Auto-Japa Timer */}
          <div className="lg:col-span-6 space-y-4">
            {/* 4 Key Stat Cards */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-amber-900/40 p-3 rounded-xl border border-amber-700/50">
                <span className="text-[10px] text-amber-400 block">कुल जप संख्या</span>
                <strong className="text-lg text-amber-100 font-bold">
                  {formatNumNe(malaState.totalCount)}
                </strong>
                <span className="text-[10px] text-amber-300/80 block">
                  लक्ष्य: {formatNumNe(malaState.targetJapa)} ({formatNumNe(malaState.progressPct)}%)
                </span>
              </div>

              <div className="bg-emerald-950/60 p-3 rounded-xl border border-emerald-700/60">
                <span className="text-[10px] text-emerald-300 block">पूरा भएको माला</span>
                <strong className="text-lg text-emerald-100 font-bold">
                  {formatNumNe(malaState.completedMalas)} / {formatNumNe(malaState.targetMalas)}
                </strong>
                <span className="text-[10px] text-emerald-200/80 block">
                  हालको मालामा बाँकी: {formatNumNe(malaState.remainingInCurrentMala)} दाना
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-amber-200">
                <span>संकल्प प्रगति</span>
                <span className="font-bold">
                  {malaState.isTargetReached
                    ? '✅ संकल्प लक्ष्य पूर्ण!'
                    : `बाँकी जप: ${formatNumNe(malaState.remainingToTarget)}`}
                </span>
              </div>
              <div className="w-full h-3 bg-stone-950 rounded-full overflow-hidden border border-amber-800/60">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${malaState.progressPct}%` }}
                />
              </div>
            </div>

            {/* Primary Large Tap Action Button */}
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-amber-950 font-serif font-extrabold text-base sm:text-lg shadow-xl border-2 border-amber-200/70 flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>ॐ जप दाना सार्नुहोस् (+१)</span>
            </button>

            {/* Quick Adjustment Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="flex-1 min-w-[85px] py-2 px-3 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-700/60 text-amber-200 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>१ घटाउनुहोस्</span>
              </button>
              <button
                type="button"
                onClick={() => handleStep(BEADS_PER_MALA)}
                className="flex-1 min-w-[110px] py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+१ माला (१०८)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoChantSec(0);
                  onChangeCount(activeOption.key, 0);
                }}
                className="py-2 px-3 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                title="जप शून्य गर्नुहोस्"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>रिसेट</span>
              </button>
            </div>

            {/* Auto-Japa Rhythm Selector */}
            <div className="bg-amber-950/70 border border-amber-800/60 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-amber-200 font-semibold">
                {autoChantSec > 0 ? (
                  <Pause className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>स्वचालित माला गति (Auto-Bead):</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: 'बन्द', sec: 0 },
                  { label: '२ सेकेन्ड', sec: 2 },
                  { label: '३ सेकेन्ड', sec: 3 },
                  { label: '५ सेकेन्ड', sec: 5 },
                ].map((opt) => (
                  <button
                    key={opt.sec}
                    type="button"
                    onClick={() => setAutoChantSec(opt.sec)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-all ${
                      autoChantSec === opt.sec
                        ? 'bg-emerald-600 text-white border-emerald-400'
                        : 'bg-amber-900/50 text-amber-200 border-amber-800/60 hover:bg-amber-800/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
