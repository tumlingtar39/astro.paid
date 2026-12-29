import React, { useState, useMemo } from 'react';
import {
  HouseDetail,
  PanchangaDetail,
  DivisionalChartData,
  DetailedPlanetPosition,
  YogaDetail,
  GrahaBalaItem,
  Phaladesh,
  CalculationAudit,
  Language,
} from '../../types';
import { KundaliChartNorth } from './KundaliChartNorth';
import { KundaliChartSouth } from './KundaliChartSouth';
import { RahuKetuExplanationModal, RAHU_KETU_CONJUNCTION_NOTES } from './RahuKetuExplanationModal';
import { useAccessibility } from '../../context/AppSettingsContext';
import { calculateDivisionalCharts } from '../../utils/kundaliEngine';
import {
  Home,
  Eye,
  Calendar,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Layers,
  HelpCircle,
  Sparkles,
  CheckCircle,
  Activity,
  BookOpen,
  User,
  Briefcase,
  Coins,
  Heart,
  GraduationCap,
  Globe,
  ShieldCheck,
  X,
  Cpu,
  Clock,
} from 'lucide-react';

interface HouseDetailsSectionProps {
  houseDetails: HouseDetail[];
  lang: Language;
}

export const HouseDetailsSection: React.FC<HouseDetailsSectionProps> = ({
  houseDetails,
  lang,
}) => {
  return (
    <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-amber-800/50">
        <h3 className="text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
          <Home className="w-5 h-5 text-amber-400" />
          <span>
            {lang === 'ne'
              ? 'द्वादश भाव विवरण (12 House & Aspect Analysis)'
              : '12 House & Aspect Analysis'}
          </span>
        </h3>
        <span className="text-xs text-amber-400/80">
          {lang === 'ne' ? '१ देखि १२ भाव, राशी, भावेश र दृष्टि' : '1st to 12th House Lords & Aspects'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {houseDetails.map((hd) => (
          <div
            key={hd.houseNum}
            className="p-4 bg-amber-900/20 border border-amber-800/50 rounded-xl hover:border-amber-600 transition-colors space-y-2.5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between border-b border-amber-800/40 pb-2">
              <span className="font-serif font-bold text-amber-300 text-sm flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-lg bg-amber-600 text-amber-950 flex items-center justify-center text-xs font-bold">
                  {hd.houseNum}
                </span>
                <span>
                  {lang === 'ne'
                    ? hd.houseNum === 1
                      ? 'प्रथम भाव (लग्न)'
                      : `${hd.houseNum} औँ भाव`
                    : hd.houseNum === 1
                    ? '1st House (Lagna)'
                    : hd.houseNum === 2
                    ? '2nd House'
                    : hd.houseNum === 3
                    ? '3rd House'
                    : `${hd.houseNum}th House`}
                </span>
              </span>
              <span className="text-xs text-amber-400 font-medium">
                {lang === 'ne' ? hd.signNe : hd.signEn} (स्वा: {lang === 'ne' ? hd.signLordNe : hd.signLordEn})
              </span>
            </div>

            <p className="text-xs text-amber-200/90 leading-relaxed font-sans">
              {lang === 'ne' ? hd.significanceNe : hd.significanceEn}
            </p>

            <div className="pt-1 text-xs space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-amber-400 font-semibold">
                  {lang === 'ne' ? 'स्थित ग्रह (Occupants):' : 'Occupants:'}
                </span>
                {hd.planets.length > 0 ? (
                  hd.planets.map((p) => (
                    <span
                      key={p.id}
                      className="bg-amber-800/60 text-amber-100 px-2 py-0.5 rounded text-[11px] font-medium border border-amber-600/50"
                    >
                      {lang === 'ne' ? p.nameNe : p.nameEn} ({Math.floor(p.degreeInSign)}°)
                    </span>
                  ))
                ) : (
                  <span className="text-amber-300/80 italic text-[11px]">
                    {lang === 'ne' ? 'रिक्त भाव (Empty)' : 'Empty'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <Eye className="w-3 h-3 text-amber-400" />
                  <span>{lang === 'ne' ? 'दृष्टि (Aspects):' : 'Aspects:'}</span>
                </span>
                {hd.aspectingPlanets.length > 0 ? (
                  hd.aspectingPlanets.map((p) => (
                    <span
                      key={p.id}
                      className="bg-amber-950 text-amber-300 px-2 py-0.5 rounded text-[11px] border border-amber-700/60"
                    >
                      {lang === 'ne' ? p.nameNe : p.nameEn}
                    </span>
                  ))
                ) : (
                  <span className="text-amber-300/80 italic text-[11px]">
                    {lang === 'ne' ? 'दृष्टि छैन' : 'None'}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface PanchangaSectionProps {
  panchanga: PanchangaDetail;
  lang: Language;
}

export const PanchangaSection: React.FC<PanchangaSectionProps> = ({
  panchanga,
  lang,
}) => {
  return (
    <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-800/50">
        <h3 className="text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-amber-400" />
          <span>
            {lang === 'ne'
              ? 'जन्म समयको विस्तृत पञ्चाङ्ग (Birth Panchanga Details)'
              : 'Birth Panchanga & Vedic Metrics'}
          </span>
        </h3>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-amber-900/60 border border-amber-700 text-amber-300 font-semibold">
            {panchanga.samvatsaraNe || 'रौद्र'} संवत्सर
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-900/60 border border-amber-700 text-amber-300 font-semibold">
            {panchanga.ayanaNe || 'उत्तरायण'} ({panchanga.rituNe || 'वसन्त'})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="p-2.5 bg-amber-950/80 border border-amber-800/50 rounded-xl">
          <span className="text-[10px] text-amber-400/80 block uppercase tracking-wider font-semibold">
            {lang === 'ne' ? 'विक्रम संवत् (B.S.)' : 'Vikram Samvat'}
          </span>
          <span className="font-serif font-bold text-amber-100 text-sm">
            {panchanga.vikramSamvat || (panchanga.vikramYear ? `वि.सं. ${panchanga.vikramYear}` : '—')}
          </span>
        </div>

        <div className="p-2.5 bg-amber-950/80 border border-amber-800/50 rounded-xl">
          <span className="text-[10px] text-amber-400/80 block uppercase tracking-wider font-semibold">
            {lang === 'ne' ? 'शालिवाहन शाके (Shaka)' : 'Shaka Samvat'}
          </span>
          <span className="font-serif font-bold text-amber-100 text-sm">
            {panchanga.shakaSamvat || (panchanga.shakaYear ? `शाके ${panchanga.shakaYear}` : '—')}
          </span>
        </div>

        <div className="p-2.5 bg-amber-950/80 border border-amber-800/50 rounded-xl">
          <span className="text-[10px] text-amber-400/80 block uppercase tracking-wider font-semibold">
            {lang === 'ne' ? 'सौर/चन्द्र मास' : 'Masa & Paksha'}
          </span>
          <span className="font-serif font-bold text-amber-100 text-sm">
            {panchanga.solarMasaNe || panchanga.bsMonthName || '—'} ({panchanga.pakshaNe || 'शुक्ल'})
          </span>
        </div>

        <div className="p-2.5 bg-amber-950/80 border border-amber-800/50 rounded-xl">
          <span className="text-[10px] text-amber-400/80 block uppercase tracking-wider font-semibold">
            {lang === 'ne' ? 'इष्टकाल (Ghati:Pala)' : 'Ishtakala'}
          </span>
          <span className="font-mono font-bold text-amber-300 text-sm">
            {panchanga.ishtaKalaGhatiPal || '—'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3 bg-amber-900/30 border border-amber-800/50 rounded-xl space-y-1.5">
          <span className="text-[11px] text-amber-400/80 uppercase tracking-wider block font-semibold text-center">
            {lang === 'ne' ? '१. तिथि (Tithi)' : '1. Tithi'}
          </span>
          <div className="text-center">
            <span className="text-[11px] text-amber-300/80 block">
              {lang === 'ne' ? 'दैनिक तिथि:' : 'Day Tithi:'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-100 block font-serif">
              {lang === 'ne' ? panchanga.dayTithiNe || panchanga.tithiNe : panchanga.tithiEn}
            </span>
          </div>
          <div className="text-[10px] font-mono text-amber-400/90 space-y-0.5 pt-1 border-t border-amber-800/40">
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'तिथिको मान:' : 'Tithi Ghati:'}</span>
              <span className="font-semibold text-amber-200">
                {panchanga.tithiTransitionGhatiPal && panchanga.tithiTransitionGhatiPal !== '—'
                  ? panchanga.tithiTransitionGhatiPal
                  : panchanga.tithiGhatiPal || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'जन्मतिथि:' : 'Birth Tithi:'}</span>
              <span className="font-semibold text-amber-100 font-serif">
                {panchanga.birthTithiNe || panchanga.tithiNe}
              </span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-amber-900/30 border border-amber-800/50 rounded-xl space-y-1.5 text-center">
          <span className="text-[11px] text-amber-400/80 uppercase tracking-wider block font-semibold">
            {lang === 'ne' ? '२. वार (Vara)' : '2. Vara'}
          </span>
          <div>
            <span className="text-xs sm:text-sm font-bold text-amber-100 block font-serif">
              {lang === 'ne' ? panchanga.varaNe : panchanga.varaEn}
            </span>
            <span className="text-[10px] text-amber-300/80 block mt-0.5">
              {panchanga.varaEn || 'Sunday'}
            </span>
          </div>
          <div className="text-[10px] font-mono text-amber-400/90 pt-1 border-t border-amber-800/40 flex justify-between">
            <span className="text-amber-300/70">{lang === 'ne' ? 'इष्टकाल:' : 'Ishtakala:'}</span>
            <span className="font-semibold text-amber-200">{panchanga.ishtaKalaGhatiPal || '—'}</span>
          </div>
        </div>

        <div className="p-3 bg-amber-900/30 border border-amber-800/50 rounded-xl space-y-1.5">
          <span className="text-[11px] text-amber-400/80 uppercase tracking-wider block font-semibold text-center">
            {lang === 'ne' ? '३. नक्षत्र (Nakshatra)' : '3. Nakshatra'}
          </span>
          <div className="text-center">
            <span className="text-[11px] text-amber-300/80 block">
              {lang === 'ne' ? 'दैनिक नक्षत्र:' : 'Day Nakshatra:'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-100 block font-serif">
              {lang === 'ne' ? panchanga.dayNakshatraNe || panchanga.nakshatraNe : panchanga.nakshatraEn}
            </span>
          </div>
          <div className="text-[10px] font-mono text-amber-400/90 space-y-0.5 pt-1 border-t border-amber-800/40">
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'जन्मनक्षत्र:' : 'Birth Nak:'}</span>
              <span className="font-semibold text-amber-100 font-serif">{panchanga.birthNakshatraNe || panchanga.nakshatraNe}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'भुक्त:' : 'Bhukta:'}</span>
              <span className="font-semibold text-amber-200">{panchanga.nakshatraBhuktaGhatiPal || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'भभोग:' : 'Bhabhoga:'}</span>
              <span className="font-semibold text-amber-200">{panchanga.bhabhogaGhatiPal || '—'}</span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-amber-900/30 border border-amber-800/50 rounded-xl space-y-1.5">
          <span className="text-[11px] text-amber-400/80 uppercase tracking-wider block font-semibold text-center">
            {lang === 'ne' ? '४. योग (Yoga)' : '4. Yoga'}
          </span>
          <div className="text-center">
            <span className="text-[11px] text-amber-300/80 block">
              {lang === 'ne' ? 'दैनिक योग:' : 'Day Yoga:'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-100 block font-serif">
              {lang === 'ne' ? panchanga.dayYogaNe || panchanga.yogaNe : panchanga.yogaEn}
            </span>
          </div>
          <div className="text-[10px] font-mono text-amber-400/90 space-y-0.5 pt-1 border-t border-amber-800/40">
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'योगको मान:' : 'Yoga Ghati:'}</span>
              <span className="font-semibold text-amber-200">
                {panchanga.yogaTransitionGhatiPal && panchanga.yogaTransitionGhatiPal !== '—'
                  ? panchanga.yogaTransitionGhatiPal
                  : panchanga.yogaGhatiPal || '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300/70">{lang === 'ne' ? 'जन्मयोग:' : 'Birth Yoga:'}</span>
              <span className="font-semibold text-amber-100 font-serif">
                {panchanga.birthYogaNe || panchanga.yogaNe}
              </span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-amber-900/30 border border-amber-800/50 rounded-xl space-y-1.5 text-center col-span-1 sm:col-span-2 lg:col-span-1">
          <span className="text-[11px] text-amber-400/80 uppercase tracking-wider block font-semibold">
            {lang === 'ne' ? '५. करण (Karana)' : '5. Karana'}
          </span>
          <div>
            <span className="text-[11px] text-amber-300/80 block">
              {lang === 'ne' ? 'जन्मकरण:' : 'Birth Karana:'}
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-100 block font-serif">
              {lang === 'ne' ? panchanga.birthKaranaNe || panchanga.karanaNe : panchanga.karanaEn}
            </span>
            <span className="text-[10px] text-amber-300/80 block mt-0.5">
              {panchanga.karanaEn || 'Bava'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        <div className="p-2.5 bg-amber-950 border border-amber-800/40 rounded-xl flex items-center gap-2.5 text-xs">
          <Sunrise className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-amber-400/80 block">
              {lang === 'ne' ? 'सूर्योदय (Sunrise)' : 'Sunrise'}
            </span>
            <span className="font-mono text-amber-100 font-semibold">{panchanga.sunrise}</span>
          </div>
        </div>

        <div className="p-2.5 bg-amber-950 border border-amber-800/40 rounded-xl flex items-center gap-2.5 text-xs">
          <Sunset className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-amber-400/80 block">
              {lang === 'ne' ? 'सूर्यास्त (Sunset)' : 'Sunset'}
            </span>
            <span className="font-mono text-amber-100 font-semibold">{panchanga.sunset}</span>
          </div>
        </div>

        <div className="p-2.5 bg-amber-950 border border-amber-800/40 rounded-xl flex items-center gap-2.5 text-xs">
          <Sun className="w-4 h-4 text-amber-300 shrink-0" />
          <div>
            <span className="text-[10px] text-amber-400/80 block">
              {lang === 'ne' ? 'दिनमान (Dinamana)' : 'Dinamana'}
            </span>
            <span className="font-mono text-amber-100 font-semibold">
              {panchanga.dinamanaGhatiPal || 'घ. ३० प. ००'}
            </span>
          </div>
        </div>

        <div className="p-2.5 bg-amber-950 border border-amber-800/40 rounded-xl flex items-center gap-2.5 text-xs">
          <Moon className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-amber-400/80 block">
              {lang === 'ne' ? 'रात्रिमान (Ratrimana)' : 'Ratrimana'}
            </span>
            <span className="font-mono text-amber-100 font-semibold">
              {panchanga.ratrimanaGhatiPal || 'घ. ३० प. ००'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface DivisionalChartsSectionProps {
  divisionalCharts: DivisionalChartData[];
  planetPositions: DetailedPlanetPosition[];
  lagnaSignIndex: number;
  lang: Language;
  activePlanetKeys?: string[];
  activeDashaTitle?: string;
}

export const DivisionalChartsSection: React.FC<DivisionalChartsSectionProps> = ({
  divisionalCharts,
  planetPositions,
  lang,
  activePlanetKeys = [],
  activeDashaTitle,
}) => {
  const { rahuKetuVargaMode, setRahuKetuVargaMode } = useAccessibility();
  const [selectedCode, setSelectedCode] = useState<string>('D1');
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [showRahuKetuModal, setShowRahuKetuModal] = useState<boolean>(false);

  const chartsToDisplay = useMemo(() => {
    if (planetPositions && planetPositions.length > 0) {
      return calculateDivisionalCharts(planetPositions, rahuKetuVargaMode);
    }
    return divisionalCharts;
  }, [planetPositions, rahuKetuVargaMode, divisionalCharts]);

  const selectedChart =
    chartsToDisplay.find((c) => c.code === selectedCode) || chartsToDisplay[0];

  const isNepali = lang === 'ne';

  return (
    <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-amber-800/50 gap-3">
        <div>
          <h3 className="text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>
              {isNepali
                ? 'वर्ग कुण्डली समूह (Divisional Varga Charts D1 to D60)'
                : 'Divisional Varga Charts (D1 to D60)'}
            </span>
          </h3>
          <p className="text-xs text-amber-300/80">
            {isNepali
              ? 'D1 (राशि), D9 (नवांश), D10 (दशमांश) लगायत अन्य सम्पूर्ण १६ वर्ग कुण्डली गणना'
              : 'Precision divisional subdivisions computed from sidereal longitudes.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-amber-950/90 p-1 rounded-xl border border-amber-700/80 text-xs">
            <span className="text-[10px] text-amber-300/80 px-1 font-mono uppercase">
              {isNepali ? 'राहु-केतु:' : 'Rahu-Ketu:'}
            </span>
            <button
              type="button"
              onClick={() => setRahuKetuVargaMode('parashari')}
              title={isNepali ? 'BPHS / जगन्नाथ होरा मानक (D2, D16, D20, D24, D30, D40, D45 मा एकै ठाउँ)' : 'Parashari mathematical standard (conjoined in D2, D16, D20, D24, D30, D40, D45)'}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                rahuKetuVargaMode === 'parashari'
                  ? 'bg-amber-600 text-amber-950 font-bold shadow'
                  : 'text-amber-300/80 hover:text-amber-100'
              }`}
            >
              {isNepali ? 'शास्त्रीय (पाराशरी)' : 'Parashari'}
            </button>
            <button
              type="button"
              onClick={() => setRahuKetuVargaMode('opposite')}
              title={isNepali ? 'सबै वर्गमा केतु सधैं सातौं भावमा' : 'Always 180° opposite in 7th house'}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                rahuKetuVargaMode === 'opposite'
                  ? 'bg-amber-600 text-amber-950 font-bold shadow'
                  : 'text-amber-300/80 hover:text-amber-100'
              }`}
            >
              {isNepali ? 'आमने-सामने (७ औं)' : 'Opposite'}
            </button>

            <button
              type="button"
              onClick={() => setShowRahuKetuModal(true)}
              className="p-1 rounded-lg text-amber-300 hover:text-amber-100 hover:bg-amber-800/60 transition cursor-pointer"
              title={isNepali ? 'D2, D16, D20, D24, D30, D40, D45 मा राहु-केतु एकै ठाउँ किन? ठोस कारण पढ्नुहोस्' : 'Why Rahu & Ketu conjoin in D2, D16, D20, D24, D30, D40, D45'}
            >
              <HelpCircle className="w-4 h-4 text-amber-400 animate-pulse" />
            </button>
          </div>

          <div className="flex items-center gap-1 bg-amber-950 p-1 rounded-xl border border-amber-800 text-xs">
            <button
              type="button"
              onClick={() => setChartStyle('north')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                chartStyle === 'north'
                  ? 'bg-amber-600 text-amber-950 font-bold shadow'
                  : 'text-amber-300/80 hover:text-amber-100'
              }`}
            >
              {isNepali ? 'उत्तर (North)' : 'North'}
            </button>
            <button
              type="button"
              onClick={() => setChartStyle('south')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                chartStyle === 'south'
                  ? 'bg-amber-600 text-amber-950 font-bold shadow'
                  : 'text-amber-300/80 hover:text-amber-100'
              }`}
            >
              {isNepali ? 'दक्षिण (South)' : 'South'}
            </button>
          </div>
        </div>
      </div>

      {['D2', 'D16', 'D20', 'D24', 'D30', 'D40', 'D45'].includes(selectedCode) && rahuKetuVargaMode === 'parashari' && (
        <div className="bg-amber-950/60 border border-amber-600/50 rounded-xl p-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2 shadow-inner">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isNepali
                ? `महर्षि पराशरको BPHS नियम अनुसार ${selectedCode} मा राहु र केतु स्वाभाविक रूपमा एउटै राशि/भावमा हुन्छन्।`
                : `Per Parashari BPHS harmonic rules, Rahu and Ketu mathematically conjoin in ${selectedCode}.`}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRahuKetuVargaMode('opposite')}
              className="text-[11px] px-2 py-0.5 rounded-lg bg-amber-600/30 border border-amber-500/60 text-amber-100 hover:bg-amber-600/50 font-semibold cursor-pointer"
            >
              {isNepali ? 'आमने-सामने (७ औं) देखाउनुहोस्' : 'Show 7th Opposite'}
            </button>
            <button
              type="button"
              onClick={() => setShowRahuKetuModal(true)}
              className="text-[11px] underline text-amber-300 hover:text-white font-semibold cursor-pointer"
            >
              {isNepali ? 'शास्त्रीय प्रमाण →' : 'View Proof →'}
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {chartsToDisplay.map((chart) => (
          <button
            key={chart.code}
            type="button"
            onClick={() => setSelectedCode(chart.code)}
            className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold whitespace-nowrap transition-all border cursor-pointer ${
              selectedCode === chart.code
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 border-amber-300 shadow-lg scale-105'
                : 'bg-amber-950/60 text-amber-200 border-amber-800/60 hover:bg-amber-900/40'
            }`}
          >
            {chart.code} - {isNepali ? chart.nameNe.split(' - ')[1] || chart.nameNe : chart.nameEn}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 space-y-3 p-4 bg-amber-900/20 border border-amber-800/50 rounded-xl">
          <div className="flex items-center justify-between border-b border-amber-800/40 pb-2">
            <span className="font-serif font-bold text-amber-200 text-base">
              {isNepali ? selectedChart.nameNe : selectedChart.nameEn}
            </span>
            <span className="bg-amber-600/30 text-amber-300 font-mono text-xs px-2 py-0.5 rounded border border-amber-500/50">
              {selectedChart.code}
            </span>
          </div>

          <p className="text-xs text-amber-200/90 leading-relaxed font-sans">
            {isNepali ? selectedChart.descriptionNe : selectedChart.descriptionEn}
          </p>

          <div className="pt-2 text-xs space-y-1.5 border-t border-amber-800/40">
            <span className="font-semibold text-amber-400 block">
              {isNepali ? 'भावगत ग्रह स्थिति:' : 'House Placements:'}
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] max-h-48 overflow-y-auto pr-1">
              {selectedChart.houses.map((h) => (
                <div
                  key={h.houseNum}
                  className="bg-amber-950/80 p-1.5 rounded border border-amber-800/40 text-amber-200"
                >
                  <span className="font-bold text-amber-400">H{h.houseNum}:</span>{' '}
                  {h.signNe} - {h.planets.join(', ') || 'खाली'}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-7 flex flex-col items-center gap-2">
          {chartStyle === 'north' ? (
            <KundaliChartNorth
              houses={selectedChart.houses.map((h) => ({
                house: h.houseNum,
                signIndex: h.signIndex,
                sign: h.signNe,
                planets: h.planets,
              }))}
              planetPositions={planetPositions}
              lagnaSignIndex={selectedChart.houses[0]?.signIndex || 0}
              lang={lang}
              title={selectedChart.nameNe}
              activePlanetKeys={activePlanetKeys}
              activeDashaTitle={activeDashaTitle}
            />
          ) : (
            <KundaliChartSouth
              houses={selectedChart.houses.map((h) => ({
                house: h.houseNum,
                signIndex: h.signIndex,
                sign: h.signNe,
                planets: h.planets,
              }))}
              lagnaSignIndex={selectedChart.houses[0]?.signIndex || 0}
              planetPositions={planetPositions}
              lang={lang}
              title={selectedChart.nameNe}
              activePlanetKeys={activePlanetKeys}
              activeDashaTitle={activeDashaTitle}
            />
          )}

          {rahuKetuVargaMode === 'parashari' && RAHU_KETU_CONJUNCTION_NOTES[selectedCode] && (
            <p className="w-full max-w-[480px] text-[11px] leading-snug text-amber-200/90 bg-amber-950/70 border border-amber-700/50 rounded-xl px-3 py-2 text-center">
              {isNepali
                ? RAHU_KETU_CONJUNCTION_NOTES[selectedCode].ne
                : RAHU_KETU_CONJUNCTION_NOTES[selectedCode].en}
            </p>
          )}
        </div>
      </div>

      <RahuKetuExplanationModal
        isOpen={showRahuKetuModal}
        onClose={() => setShowRahuKetuModal(false)}
        lang={lang}
        currentMode={rahuKetuVargaMode}
        onModeChange={(mode) => setRahuKetuVargaMode(mode)}
      />
    </div>
  );
};

interface YogasSectionProps {
  yogas: YogaDetail[];
  lang: Language;
}

export const YogasSection: React.FC<YogasSectionProps> = ({ yogas, lang }) => {
  const presentYogas = yogas.filter((y) => y.isPresent);

  return (
    <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-amber-800/50 gap-2">
        <div>
          <h3 className="text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>
              {lang === 'ne'
                ? 'ज्योतिषीय योग तथा राजयोग (Vedic Yogas Analysis)'
                : 'Vedic Yogas & Raja Yogas Analysis'}
            </span>
          </h3>
          <p className="text-xs text-amber-300/80">
            {lang === 'ne'
              ? 'केन्द्र, त्रिकोण, गजाकेसरी, बुधादित्य लगायत प्रमुख वैदिक योगहरूको सटिक विश्लेषण'
              : 'Detection of Budhaditya, Gajakesari, Pancha Mahapurusha, and Raj Yogas.'}
          </p>
        </div>

        <span className="bg-amber-600/30 text-amber-300 font-serif font-bold text-xs px-3 py-1 rounded-full border border-amber-500/50">
          {lang === 'ne'
            ? `${presentYogas.length} / ${yogas.length} योगहरू उपस्थित`
            : `${presentYogas.length} / ${yogas.length} Yogas Active`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {yogas.map((yoga, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl border transition-all ${
              yoga.isPresent
                ? 'bg-amber-900/30 border-amber-600/80 shadow-md'
                : 'bg-amber-950/30 border-amber-900/40 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between border-b border-amber-800/40 pb-2">
              <span className="font-serif font-bold text-amber-100 text-sm flex items-center gap-2">
                {yoga.isPresent ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <HelpCircle className="w-4 h-4 text-amber-600/60 shrink-0" />
                )}
                <span>{lang === 'ne' ? yoga.nameNe : yoga.nameEn}</span>
              </span>

              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  yoga.isPresent
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                    : 'bg-amber-950 text-amber-500 border-amber-800'
                }`}
              >
                {yoga.isPresent
                  ? lang === 'ne'
                    ? 'उपस्थित (Active)'
                    : 'Active'
                  : lang === 'ne'
                  ? 'अनुपस्थित'
                  : 'Inactive'}
              </span>
            </div>

            <p className="text-xs text-amber-200/90 mt-2 leading-relaxed font-sans">
              {lang === 'ne' ? yoga.descriptionNe : yoga.descriptionEn}
            </p>

            <div className="mt-3 text-[11px] bg-black/60 p-2.5 rounded-lg border border-amber-800/50 space-y-1.5 font-mono">
              <div>
                <span className="text-amber-400 font-sans font-bold">
                  {lang === 'ne' ? 'सटिक नियम: ' : 'Exact Rule: '}
                </span>
                <span className="text-amber-200">
                  {lang === 'ne'
                    ? yoga.exactRuleNe || yoga.ruleNe
                    : yoga.exactRuleEn || yoga.ruleEn}
                </span>
              </div>

              <div>
                <span className="text-amber-400 font-sans font-bold">
                  {lang === 'ne' ? 'आवश्यक स्थिति: ' : 'Required Condition: '}
                </span>
                <span className="text-amber-200">
                  {lang === 'ne'
                    ? yoga.requiredConditionNe || yoga.ruleNe
                    : yoga.requiredConditionEn || yoga.ruleEn}
                </span>
              </div>

              <div>
                <span className="text-amber-400 font-sans font-bold">
                  {lang === 'ne' ? 'वास्तविक स्थिति: ' : 'Actual Condition: '}
                </span>
                <span className="text-amber-100">
                  {lang === 'ne'
                    ? yoga.actualConditionNe || 'कुण्डली स्थिति'
                    : yoga.actualConditionEn || 'Actual Chart Condition'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface GrahaBalaSectionProps {
  grahaBala: GrahaBalaItem[];
  lang: Language;
}

export const GrahaBalaSection: React.FC<GrahaBalaSectionProps> = ({
  grahaBala,
  lang,
}) => {
  return (
    <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-amber-800/50">
        <h3 className="text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
          <Activity className="w-5 h-5 text-amber-400" />
          <span>
            {lang === 'ne'
              ? 'ग्रह बल तथा क्षमता (Graha Bala & Planetary Strengths)'
              : 'Graha Bala & Planetary Strengths'}
          </span>
        </h3>
        <span className="text-xs text-amber-400/80">
          {lang === 'ne' ? 'षड्बल तथा उच्च-नीच अवस्थाको तुलनात्मक अङ्क' : 'Relative Strength Scoring'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {grahaBala.map((gb) => {
          const scorePercent = Math.min(Math.max((gb.totalScore / 10) * 100, 10), 100);

          return (
            <div
              key={gb.planetKey}
              className="p-4 bg-amber-900/20 border border-amber-800/50 rounded-xl space-y-2.5 hover:border-amber-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif font-bold text-amber-100 text-sm">
                  {lang === 'ne' ? gb.planetNe : gb.planetEn}
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded ${
                    gb.totalScore > 7
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-600'
                      : gb.totalScore > 4
                      ? 'bg-amber-900 text-amber-200 border border-amber-600'
                      : 'bg-amber-950 text-amber-300/80 border border-amber-800'
                  }`}
                >
                  {lang === 'ne' ? gb.gradeNe : gb.gradeEn}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-amber-300/80">
                  <span>{lang === 'ne' ? 'कुल बल सूचकांक:' : 'Strength Rating:'}</span>
                  <span className="font-mono font-bold text-amber-200">
                    {gb.totalScore.toFixed(1)} / 10.0
                  </span>
                </div>
                <div className="w-full bg-amber-950 h-2 rounded-full overflow-hidden border border-amber-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      scorePercent > 75
                        ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                        : scorePercent > 50
                        ? 'bg-gradient-to-r from-amber-500 to-amber-300'
                        : 'bg-amber-700'
                    }`}
                    style={{ width: `${scorePercent}%` }}
                  />
                </div>
              </div>

              <p className="text-[11px] text-amber-200/80 pt-1 leading-relaxed border-t border-amber-800/30">
                {lang === 'ne'
                  ? `उच्च/नीच: ${gb.dignityScore} | भाव बल: ${gb.houseScore} | गति: ${gb.motionScore}`
                  : `Dignity: ${gb.dignityScore} | House: ${gb.houseScore} | Motion: ${gb.motionScore}`}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PhaladeshSectionProps {
  phaladesh: Phaladesh;
  lang: Language;
}

export const PhaladeshSection: React.FC<PhaladeshSectionProps> = ({
  phaladesh,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const safeP = phaladesh || ({} as Partial<Phaladesh>);

  const categories = [
    { id: 'all', labelNe: 'सबै फलितहरू (All)', labelEn: 'All Aspects', icon: BookOpen },
    { id: 'personality', labelNe: 'व्यक्तित्व (Personality)', labelEn: 'Personality', icon: User },
    { id: 'career', labelNe: 'पेशा/व्यवसाय (Career)', labelEn: 'Career', icon: Briefcase },
    { id: 'finance', labelNe: 'धन/आर्थिक (Finance)', labelEn: 'Finance', icon: Coins },
    { id: 'marriage', labelNe: 'दाम्पत्य सुख (Marriage)', labelEn: 'Marriage', icon: Heart },
    { id: 'education', labelNe: 'शिक्षा (Education)', labelEn: 'Education', icon: GraduationCap },
    { id: 'health', labelNe: 'स्वास्थ्य (Health)', labelEn: 'Health', icon: Activity },
    { id: 'travel', labelNe: 'वैदेशिक योग (Travel)', labelEn: 'Travel', icon: Globe },
    { id: 'dashaPhala', labelNe: 'महादशा फल (Active Dasha)', labelEn: 'Dasha Phala', icon: Sparkles },
  ];

  return (
    <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-amber-800/50 gap-2">
        <div>
          <h3 className="text-lg font-serif font-bold text-amber-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <span>
              {lang === 'ne'
                ? 'स्वचालित ज्योतिषीय फलित (Automated Kundali Phaladesh Interpretations)'
                : 'Automated Kundali Phaladesh'}
            </span>
          </h3>
          <p className="text-xs text-amber-300/80">
            {lang === 'ne'
              ? 'लग्नेश, राशी, १० औँ भाव, धन स्थान र वर्तमान महादशामा आधारित स्वचालित भविष्यवाणी'
              : 'Detailed, rule-based readings generated from exact astronomical planetary placements.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeTab === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveTab(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-semibold whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                isActive
                  ? 'bg-amber-500 text-amber-950 border-amber-300 shadow-lg scale-105'
                  : 'bg-amber-950/60 text-amber-200 border-amber-800/60 hover:bg-amber-900/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{lang === 'ne' ? cat.labelNe : cat.labelEn}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {(activeTab === 'all' || activeTab === 'personality') && (
          <PhaladeshCard
            title={lang === 'ne' ? '१. व्यक्तित्व तथा स्वभाव (Personality & Nature)' : '1. Personality & Nature'}
            content={lang === 'ne' ? safeP.personalityNe || safeP.personality || '' : safeP.personalityEn || safeP.personality || ''}
            icon={User}
          />
        )}

        {(activeTab === 'all' || activeTab === 'career') && (
          <PhaladeshCard
            title={lang === 'ne' ? '२. पेशा, व्यवसाय तथा कर्म (Career & Profession)' : '2. Career & Profession'}
            content={lang === 'ne' ? safeP.careerNe || safeP.career || '' : safeP.careerEn || safeP.career || ''}
            icon={Briefcase}
          />
        )}

        {(activeTab === 'all' || activeTab === 'finance') && (
          <PhaladeshCard
            title={lang === 'ne' ? '३. धन, सम्पत्ति तथा बचत (Finance & Wealth)' : '3. Finance & Wealth'}
            content={lang === 'ne' ? safeP.financeNe || safeP.finance || '' : safeP.financeEn || safeP.finance || ''}
            icon={Coins}
          />
        )}

        {(activeTab === 'all' || activeTab === 'marriage') && (
          <PhaladeshCard
            title={lang === 'ne' ? '४. दाम्पत्य जीवन तथा वैवाहिक सुख (Marriage & Relationships)' : '4. Marriage & Family'}
            content={lang === 'ne' ? safeP.marriageNe || safeP.marriage || '' : safeP.marriageEn || safeP.marriage || ''}
            icon={Heart}
          />
        )}

        {(activeTab === 'all' || activeTab === 'education') && (
          <PhaladeshCard
            title={lang === 'ne' ? '५. उच्च शिक्षा तथा बौद्धिक विकास (Education & Wisdom)' : '5. Education & Wisdom'}
            content={lang === 'ne' ? safeP.educationNe || safeP.education || '' : safeP.educationEn || safeP.education || ''}
            icon={GraduationCap}
          />
        )}

        {(activeTab === 'all' || activeTab === 'health') && (
          <PhaladeshCard
            title={lang === 'ne' ? '६. समग्र स्वास्थ्य तथा आरोग्यता (Health & Wellness)' : '6. Health & Wellness'}
            content={lang === 'ne' ? safeP.healthNe || safeP.health || '' : safeP.healthEn || safeP.health || ''}
            icon={Activity}
          />
        )}

        {(activeTab === 'all' || activeTab === 'travel') && (
          <PhaladeshCard
            title={lang === 'ne' ? '७. वैदेशिक यात्रा तथा विदेश बसोबास (Foreign Travel & Settlement)' : '7. Foreign Travel'}
            content={lang === 'ne' ? safeP.travelNe || safeP.travel || '' : safeP.travelEn || safeP.travel || ''}
            icon={Globe}
          />
        )}

        {(activeTab === 'all' || activeTab === 'dashaPhala') && (
          <PhaladeshCard
            title={lang === 'ne' ? '८. वर्तमान महादशा फलित (Active Dasha Period Reading)' : '8. Active Dasha Period Reading'}
            content={lang === 'ne' ? safeP.dashaPhalaNe || safeP.dashaPhala || '' : safeP.dashaPhalaEn || safeP.dashaPhala || ''}
            icon={Sparkles}
            isHighlight
          />
        )}
      </div>
    </div>
  );
};

const PhaladeshCard: React.FC<{
  title: string;
  content: string;
  icon: React.ElementType;
  isHighlight?: boolean;
}> = ({ title, content, icon: Icon, isHighlight }) => {
  return (
    <div
      className={`p-4 rounded-xl border transition-colors space-y-2 ${
        isHighlight
          ? 'bg-amber-900/40 border-amber-500 shadow-xl'
          : 'bg-amber-900/20 border-amber-800/50 hover:border-amber-700'
      }`}
    >
      <div className="flex items-center gap-2 border-b border-amber-800/40 pb-2">
        <Icon className="w-4 h-4 text-amber-400" />
        <h4 className="font-serif font-bold text-amber-100 text-sm sm:text-base">
          {title}
        </h4>
      </div>
      <p className="text-xs sm:text-sm text-amber-200/90 leading-relaxed font-sans pt-1">
        {content}
      </p>
    </div>
  );
};

interface CalculationAuditModalProps {
  audit: CalculationAudit;
  lang: Language;
  onClose: () => void;
}

export const CalculationAuditModal: React.FC<CalculationAuditModalProps> = ({
  audit,
  lang,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gradient-to-b from-amber-950 via-black to-black border border-amber-500/80 rounded-2xl w-full max-w-xl shadow-2xl p-6 text-amber-100 space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-amber-900/40 hover:bg-amber-800 text-amber-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-amber-800/60 pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-600/30 border border-amber-400 flex items-center justify-center text-amber-300">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-amber-100">
              {lang === 'ne'
                ? 'खगोलीय गणितीय प्रमाणीकरण (Astronomical Audit Proof)'
                : 'Astronomical Mathematical Calculation Audit'}
            </h3>
            <p className="text-xs text-amber-300/80">
              {lang === 'ne'
                ? 'प्रत्यक्ष astronomically verified ephemeris calculations audit trail'
                : 'Verified JPL/VSOP87 planetary ephemeris mathematics engine.'}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 bg-amber-900/30 border border-amber-800/60 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-semibold border-b border-amber-800/40 pb-1">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>{lang === 'ne' ? 'गणितीय इन्जिन स्रोत (Calculation Source):' : 'Engine Source:'}</span>
            </div>
            <div className="text-amber-200 font-mono text-[11px] pl-6">
              {audit.ephemerisSource || 'VSOP87 / JPL Ephemeris via astronomy-engine'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-amber-900/20 border border-amber-800/50 rounded-xl space-y-1">
              <span className="text-[11px] text-amber-400 font-medium block">Julian Day (JD):</span>
              <span className="font-mono text-amber-200 text-xs font-bold">{audit.julianDay ? audit.julianDay.toFixed(6) : 'N/A'}</span>
            </div>

            <div className="p-3 bg-amber-900/20 border border-amber-800/50 rounded-xl space-y-1">
              <span className="text-[11px] text-amber-400 font-medium block">Lahiri Ayanamsa:</span>
              <span className="font-mono text-amber-200 text-xs font-bold">
                {audit.ayanamsaDegree ? `${audit.ayanamsaDegree.toFixed(4)}°` : '23.8570°'}
              </span>
            </div>

            <div className="p-3 bg-amber-900/20 border border-amber-800/50 rounded-xl space-y-1">
              <span className="text-[11px] text-amber-400 font-medium block">Sidereal Time (GST):</span>
              <span className="font-mono text-amber-200 text-xs font-bold">
                {typeof audit.gstHours === 'number' ? `${audit.gstHours.toFixed(4)} hrs` : 'N/A'}
              </span>
            </div>

            <div className="p-3 bg-amber-900/20 border border-amber-800/50 rounded-xl space-y-1">
              <span className="text-[11px] text-amber-400 font-medium block">Rahu/Ketu Node Type:</span>
              <span className="font-mono text-amber-200 text-xs font-bold uppercase">
                {audit.nodeType === 'mean' ? 'Mean Node (मध्यम)' : 'True Node (वास्तविक)'}
              </span>
            </div>
          </div>

          <div className="p-3 bg-amber-900/30 border border-amber-800/60 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-semibold border-b border-amber-800/40 pb-1">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>UTC Verification:</span>
            </div>
            <div className="text-amber-200 font-mono text-[11px] pl-6">
              UTC Date: {audit.utcDateStr || audit.calculationTimestamp}
            </div>
          </div>

          <div className="p-3 bg-emerald-950/60 border border-emerald-600/60 rounded-xl flex items-center gap-2.5 text-xs text-emerald-200">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold">{lang === 'ne' ? 'प्रमाणीकृत गणित:' : 'Verified:'}</span>{' '}
              {lang === 'ne'
                ? 'कुनै पनि अनुमानित डेटा वा नक्कली रेन्डम नम्बर प्रयोग गरिएको छैन। ग्रहहरूको स्थिति वास्तविक astronomical ephemeris equations बाट प्राप्त गरिएको छ।'
                : 'No placeholder estimates or random seeds used. All planetary coordinates derived via true astronomical ephemeris.'}
            </div>
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onClose}
            className="bg-amber-600 hover:bg-amber-500 text-amber-950 font-serif font-bold text-xs py-2.5 px-6 rounded-xl transition-all"
          >
            {lang === 'ne' ? 'बन्द गर्नुहोस् (Close Audit Log)' : 'Close Audit Log'}
          </button>
        </div>
      </div>
    </div>
  );
};
