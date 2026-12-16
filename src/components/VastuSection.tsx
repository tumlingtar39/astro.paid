import React, { useMemo, useState } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Search,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { Language, VastuDirectionCode, VastuRoomType } from '../types';
import {
  analyzeVastuPlacement,
  VASTU_CATEGORIES,
  VASTU_COMPASS_GRID,
  VASTU_DIRECTIONS_MAP,
  VASTU_ROOMS,
  VastuRoomCategory,
} from '../utils/vastuEngine';

interface VastuSectionProps {
  lang: Language;
}

export const VastuSection: React.FC<VastuSectionProps> = ({ lang }) => {
  const isNe = lang === 'ne';
  const [selectedCategory, setSelectedCategory] = useState<'all' | VastuRoomCategory>('all');
  const [roomSearch, setRoomSearch] = useState<string>('');
  const [selectedRoom, setSelectedRoom] = useState<VastuRoomType>('entrance');
  const [selectedDirection, setSelectedDirection] = useState<VastuDirectionCode>('NE');

  const filteredRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return VASTU_ROOMS.filter((r) => {
      const catOk = selectedCategory === 'all' || r.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        r.labelNe.toLowerCase().includes(q) ||
        r.labelEn.toLowerCase().includes(q) ||
        r.descNe.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, roomSearch]);

  const currentRoomMeta = useMemo(
    () => VASTU_ROOMS.find((r) => r.id === selectedRoom) || VASTU_ROOMS[0],
    [selectedRoom]
  );

  const analysis = useMemo(
    () => analyzeVastuPlacement(selectedRoom, selectedDirection, lang),
    [selectedRoom, selectedDirection, lang]
  );

  const currentDirMeta = VASTU_DIRECTIONS_MAP[selectedDirection];

  const getZoneSuitability = (dirCode: VastuDirectionCode): 'favorable' | 'neutral' | 'unfavorable' => {
    if (analysis.idealDirectionCodes?.includes(dirCode)) return 'favorable';
    if (analysis.badDirectionCodes?.includes(dirCode)) return 'unfavorable';
    return 'neutral';
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900/60 via-amber-800/40 to-amber-900/60 p-4 sm:p-5 rounded-2xl border border-amber-700/60 shadow-lg text-center">
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-100 flex items-center justify-center gap-2">
          <Compass className="w-6 h-6 text-amber-400" />
          <span>
            {isNe
              ? 'सम्पूर्ण वैदिक वास्तु शास्त्र विश्लेषण'
              : 'Complete Vedic Vastu Shastra Analyzer'}
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-amber-200/85 mt-1 max-w-2xl mx-auto">
          {isNe
            ? 'मुख्य ढोका, पूजा, भान्छा, अध्ययन कक्ष, अतिथि कक्ष, ट्याङ्की (भूमिगत/छत/सेप्टिक), शौचालय, सिँढी लगायत १९ स्थानको दिशा शुभाशुभ फल र बिना-तोडफोड निवारण जान्नुहोस्।'
            : 'Analyze 19 residential spaces including overhead/underground/septic tanks, toilet, staircase, study room, and guest room with non-destructive Vedic remedies.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Room + Direction Selector */}
        <div className="lg:col-span-6 bg-amber-950/65 p-4 sm:p-5 rounded-2xl border border-amber-800/60 shadow-xl space-y-5">
          {/* Step 1: Room Selection with Category Tabs & Search */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="font-bold text-xs sm:text-sm text-amber-200">
                {isNe ? '१. कोठा वा निर्माण स्थान छान्नुहोस्:' : '1. Select Space / Utility:'}
              </label>
              <div className="relative w-full sm:w-52">
                <Search className="w-3.5 h-3.5 text-amber-400 absolute left-2.5 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  placeholder={isNe ? 'ट्याङ्की, सिँढी, अध्ययन...' : 'Search room/tank...'}
                  className="w-full bg-stone-950/80 border border-amber-700/60 rounded-xl pl-8 pr-3 py-1.5 text-xs text-amber-100 placeholder:text-amber-400/40 focus:border-amber-400 outline-none min-h-[36px]"
                />
              </div>
            </div>

            {/* Category Segmented Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {VASTU_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition min-h-[36px] cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-amber-500 text-stone-950 font-bold shadow'
                      : 'bg-amber-900/40 text-amber-200 border border-amber-800/50 hover:bg-amber-900/70'
                  }`}
                >
                  {isNe ? cat.labelNe : cat.labelEn}
                </button>
              ))}
            </div>

            {/* Rooms Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {filteredRooms.length > 0 ? (
                filteredRooms.map((r) => {
                  const isActive = selectedRoom === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRoom(r.id)}
                      className={`p-2.5 rounded-xl text-left border transition-all min-h-[54px] cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-stone-950 font-bold border-amber-300 shadow'
                          : 'bg-amber-900/35 text-amber-100 border-amber-800/55 hover:bg-amber-900/60'
                      }`}
                    >
                      <span className="block text-xs font-bold leading-snug">
                        {isNe ? r.labelNe : r.labelEn}
                      </span>
                      <span
                        className={`text-[10px] block mt-0.5 ${
                          isActive ? 'text-stone-900/80 font-medium' : 'text-amber-300/75'
                        }`}
                      >
                        {isNe ? r.descNe : r.descEn}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="col-span-2 text-center py-6 text-xs text-amber-300/70">
                  {isNe ? 'मिल्ने कोठा वा स्थान भेटिएन।' : 'No matching space found.'}
                </div>
              )}
            </div>
          </div>

          {/* Step 2: 3x3 Interactive Vastu Mandala Compass */}
          <div className="space-y-2.5 pt-3 border-t border-amber-800/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-bold text-xs sm:text-sm text-amber-200">
                {isNe ? '२. दिशा छान्नुहोस् (वास्तु मण्डल):' : '2. Select Direction (Vastu Mandala):'}
              </label>
              <div className="flex items-center gap-3 text-[10px] text-amber-200/80">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> उत्तम
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> मध्यम
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" /> दोष
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              {VASTU_COMPASS_GRID.map((d) => {
                const isSelected = selectedDirection === d.code;
                const zoneStatus = getZoneSuitability(d.code);
                const dotColor =
                  zoneStatus === 'favorable'
                    ? 'bg-emerald-400'
                    : zoneStatus === 'unfavorable'
                    ? 'bg-rose-400'
                    : 'bg-amber-400';

                return (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => setSelectedDirection(d.code)}
                    className={`p-2.5 rounded-xl text-center border transition-all min-h-[60px] flex flex-col items-center justify-center relative cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-stone-950 font-bold border-amber-200 shadow-lg ring-2 ring-amber-300/60'
                        : 'bg-amber-900/40 text-amber-100 border-amber-800/60 hover:bg-amber-900/70'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full absolute top-2 right-2 ${dotColor}`}
                      aria-hidden="true"
                    />
                    <span className="block font-bold text-xs">{d.shortNe}</span>
                    <span
                      className={`text-[10px] block mt-0.5 ${
                        isSelected ? 'text-stone-900/80 font-semibold' : 'text-amber-300/75'
                      }`}
                    >
                      {d.code} · {d.deityNe}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Detailed Vastu Analysis */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-amber-950/75 p-5 rounded-2xl border border-amber-700/70 shadow-2xl space-y-4">
            {/* Selected Pair Context */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-800/40 pb-3 text-xs">
              <div className="font-bold text-amber-200">
                {isNe ? currentRoomMeta.labelNe : currentRoomMeta.labelEn}
              </div>
              <div className="font-semibold text-amber-300">
                {isNe ? currentDirMeta.fullNe : currentDirMeta.fullEn}
              </div>
            </div>

            {/* Status Banner */}
            <div
              className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                analysis.status === 'favorable'
                  ? 'bg-emerald-950/60 border-emerald-700/80 text-emerald-100'
                  : analysis.status === 'unfavorable'
                  ? 'bg-rose-950/60 border-rose-700/80 text-rose-100'
                  : 'bg-amber-900/60 border-amber-700/80 text-amber-100'
              }`}
            >
              {analysis.status === 'favorable' ? (
                <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5" />
              ) : analysis.status === 'unfavorable' ? (
                <AlertTriangle className="w-7 h-7 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-7 h-7 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div>
                <h3 className="text-base font-bold font-serif">{analysis.title}</h3>
                <p className="text-xs sm:text-sm opacity-95 mt-1 leading-relaxed">
                  {analysis.description}
                </p>
              </div>
            </div>

            {/* Panchatatva Element & Ideal Directions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-amber-900/40 p-3.5 rounded-xl border border-amber-800/50">
                <span className="text-[11px] text-amber-400 block font-semibold">
                  {isNe ? 'दिशाको पञ्चतत्व र देवता' : 'Element & Ruling Deity'}
                </span>
                <span className="font-bold text-amber-100 mt-0.5 block">
                  {analysis.element} · {currentDirMeta.deityNe}
                </span>
              </div>
              <div className="bg-amber-900/40 p-3.5 rounded-xl border border-amber-800/50">
                <span className="text-[11px] text-amber-400 block font-semibold">
                  {isNe ? 'यस स्थानका लागि उत्तम दिशाहरू' : 'Most Auspicious Directions'}
                </span>
                <span className="font-bold text-emerald-300 mt-0.5 block">
                  {analysis.idealDirections.join(', ')}
                </span>
              </div>
            </div>

            {/* Actionable Vedic Remedies / Enhancement Tips */}
            <div className="bg-amber-900/30 p-4 rounded-xl border border-amber-800/60 space-y-2.5 text-xs">
              <h4 className="font-bold text-amber-200 font-serif text-sm flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>
                  {analysis.status === 'favorable'
                    ? isNe
                      ? 'शुभ प्रभाव वृद्धि एवं वास्तु संरक्षण सुझाव:'
                      : 'Auspicious Placement Enhancement Tips:'
                    : isNe
                    ? 'बिना-तोडफोड सरल वैदिक वास्तु निवारण उपायहरू:'
                    : 'Non-Destructive Vedic Vastu Remedies:'}
                </span>
              </h4>
              <ul className="space-y-2 text-amber-100/95">
                {analysis.remedies.map((rem, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 bg-amber-950/55 p-2.5 rounded-lg border border-amber-800/40"
                  >
                    <span className="text-amber-400 font-bold shrink-0 mt-0.5">✦</span>
                    <span className="leading-relaxed">{rem}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer Reference */}
            <div className="bg-amber-950/45 p-3 rounded-xl border border-amber-800/40 flex items-center justify-between text-[11px] text-amber-300/85">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  {isNe
                    ? 'वैदिक वास्तु शास्त्र (पञ्चतत्व सिद्धान्त)'
                    : 'Vedic Vastu Shastra Principle'}
                </span>
              </span>
              <span className="font-semibold text-amber-300">
                {currentDirMeta.shortNe} ({selectedDirection})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
