import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Clock, Globe, MapPin, RefreshCw, Sparkles } from 'lucide-react';
import { Language } from '../../types';
import {
  convertTimeBetweenZones,
  NEPAL_STD_TZ_HOURS,
  PanchangDetail,
  toDevanagariDigits,
} from '../../utils/panchang';

interface NstSyncPanelProps {
  p: PanchangDetail;
  selectedDate: Date;
  lang: Language;
  detectedIanaTz?: string | null;
  onAutoSync: () => void;
  onResetToNepal: () => void;
}

export const NstSyncPanel: React.FC<NstSyncPanelProps> = ({
  p,
  selectedDate,
  lang,
  detectedIanaTz,
  onAutoSync,
  onResetToNepal,
}) => {
  const [nstInputTime, setNstInputTime] = useState<string>('07:15');
  const sync = p.nstSync;

  const convertedCustomTime = useMemo(() => {
    const [hStr = '7', mStr = '15'] = nstInputTime.split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    const totalMins = Number.isNaN(h) || Number.isNaN(m) ? 435 : h * 60 + m;
    return convertTimeBetweenZones(
      totalMins,
      NEPAL_STD_TZ_HOURS,
      sync.localTzHours,
      selectedDate
    );
  }, [nstInputTime, sync.localTzHours, selectedDate]);

  const rows = [
    {
      labelNe: '🌅 सूर्योदय (Sunrise)',
      labelEn: '🌅 Sunrise',
      localVal: p.sunrise,
      nstVal: sync.sunriseNst,
    },
    {
      labelNe: '🌇 सूर्यास्त (Sunset)',
      labelEn: '🌇 Sunset',
      localVal: p.sunset,
      nstVal: sync.sunsetNst,
    },
    {
      labelNe: '🌙 तिथि समाप्ति (Tithi End)',
      labelEn: '🌙 Tithi End',
      localVal: p.tithiEndApprox,
      nstVal: sync.tithiEndNst,
    },
    {
      labelNe: '⭐ नक्षत्र समाप्ति (Nakshatra End)',
      labelEn: '⭐ Nakshatra End',
      localVal: p.nakshatraEndApprox,
      nstVal: sync.nakshatraEndNst,
    },
    {
      labelNe: '✨ अभिजित् मुहूर्त (Abhijit)',
      labelEn: '✨ Abhijit Muhurat',
      localVal: p.abhijitMuhurat.replace(/\s*\([^)]*\)/g, ''),
      nstVal: sync.abhijitNst,
    },
    {
      labelNe: '⚠️ राहु काल (Rahu Kaal)',
      labelEn: '⚠️ Rahu Kaal',
      localVal: p.rahuKaal.replace(/\s*\([^)]*\)/g, ''),
      nstVal: sync.rahuKaalNst,
    },
  ];

  return (
    <div className="bg-gradient-to-br from-emerald-950/60 via-amber-950/80 to-stone-950 p-4 sm:p-5 rounded-xl border border-emerald-600/50 space-y-4 shadow-lg">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-emerald-800/60 pb-3">
        <div className="space-y-1">
          <h3 className="text-xs sm:text-sm font-bold text-emerald-300 font-serif flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {lang === 'ne'
                ? 'अन्तर्राष्ट्रिय समय र नेपाल मानक समय (NST +०५:४५) सिंक'
                : 'International Timezone ↔ Nepal Standard Time (NST +05:45) Sync'}
            </span>
          </h3>
          <p className="text-[11px] text-amber-200/85">
            {lang === 'ne'
              ? `सक्रिय स्थान: ${p.locationNameNe} (${sync.localUtcLabel}) • ${sync.diffLabelNe}`
              : `Active Location: ${p.locationNameNe} (${sync.localUtcLabel}) • ${sync.diffLabelEn}`}
            {detectedIanaTz ? ` • ${detectedIanaTz}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAutoSync}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700/40 hover:bg-emerald-700/60 border border-emerald-500/60 text-emerald-100 text-[11px] font-bold transition-all active:scale-95 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-300" />
            <span>
              {lang === 'ne' ? 'मेरो समय अटो-सिंक गर्नुहोस्' : 'Auto-Sync My Device'}
            </span>
          </button>

          {sync.isAbroad && (
            <button
              type="button"
              onClick={onResetToNepal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-900/60 hover:bg-amber-800/80 border border-amber-600/60 text-amber-100 text-[11px] font-bold transition-all active:scale-95 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              <span>{lang === 'ne' ? 'नेपाल (काठमाडौं) फर्कनुहोस्' : 'Reset to Nepal (NST)'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sunrise Tithi Comparison & Ritual Sync Guidance */}
      <div
        className={`p-3 rounded-xl border text-xs space-y-1.5 ${
          sync.sunriseTithiMatchesNepal
            ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-100'
            : 'bg-amber-900/50 border-amber-500/70 text-amber-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {sync.sunriseTithiMatchesNepal
                ? lang === 'ne'
                  ? `सूर्योदय तिथि नेपालसँग समान: ${sync.nepalSunriseTithi}`
                  : `Sunrise Tithi matches Nepal: ${sync.nepalSunriseTithi}`
                : lang === 'ne'
                  ? `स्थानीय सूर्योदय: ${p.tithi} | नेपाल सूर्योदय: ${sync.nepalSunriseTithi}`
                  : `Local Sunrise: ${p.tithi} | Nepal Sunrise: ${sync.nepalSunriseTithi}`}
            </span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-black/30 border border-white/10 font-mono">
            {sync.localUtcLabel} ↔ {sync.nstUtcLabel}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed opacity-90">
          {lang === 'ne' ? sync.ritualSyncNoteNe : sync.ritualSyncNoteEn}
        </p>
      </div>

      {/* Side-by-Side Comparison Table (Local vs Nepal NST) */}
      <div className="overflow-x-auto rounded-xl border border-amber-800/60 bg-amber-950/70">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-amber-900/60 text-amber-300 border-b border-amber-800/70 text-[11px]">
              <th className="py-2 px-3 font-bold">
                {lang === 'ne' ? 'कर्म / मुहूर्त' : 'Ritual / Limb'}
              </th>
              <th className="py-2 px-3 font-bold">
                {lang === 'ne'
                  ? `स्थानीय समय (${sync.localUtcLabel})`
                  : `Local Time (${sync.localUtcLabel})`}
              </th>
              <th className="py-2 px-3 font-bold">
                {lang === 'ne'
                  ? 'नेपाल मानक समय (NST +०५:४५)'
                  : 'Nepal Standard Time (NST +05:45)'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-800/40">
            {rows.map((row) => (
              <tr key={row.labelEn} className="hover:bg-amber-900/25">
                <td className="py-2 px-3 text-amber-200 font-medium">
                  {lang === 'ne' ? row.labelNe : row.labelEn}
                </td>
                <td className="py-2 px-3 text-emerald-200 font-bold font-mono">
                  {row.localVal}
                </td>
                <td className="py-2 px-3 text-amber-300 font-semibold font-mono">
                  {row.nstVal}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Interactive Nepal Patro Time -> Local Time Converter */}
      <div className="bg-amber-900/35 p-3.5 rounded-xl border border-amber-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-bold text-amber-200 flex items-center gap-1.5">
            <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {lang === 'ne'
                ? 'नेपाल पात्रो समय → स्थानीय समय रूपान्तरक'
                : 'Nepal Patro (NST) → Local Time Converter'}
            </span>
          </div>
          <p className="text-[11px] text-amber-300/80">
            {lang === 'ne'
              ? 'नेपाली पात्रोमा लेखिएको पूजा, श्राद्ध वा साईत समय (NST) छान्नुहोस्:'
              : 'Enter any Puja/Vrata/Sait time written in Nepal Standard Time (NST):'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <label className="flex items-center gap-1.5 bg-amber-950/90 border border-amber-700/70 rounded-lg px-2.5 py-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px] text-amber-300 font-semibold">NST:</span>
            <input
              type="time"
              value={nstInputTime}
              onChange={(e) => setNstInputTime(e.target.value || '07:15')}
              aria-label={lang === 'ne' ? 'नेपाल मानक समय (NST)' : 'Nepal Standard Time (NST)'}
              className="bg-transparent text-amber-100 font-mono text-xs focus:outline-none cursor-pointer"
            />
          </label>

          <div className="bg-emerald-950/80 border border-emerald-600/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
            <span className="text-[11px] text-emerald-300">
              {lang === 'ne' ? 'स्थानीय समय:' : 'Local:'}
            </span>
            <strong className="text-emerald-100 font-mono text-sm">
              {lang === 'ne'
                ? convertedCustomTime.formattedNe
                : convertedCustomTime.formattedEn}
            </strong>
            <span className="text-[10px] text-emerald-300/80 font-mono">
              ({lang === 'ne'
                ? toDevanagariDigits(convertedCustomTime.targetDateIso)
                : convertedCustomTime.targetDateIso})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
