import React, { useState, useEffect, useMemo } from 'react';
import { KundaliInput, KundaliResult, Language } from '../types';
import { calculateFullKundali } from '../utils/kundaliEngine';
import { BirthDetailsForm } from './kundali/BirthDetailsForm';
import { KundaliChartNorth } from './kundali/KundaliChartNorth';
import { KundaliChartSouth } from './kundali/KundaliChartSouth';
import { PlanetaryPositionsTable } from './kundali/PlanetaryPositionsTable';
import { DashaDashboard } from './kundali/DashaDashboard';
import {
  Sparkles,
  History,
  Trash2,
  UserCheck,
  Calculator,
  Cloud,
  RefreshCw,
  Printer,
  Compass,
  Info,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  AlertTriangle,
  Pencil
} from 'lucide-react';
import {
  fetchUserKundalisFromCloud,
  deleteKundaliFromCloud,
} from '../lib/firestoreService';
import { useSubscription } from '../context/SubscriptionContext';

interface SavedKundali {
  id: string;
  timestamp: number;
  input: KundaliInput;
  result: KundaliResult;
  isCloudSynced?: boolean;
}

export type KundaliSubView = 'avakahada' | 'vivaran' | 'charts' | 'dasha' | 'panchanga';

interface BasicKundaliSectionProps {
  lang: Language;
  activeKundali?: KundaliResult | null;
  activeInput?: KundaliInput | null;
  onKundaliChange?: (result: KundaliResult | null, input: KundaliInput | null) => void;
  onOpenChina17?: () => void;
  onOpenDasha?: () => void;
}

export const BasicKundaliSection: React.FC<BasicKundaliSectionProps> = ({
  lang,
  activeKundali,
  activeInput,
  onKundaliChange,
  onOpenChina17,
  onOpenDasha
}) => {
  const { isSubscribed, openSubscriptionModal } = useSubscription();
  const [currentInput, setCurrentInput] = useState<KundaliInput | null>(activeInput || null);
  const [currentResult, setCurrentResult] = useState<KundaliResult | null>(activeKundali || null);
  const [activeSubView, setActiveSubView] = useState<KundaliSubView>('avakahada');
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [savedKundalis, setSavedKundalis] = useState<SavedKundali[]>([]);
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingInput, setEditingInput] = useState<KundaliInput | null>(null);

  // Synchronize when props change
  useEffect(() => {
    if (activeKundali) {
      setCurrentResult(activeKundali);
    }
    if (activeInput) {
      setCurrentInput(activeInput);
    }
  }, [activeKundali, activeInput]);

  // Restore active calculated Kundali from sessionStorage if available
  useEffect(() => {
    try {
      const active = sessionStorage.getItem('active_kundali');
      if (active) {
        const parsed = JSON.parse(active);
        if (
          parsed?.input &&
          parsed?.result &&
          Array.isArray(parsed.result.planetPositions) &&
          Array.isArray(parsed.result.divisionalCharts)
        ) {
          setCurrentInput(parsed.input);
          setCurrentResult(parsed.result);
        }
      }
    } catch (e) {
      console.warn('Could not restore active kundali session', e);
    }
  }, []);

  // Load saved kundalis from LocalStorage and Firestore
  const loadSavedProfiles = async () => {
    let localList: SavedKundali[] = [];
    try {
      const saved = localStorage.getItem('astrology_saved_kundalis');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          localList = parsed.filter(
            (item: any): item is SavedKundali =>
              Boolean(item?.input?.name && item?.input?.birthDate && item?.result)
          );
          setSavedKundalis(localList);
        }
      }
    } catch (e) {
      console.error('Failed to load local saved kundalis', e);
    }

    try {
      setIsCloudLoading(true);
      const cloudRecords = await fetchUserKundalisFromCloud();
      if (Array.isArray(cloudRecords) && cloudRecords.length > 0) {
        const map = new Map<string, SavedKundali>();
        localList.forEach((item) => map.set(item.input.name + item.input.birthDate, item));
        cloudRecords.forEach((rec) => {
          if (!rec?.input?.name || !rec?.input?.birthDate || !rec?.result) return;
          const key = rec.input.name + rec.input.birthDate;
          map.set(key, {
            id: rec.id,
            timestamp: rec.timestamp,
            input: rec.input,
            result: rec.result,
            isCloudSynced: true,
          });
        });
        const merged = Array.from(map.values()).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        setSavedKundalis(merged);
        try {
          localStorage.setItem('astrology_saved_kundalis', JSON.stringify(merged));
        } catch (_) {}
      }
    } catch (err) {
      console.warn('Could not fetch from Firestore:', err);
    } finally {
      setIsCloudLoading(false);
    }
  };

  useEffect(() => {
    loadSavedProfiles();
  }, []);

  const handleCalculate = (input: KundaliInput) => {
    setCalcError(null);

    setIsCalculating(true);
    setTimeout(async () => {
      try {
        const result = calculateFullKundali(input);
        if (!result) {
          throw new Error('Null result returned');
        }
        setCurrentInput(input);
        setCurrentResult(result);

        // Update matching saved record in place if editing
        if (editingId) {
          const updatedList = savedKundalis.map((item) =>
            item.id === editingId
              ? { ...item, timestamp: Date.now(), input, result }
              : item
          );
          setSavedKundalis(updatedList);
          try {
            localStorage.setItem('astrology_saved_kundalis', JSON.stringify(updatedList));
          } catch (_) {}
        }

        setIsEditing(false);
        setEditingId(null);
        setEditingInput(null);

        if (onKundaliChange) {
          onKundaliChange(result, input);
        }

        try {
          sessionStorage.setItem('active_kundali', JSON.stringify({ input, result }));
        } catch (_) {}
      } catch (err: any) {
        console.error('Calculation error:', err);
        setCalcError(err?.message || 'कुण्डली गणनामा समस्या आयो। कृपया पुनः प्रयास गर्नुहोस्।');
      } finally {
        setIsCalculating(false);
      }
    }, 150);
  };

  const handleStartEditCurrent = () => {
    if (!currentInput) return;
    const match = savedKundalis.find(
      (k) => k.input.name === currentInput.name && k.input.birthDate === currentInput.birthDate
    );
    setEditingId(match?.id || null);
    setEditingInput(currentInput);
    setIsEditing(true);
    setCalcError(null);
  };

  const handleStartEditSaved = (saved: SavedKundali, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(saved.id);
    setEditingInput(saved.input);
    setIsEditing(true);
    setCalcError(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    setEditingInput(null);
  };

  const handleLoadSaved = (saved: SavedKundali) => {
    setIsEditing(false);
    setEditingId(null);
    setEditingInput(null);
    setCurrentInput(saved.input);
    setCurrentResult(saved.result);
    if (onKundaliChange) {
      onKundaliChange(saved.result, saved.input);
    }
    try {
      sessionStorage.setItem('active_kundali', JSON.stringify({ input: saved.input, result: saved.result }));
    } catch (_) {}
  };

  const handleDeleteSaved = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedKundalis.filter((k) => k.id !== id);
    setSavedKundalis(updated);
    try {
      localStorage.setItem('astrology_saved_kundalis', JSON.stringify(updated));
      await deleteKundaliFromCloud(id);
    } catch (err) {
      console.error('Error deleting kundali profile', err);
    }
  };

  const handleNewCalculation = () => {
    setIsEditing(false);
    setEditingId(null);
    setEditingInput(null);
    setCurrentInput(null);
    setCurrentResult(null);
    if (onKundaliChange) {
      onKundaliChange(null, null);
    }
    try {
      sessionStorage.removeItem('active_kundali');
    } catch (_) {}
  };

  const d1Chart = useMemo(() => {
    return currentResult?.divisionalCharts?.find((c) => c.type === 'D1' || c.code === 'D1') || null;
  }, [currentResult]);

  const d9Chart = useMemo(() => {
    return currentResult?.divisionalCharts?.find((c) => c.type === 'D9' || c.code === 'D9') || null;
  }, [currentResult]);

  const planetList = currentResult?.planetPositions || [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-amber-950 via-amber-900 to-amber-950 border border-amber-800/80 rounded-2xl p-4 sm:p-5 text-amber-50 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-amber-100">
                {lang === 'ne' ? 'कुण्डली निर्माण गर्नुहोस्' : 'Create Kundali'}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dasha Sub-menu Button right next to Kundali */}
            <button
              type="button"
              onClick={() => {
                if (onOpenDasha) {
                  onOpenDasha();
                } else {
                  setActiveSubView(activeSubView === 'dasha' ? 'charts' : 'dasha');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-serif font-bold transition-all active:scale-95 flex items-center gap-1.5 shadow-md cursor-pointer ${
                activeSubView === 'dasha'
                  ? 'bg-amber-400 text-stone-950 shadow-amber-500/20 ring-2 ring-amber-300'
                  : 'bg-amber-600/90 hover:bg-amber-500 text-stone-950 border border-amber-300'
              }`}
            >
              <Clock className="w-4 h-4 text-stone-950" />
              <span>{lang === 'ne' ? 'दशा (विंशोत्तरी, त्रिभागी, योगिनी)' : 'Dasha Systems'}</span>
            </button>

            {currentResult && currentInput && !isEditing && (
              <>
                <button
                  type="button"
                  onClick={handleStartEditCurrent}
                  className="px-3.5 py-2 bg-amber-800/90 hover:bg-amber-700 text-amber-100 text-xs font-bold rounded-xl border border-amber-500/80 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{lang === 'ne' ? 'विवरण सच्याउनुहोस्' : 'Edit Details'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNewCalculation}
                  className="px-3.5 py-2 bg-amber-900/80 hover:bg-amber-800 text-amber-200 text-xs font-bold rounded-xl border border-amber-700/80 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Calculator className="w-4 h-4" />
                  <span>{lang === 'ne' ? 'नयाँ विवरण' : 'New Calculation'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-amber-700/80 hover:bg-amber-600 text-amber-100 text-xs font-bold rounded-xl border border-amber-500/80 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{lang === 'ne' ? 'प्रिन्ट गर्नुहोस्' : 'Print'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {calcError && (
        <div className="p-4 bg-red-950/80 border border-red-700/60 rounded-xl text-red-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{calcError}</span>
          </div>
        </div>
      )}

      {currentResult && currentInput && !isEditing ? (
        <div className="space-y-6">
          {/* Person Summary Banner */}
          <div className="bg-amber-950/60 border border-amber-800/60 rounded-2xl p-4 sm:p-5 shadow-lg flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 text-stone-950 font-serif font-black text-xl flex items-center justify-center shadow-md shrink-0">
                {currentInput.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-amber-100 flex items-center gap-2">
                  <span>{currentInput.name}</span>
                  <span className="text-xs font-sans font-medium px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-300 border border-amber-700/50">
                    {currentInput.gender === 'male' ? (lang === 'ne' ? 'पुरुष' : 'Male') : (lang === 'ne' ? 'महिला' : 'Female')}
                  </span>
                </h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-amber-300/80 mt-0.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    <span>{currentInput.birthDate}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{currentInput.birthTime}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>{currentInput.birthPlace}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Panchang & Lagna Info */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <div className="px-3 py-1.5 bg-amber-900/40 border border-amber-800/60 rounded-xl text-center">
                <span className="text-[10px] text-amber-400/80 block">{lang === 'ne' ? 'जन्म लग्न' : 'Lagna'}</span>
                <span className="font-serif font-bold text-amber-100">{currentResult.panchanga.ascendantNe || 'लग्न'}</span>
              </div>
              <div className="px-3 py-1.5 bg-amber-900/40 border border-amber-800/60 rounded-xl text-center">
                <span className="text-[10px] text-amber-400/80 block">{lang === 'ne' ? 'जन्म राशि' : 'Moon Sign'}</span>
                <span className="font-serif font-bold text-amber-100">{currentResult.panchanga.moonSignNe || 'राशि'}</span>
              </div>
              <div className="px-3 py-1.5 bg-amber-900/40 border border-amber-800/60 rounded-xl text-center">
                <span className="text-[10px] text-amber-400/80 block">{lang === 'ne' ? 'जन्म नक्षत्र' : 'Nakshatra'}</span>
                <span className="font-serif font-bold text-amber-100">{currentResult.panchanga.nakshatraNe || 'नक्षत्र'}</span>
              </div>
            </div>
          </div>

          {/* Sub-menu inside Kundali: [अबकहडाचक्र], [विवरण], [कुण्डली चक्र], [दशा चक्र], [पञ्चाङ्ग] */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 border-b border-amber-800/60 pb-3">
            {[
              { id: 'avakahada', labelNe: 'अबकहडाचक्र', labelEn: 'Avakahada', icon: Compass },
              { id: 'vivaran', labelNe: 'विवरण', labelEn: 'Birth Details', icon: Info },
              { id: 'charts', labelNe: 'कुण्डली चक्र', labelEn: 'Kundali Charts', icon: Sparkles },
              { id: 'dasha', labelNe: 'दशा चक्र', labelEn: 'Dasha Systems', icon: Clock },
              { id: 'panchanga', labelNe: 'पञ्चाङ्ग', labelEn: 'Panchanga', icon: Calendar },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSubView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSubView(tab.id as KundaliSubView)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-serif font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-stone-950 shadow-md ring-2 ring-amber-300'
                      : 'bg-stone-900/90 text-amber-200/90 hover:bg-amber-900/60 border border-amber-800/60 hover:text-amber-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-stone-950' : 'text-amber-400'}`} />
                  <span>{lang === 'ne' ? tab.labelNe : tab.labelEn}</span>
                </button>
              );
            })}
          </div>

          {(activeSubView === 'avakahada' || activeSubView === 'vivaran' || activeSubView === 'panchanga') && (
            <div className="animate-fadeIn">
              <KundaliDetailsCard
                result={currentResult}
                input={currentInput}
                lang={lang}
                activeTab={activeSubView}
              />
            </div>
          )}

          {activeSubView === 'charts' && (
            <div className="space-y-6">
              {/* Chart Visual Style Selector */}
              <div className="flex flex-wrap items-center justify-between bg-amber-950/80 p-3 rounded-xl border border-amber-800/60 gap-3">
                <span className="text-xs font-semibold text-amber-200">
                  {lang === 'ne' ? 'कुण्डली चित्र शैली छनौट गर्नुहोस्:' : 'Select Kundali Visual Style:'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChartStyle('north')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartStyle === 'north'
                        ? 'bg-amber-500 text-stone-950 shadow-sm'
                        : 'bg-amber-900/40 text-amber-300 border border-amber-700'
                    }`}
                  >
                    {lang === 'ne' ? 'उत्तर भारतीय (North)' : 'North Indian'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartStyle('south')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      chartStyle === 'south'
                        ? 'bg-amber-500 text-stone-950 shadow-sm'
                        : 'bg-amber-900/40 text-amber-300 border border-amber-700'
                    }`}
                  >
                    {lang === 'ne' ? 'दक्षिण भारतीय (South)' : 'South Indian'}
                  </button>
                </div>
              </div>

              {/* 2 PRIMARY KUNDALI CHARTS: LAGNA KUNDALI (D1) & NAVAMSHA KUNDALI (D9) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Main Lagna Kundali (D1) */}
                <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-800/50">
                    <h3 className="font-serif font-bold text-amber-100 text-sm sm:text-base flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{lang === 'ne' ? '१. जन्म लग्न कुण्डली (D1)' : '1. Birth Lagna Chart (D1)'}</span>
                    </h3>
                    <span className="text-[11px] bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded-full border border-amber-700/50 font-mono">
                      D-1
                    </span>
                  </div>

                  {chartStyle === 'north' ? (
                    <KundaliChartNorth
                      houses={
                        d1Chart
                          ? d1Chart.houses.map((h) => ({
                              house: h.houseNum,
                              sign: h.signNe,
                              planets: h.planets
                            }))
                          : []
                      }
                      planetPositions={planetList}
                      lagnaSignIndex={d1Chart?.houses[0]?.signIndex || 0}
                      lang={lang}
                      title={lang === 'ne' ? '१. जन्म लग्न कुण्डली (D1)' : '1. Main Birth Lagna Chart (D1)'}
                    />
                  ) : (
                    <KundaliChartSouth
                      planetPositions={planetList}
                      lang={lang}
                      title={lang === 'ne' ? '१. जन्म लग्न कुण्डली (D1)' : '1. Main Birth Lagna Chart (D1)'}
                    />
                  )}
                </div>

                {/* 2. Navamsha Kundali (D9) */}
                <div className="bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-amber-800/50">
                    <h3 className="font-serif font-bold text-amber-100 text-sm sm:text-base flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{lang === 'ne' ? '२. नवमांश कुण्डली (D9)' : '2. Navamsha Chart (D9)'}</span>
                    </h3>
                    <span className="text-[11px] bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded-full border border-amber-700/50 font-mono">
                      D-9
                    </span>
                  </div>

                  {chartStyle === 'north' ? (
                    <KundaliChartNorth
                      houses={
                        d9Chart
                          ? d9Chart.houses.map((h) => ({
                              house: h.houseNum,
                              sign: h.signNe,
                              planets: h.planets
                            }))
                          : []
                      }
                      planetPositions={planetList}
                      lagnaSignIndex={d9Chart?.houses[0]?.signIndex || 0}
                      lang={lang}
                      title={lang === 'ne' ? '२. नवमांश कुण्डली (D9)' : '2. Navamsa Chart (D9)'}
                    />
                  ) : (
                    <KundaliChartSouth
                      planetPositions={planetList}
                      lang={lang}
                      title={lang === 'ne' ? '२. नवमांश कुण्डली (D9)' : '2. Navamsa Chart (D9)'}
                    />
                  )}
                </div>
              </div>

              {/* TALA GRAHA STHITI: PLANETARY POSITIONS TABLE (Directly below the 3 Kundalis) */}
              <div>
                <PlanetaryPositionsTable planetPositions={planetList} lang={lang} />
              </div>

              {/* Link to 17 Kundali & China for full Shodashvarga & Predictions */}
              {onOpenChina17 && (
                <div className="bg-gradient-to-r from-amber-900/60 via-amber-800/40 to-amber-900/60 border border-amber-700/80 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <h4 className="font-serif font-bold text-amber-100 text-base flex items-center justify-center sm:justify-start gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>{lang === 'ne' ? 'पूरा चिना (१७ कुण्डली सहितको चिना) हेर्न चाहनुहुन्छ?' : 'Want Full Cheena with 17 Divisional Charts?'}</span>
                    </h4>
                    <p className="text-xs text-amber-300/80 max-w-xl">
                      {lang === 'ne'
                        ? 'सम्पूर्ण १६ वर्ग कुण्डली (षोडशवर्ग), विंशोत्तरी/त्रिभागी दशा र पूरा परम्परागत नेपाली चिना प्रिन्टका लागि सदस्यता लिनुहोस्।'
                        : 'Explore all 16 Divisional Charts, Vimshottari Dasha, and Full Traditional Cheena with active membership.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isSubscribed) {
                        openSubscriptionModal(lang === 'ne' ? 'पूरा चिना (१७ कुण्डली सहितको चिना)' : 'Full Cheena (17 Kundali)');
                      } else if (onOpenChina17) {
                        onOpenChina17();
                      }
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-serif font-bold text-xs sm:text-sm shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <span>{lang === 'ne' ? 'पूरा चिना (१७ कुण्डली सहितको चिना) खोल्नुहोस्' : 'Open Full Cheena (17 Kundali)'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {activeSubView === 'dasha' && (
            /* Dasha View: Vimshottari, Tribhagi, Yogini */
            <div className="animate-fadeIn">
              <DashaDashboard
                dashaHierarchy={currentResult.dashaHierarchy || []}
                tribhagiDashaHierarchy={currentResult.tribhagiDashaHierarchy || []}
                yoginiDashaHierarchy={currentResult.yoginiDashaHierarchy || []}
                unDeductedDashas={currentResult.unDeductedDashas}
                birthDate={currentInput.birthDate}
                lang={lang}
              />
            </div>
          )}
        </div>
      ) : (
        /* Birth Details Entry Form & Saved Kundalis List */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Entry Form */}
          <div className="lg:col-span-8 space-y-3">
            {isEditing && editingInput && (
              <div className="px-4 py-2.5 bg-amber-900/40 border border-amber-500/60 rounded-xl text-xs text-amber-200 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-medium">
                  <Pencil className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    {lang === 'ne'
                      ? `"${editingInput.name}" को जन्म विवरण सच्याउनुहोस् र अपडेट गर्नुहोस्`
                      : `Editing birth details for "${editingInput.name}"`}
                  </span>
                </span>
              </div>
            )}
            <BirthDetailsForm
              lang={lang}
              onSubmit={handleCalculate}
              initialValues={isEditing ? (editingInput || currentInput || undefined) : undefined}
              submitButtonText={
                isEditing
                  ? (lang === 'ne' ? 'अपडेट गरी कुण्डली बनाउनुहोस्' : 'Update Kundali')
                  : undefined
              }
              onCancel={isEditing ? handleCancelEdit : undefined}
              isCalculating={isCalculating}
            />
          </div>

          {/* Saved Profiles Side Panel */}
          <div className="lg:col-span-4 bg-gradient-to-b from-amber-950/90 to-black/95 border border-amber-800/60 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-amber-800/50">
              <h3 className="font-serif font-bold text-amber-100 text-base flex items-center gap-2">
                <History className="w-4 h-4 text-amber-400" />
                <span>
                  {lang === 'ne' ? 'सुरक्षित कुण्डलीहरू' : 'Saved Profiles'}
                </span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadSavedProfiles}
                  disabled={isCloudLoading}
                  className="p-1 text-amber-400 hover:text-amber-200 hover:bg-amber-900/50 rounded-lg transition-colors"
                  title="रिफ्रेस गर्नुहोस् (Sync Cloud)"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCloudLoading ? 'animate-spin' : ''}`} />
                </button>
                <span className="text-[11px] bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded-full font-mono">
                  {savedKundalis.length}
                </span>
              </div>
            </div>

            {savedKundalis.length === 0 ? (
              <div className="text-center py-8 text-amber-400/60 text-xs space-y-2">
                <Calculator className="w-8 h-8 mx-auto text-amber-600/40" />
                <p>
                  {lang === 'ne'
                    ? 'हाल कुनै सुरक्षित कुण्डली छैन। बायाँ फारम भरी नयाँ कुण्डली गणना गर्नुहोस्।'
                    : 'No saved profiles yet. Fill out the form to view Lagna & Navamsha charts.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {savedKundalis.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleLoadSaved(item)}
                    className="p-3 bg-amber-900/20 hover:bg-amber-800/40 border border-amber-800/50 hover:border-amber-500 rounded-xl transition-all cursor-pointer group flex items-center justify-between"
                  >
                    <div className="space-y-0.5">
                      <span className="font-serif font-bold text-sm text-amber-100 group-hover:text-amber-300 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                        <span>{item.input.name}</span>
                        {item.isCloudSynced && (
                          <span title="Cloud Synced">
                            <Cloud className="w-3 h-3 text-amber-400 inline" />
                          </span>
                        )}
                      </span>
                      <p className="text-[11px] text-amber-300/80">
                        {item.input.birthDate} | {item.input.birthPlace}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleStartEditSaved(item, e)}
                        className="p-1.5 text-amber-400/80 hover:text-amber-100 hover:bg-amber-950 rounded-lg transition-colors cursor-pointer"
                        title={lang === 'ne' ? 'सच्याउनुहोस् (Edit)' : 'Edit'}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSaved(item.id, e)}
                        className="p-1.5 text-amber-500/60 hover:text-red-400 hover:bg-amber-950 rounded-lg transition-colors cursor-pointer"
                        title="हटाउनुहोस् (Delete)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface KundaliDetailsCardProps {
  result: KundaliResult;
  input: KundaliInput;
  lang: Language;
  activeTab?: 'avakahada' | 'vivaran' | 'panchanga';
}

const NAKSHATRA_SYLLABLES: Record<string, { letters: string[]; allText: string; asanaNe: string; asanaEn: string }> = {
  'अश्विनी': { letters: ['चू', 'चे', 'चो', 'ला'], allText: 'चू, चे, चो, ला', asanaNe: 'अश्व', asanaEn: 'Horse' },
  'भरणी': { letters: ['ली', 'लू', 'ले', 'लो'], allText: 'ली, लू, ले, लो', asanaNe: 'गज', asanaEn: 'Elephant' },
  'कृत्तिका': { letters: ['अ', 'ई', 'उ', 'ए'], allText: 'अ, ई, उ, ए', asanaNe: 'मेष', asanaEn: 'Ram' },
  'रोहिणी': { letters: ['ओ', 'वा', 'वी', 'वू'], allText: 'ओ, वा, वी, वू', asanaNe: 'सर्प', asanaEn: 'Serpent' },
  'मृगशिरा': { letters: ['वे', 'वो', 'का', 'की'], allText: 'वे, वो, का, की', asanaNe: 'मृग', asanaEn: 'Deer' },
  'आर्द्रा': { letters: ['कु', 'घ', 'ङ', 'छ'], allText: 'कु, घ, ङ, छ', asanaNe: 'श्वान', asanaEn: 'Dog' },
  'पुनर्वसु': { letters: ['के', 'को', 'हा', 'ही'], allText: 'के, को, हा, ही', asanaNe: 'मार्जार', asanaEn: 'Cat' },
  'पुष्य': { letters: ['हू', 'हे', 'हो', 'डा'], allText: 'हू, हे, हो, डा', asanaNe: 'मेष', asanaEn: 'Ram' },
  'अश्लेषा': { letters: ['डी', 'डू', 'डे', 'डो'], allText: 'डी, डू, डे, डो', asanaNe: 'मूषक', asanaEn: 'Rat' },
  'मघा': { letters: ['मा', 'मी', 'मू', 'मे'], allText: 'मा, मी, मू, मे', asanaNe: 'सिंह', asanaEn: 'Lion' },
  'पूर्वाफाल्गुनी': { letters: ['मो', 'टा', 'टी', 'टू'], allText: 'मो, टा, टी, टू', asanaNe: 'व्याघ्र', asanaEn: 'Tiger' },
  'उत्तराफाल्गुनी': { letters: ['टे', 'टो', 'पा', 'पी'], allText: 'टे, टो, पा, पी', asanaNe: 'गौ', asanaEn: 'Cow' },
  'हस्त': { letters: ['पू', 'ष', 'ण', 'ठ'], allText: 'पू, ष, ण, ठ', asanaNe: 'महिष', asanaEn: 'Buffalo' },
  'चित्रा': { letters: ['पे', 'पो', 'रा', 'री'], allText: 'पे, पो, रा, री', asanaNe: 'व्याघ्र', asanaEn: 'Tiger' },
  'स्वाती': { letters: ['रू', 'रे', 'रो', 'ता'], allText: 'रू, रे, रो, ता', asanaNe: 'महिष', asanaEn: 'Buffalo' },
  'विशाखा': { letters: ['ती', 'तू', 'ते', 'तो'], allText: 'ती, तू, ते, तो', asanaNe: 'व्याघ्र', asanaEn: 'Tiger' },
  'अनुराधा': { letters: ['ना', 'नी', 'नू', 'ने'], allText: 'ना, नी, नू, ने', asanaNe: 'मृग', asanaEn: 'Deer' },
  'ज्येष्ठा': { letters: ['नो', 'या', 'यी', 'यू'], allText: 'नो, या, यी, यू', asanaNe: 'कच्छप', asanaEn: 'Tortoise' },
  'मूल': { letters: ['ये', 'यो', 'भा', 'भी'], allText: 'ये, यो, भा, भी', asanaNe: 'श्वान', asanaEn: 'Dog' },
  'पूर्वाषाढा': { letters: ['भू', 'धा', 'फा', 'ढा'], allText: 'भू, धा, फा, ढा', asanaNe: 'वानर', asanaEn: 'Monkey' },
  'उत्तराषाढा': { letters: ['भे', 'भो', 'जा', 'जी'], allText: 'भे, भो, जा, जी', asanaNe: 'नकुल', asanaEn: 'Mongoose' },
  'श्रवण': { letters: ['खी', 'खू', 'खे', 'खो'], allText: 'खी, खू, खे, खो', asanaNe: 'वानर', asanaEn: 'Monkey' },
  'धनिष्ठा': { letters: ['गा', 'गी', 'गू', 'गे'], allText: 'गा, गी, गू, गे', asanaNe: 'सिंह', asanaEn: 'Lion' },
  'शतभिषा': { letters: ['गो', 'सा', 'सी', 'सू'], allText: 'गो, सा, सी, सू', asanaNe: 'अश्व', asanaEn: 'Horse' },
  'पूर्वाभाद्रपदा': { letters: ['से', 'सो', 'दा', 'दी'], allText: 'से, सो, दा, दी', asanaNe: 'सिंह', asanaEn: 'Lion' },
  'उत्तराभाद्रपदा': { letters: ['दू', 'थ', 'झ', 'ञ'], allText: 'दू, थ, झ, ञ', asanaNe: 'गौ', asanaEn: 'Cow' },
  'रेवती': { letters: ['दे', 'दो', 'चा', 'ची'], allText: 'दे, दो, चा, ची', asanaNe: 'गज', asanaEn: 'Elephant' }
};

function toDevDigits(val: string | number): string {
  const digits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(val).replace(/\d/g, (d) => digits[parseInt(d, 10)]);
}

function formatTime12(timeStr: string, lang: Language): string {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  let h = parseInt(parts[0] || '0', 10);
  const m = parts[1] || '00';
  const s = parts[2] || '००';
  const isPM = h >= 12;
  h = h % 12;
  if (h === 0) h = 12;
  const hPad = String(h).padStart(2, '0');
  const periodNe = isPM ? 'अपराह्न (PM)' : 'पूर्वाह्न (AM)';
  const periodEn = isPM ? 'PM' : 'AM';
  if (lang === 'ne') {
    return `${toDevDigits(hPad)}:${toDevDigits(m)}:${toDevDigits(s)} ${periodNe}`;
  }
  return `${hPad}:${m}:${s} ${periodEn}`;
}

function calculateAge(birthDateStr: string, lang: Language): string {
  if (!birthDateStr) return '';
  try {
    const bDate = new Date(birthDateStr.trim().replace(/\//g, '-'));
    if (isNaN(bDate.getTime())) return '';
    const now = new Date();
    let years = now.getFullYear() - bDate.getFullYear();
    let months = now.getMonth() - bDate.getMonth();
    let days = now.getDate() - bDate.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthLastDay;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (lang === 'ne') {
      return `${toDevDigits(years)} वर्ष ${toDevDigits(months)} महिना ${toDevDigits(days)} दिन`;
    }
    return `${years} yrs ${months} mos ${days} days`;
  } catch {
    return '';
  }
}

function formatGeoCoords(lat: number, lon: number, lang: Language): string {
  const latDeg = Math.floor(Math.abs(lat));
  const latMin = Math.round((Math.abs(lat) - latDeg) * 60);
  const latDir = lat >= 0 ? (lang === 'ne' ? 'उ' : 'N') : (lang === 'ne' ? 'द' : 'S');

  const lonDeg = Math.floor(Math.abs(lon));
  const lonMin = Math.round((Math.abs(lon) - lonDeg) * 60);
  const lonDir = lon >= 0 ? (lang === 'ne' ? 'पू' : 'E') : (lang === 'ne' ? 'प' : 'W');

  if (lang === 'ne') {
    return `${toDevDigits(latDeg)} ${latDir} ${toDevDigits(latMin)} / ${toDevDigits(lonDeg)} ${lonDir} ${toDevDigits(lonMin)}`;
  }
  return `${latDeg}° ${latMin}' ${latDir} / ${lonDeg}° ${lonMin}' ${lonDir}`;
}

function formatGhatiColon(str?: string, defaultVal = '००:००:००'): string {
  if (!str) return defaultVal;
  if (str.includes(':')) {
    return toDevDigits(str.trim());
  }
  const nums = str.match(/\d+/g);
  if (!nums || nums.length === 0) return defaultVal;
  const g = String(nums[0] || '0').padStart(2, '0');
  const p = String(nums[1] || '0').padStart(2, '0');
  const v = String(nums[2] || '0').padStart(2, '0');
  return `${toDevDigits(g)}:${toDevDigits(p)}:${toDevDigits(v)}`;
}

const KundaliDetailsCard: React.FC<KundaliDetailsCardProps> = ({
  result,
  input,
  lang,
  activeTab = 'avakahada',
}) => {
  const cleanNak = (result.panchanga?.nakshatraNe || result.nakshatra || '').replace(/\(.*\)/, '').trim();
  const nakInfo = NAKSHATRA_SYLLABLES[cleanNak] || {
    letters: ['चू', 'चे', 'चो', 'ला'],
    allText: 'चू, चे, चो, ला',
    asanaNe: 'कच्छप',
    asanaEn: 'Tortoise'
  };

  const padNum = result.panchanga?.nakshatraPad || result.nakshatraPad || 1;
  const currentLetter = nakInfo.letters[(padNum - 1) % nakInfo.letters.length] || result.avakhada?.namakshar || 'या';
  const cleanMoonRashi = (result.panchanga?.moonSignNe || result.rashi || '').replace(/\(.*\)/, '').trim();

  const bsDate = input.calendarType === 'BS' ? input.birthDate : (result.bsBirthDate || '२०६३/०७/०९');
  const adDateFormatted = (() => {
    try {
      const d = new Date(input.calendarType === 'AD' ? input.birthDate : (result.birthDate || '2006-10-26'));
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return result.birthDate || 'Oct 26, 2006';
    }
  })();

  const ageStr = calculateAge(result.birthDate || input.birthDate, lang);
  const timeFormatted = formatTime12(input.birthTime || result.birthTime, lang);
  const ishtaKalaFormatted = formatGhatiColon(result.panchanga?.ishtaKalaGhatiPal, '०८:२०:०७');
  const bhayatStr = formatGhatiColon(result.panchanga?.nakshatraBhuktaGhatiPal, '३१:०८:२६');
  const bhabhogStr = formatGhatiColon(result.panchanga?.bhabhogaGhatiPal, '६३:००:४९');
  const bhayatBhabhogStr = `${bhayatStr} / ${bhabhogStr}`;

  return (
    <div className="space-y-4">
      <div className="bg-stone-900/95 border border-amber-800/70 rounded-3xl p-5 sm:p-7 shadow-2xl relative overflow-hidden backdrop-blur-md">
        {activeTab === 'avakahada' && (
          <div className="space-y-3.5 divide-y divide-amber-900/30">
            <div className="flex items-center justify-between text-sm sm:text-base pt-1">
              <span className="font-bold text-red-400 font-serif">{lang === 'ne' ? 'नाम' : 'Name'}</span>
              <span className="font-bold text-amber-100 font-serif">{result.name || input.name || 'Aaaaa'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-teal-400 font-serif">{lang === 'ne' ? 'नामाक्षर' : 'Name Syllable'}</span>
              <span className="font-semibold text-teal-200 font-serif">{currentLetter} - {cleanNak} ({toDevDigits(String(padNum).padStart(2, '0'))}) - {cleanMoonRashi}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-amber-400 font-serif">{lang === 'ne' ? 'नक्षत्राक्षर' : 'Nakshatra Letters'}</span>
              <span className="font-semibold text-amber-200 font-serif">{nakInfo.allText}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-indigo-300 font-serif">{lang === 'ne' ? 'तिथि' : 'Tithi'}</span>
              <span className="font-semibold text-indigo-200 font-serif">{result.panchanga?.chandraMasaNe || 'कार्तिक'} {result.panchanga?.pakshaNe || 'शुक्ल'} - {result.panchanga?.tithiNe || 'चतुर्थी'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-emerald-400 font-serif">{lang === 'ne' ? 'योग' : 'Yoga'}</span>
              <span className="font-semibold text-emerald-200 font-serif">{result.panchanga?.yogaNe || 'शोभन'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-purple-400 font-serif">{lang === 'ne' ? 'करण' : 'Karana'}</span>
              <span className="font-semibold text-purple-200 font-serif">{result.panchanga?.karanaNe || 'भद्रा'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-sky-400 font-serif">{lang === 'ne' ? 'गण' : 'Gana'}</span>
              <span className="font-semibold text-sky-200 font-serif">{result.avakhada?.gana || 'राक्षस'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-stone-300 font-serif">{lang === 'ne' ? 'नाडी' : 'Nadi'}</span>
              <span className="font-semibold text-stone-200 font-serif">{result.avakhada?.nadi || 'आद्य'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-amber-500 font-serif">{lang === 'ne' ? 'वर्ण / वैश्य' : 'Varna / Vashya'}</span>
              <span className="font-semibold text-amber-300 font-serif">{result.avakhada?.varna || 'विप्र'} / {result.avakhada?.vashya || 'कीट'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-cyan-400 font-serif">{lang === 'ne' ? 'योनि / आसन' : 'Yoni / Asana'}</span>
              <span className="font-semibold text-cyan-200 font-serif">{result.avakhada?.yoni || 'मृग'} / {nakInfo.asanaNe || 'कच्छप'}</span>
            </div>
          </div>
        )}

        {activeTab === 'vivaran' && (
          <div className="space-y-3.5 divide-y divide-amber-900/30">
            <div className="flex items-center justify-between text-sm sm:text-base pt-1">
              <span className="font-bold text-red-400 font-serif">{lang === 'ne' ? 'जन्म मिति' : 'Birth Date (BS)'}</span>
              <span className="font-bold text-red-200 font-mono">{bsDate}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-teal-400 font-serif">{lang === 'ne' ? 'ई.सं. मिति (AD)' : 'Date (AD)'}</span>
              <span className="font-semibold text-teal-200 font-mono">{adDateFormatted}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-amber-500 font-serif">{lang === 'ne' ? 'उमेर' : 'Age'}</span>
              <span className="font-semibold text-amber-200 font-serif">{ageStr}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-indigo-300 font-serif">{lang === 'ne' ? 'समय' : 'Birth Time'}</span>
              <span className="font-semibold text-indigo-200 font-mono">{timeFormatted}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-emerald-400 font-serif">{lang === 'ne' ? 'इष्टकाल समय' : 'Ishta Kala'}</span>
              <span className="font-semibold text-emerald-200 font-mono">{ishtaKalaFormatted}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-purple-400 font-serif">{lang === 'ne' ? 'बार' : 'Day of Week'}</span>
              <span className="font-semibold text-purple-200 font-serif">{result.panchanga?.varaNe || 'बिहीबार'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-sky-400 font-serif">{lang === 'ne' ? 'देश' : 'Country'}</span>
              <span className="font-semibold text-sky-200 font-serif">{input.birthPlace?.toLowerCase().includes('india') ? 'India' : 'Nepal'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-stone-300 font-serif">{lang === 'ne' ? 'जन्मस्थान' : 'Birth Place'}</span>
              <span className="font-semibold text-stone-200 font-serif">{result.birthPlace || input.birthPlace || 'Lalitpur'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-amber-500 font-serif">{lang === 'ne' ? 'अक्षांश / देशान्तर' : 'Latitude / Longitude'}</span>
              <span className="font-semibold text-amber-200 font-mono">{formatGeoCoords(result.latitude || input.latitude || 27.7, result.longitude || input.longitude || 85.3, lang)}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-cyan-400 font-serif">{lang === 'ne' ? 'भयात / भभोग' : 'Bhayat / Bhabhoga'}</span>
              <span className="font-semibold text-cyan-200 font-mono">{bhayatBhabhogStr}</span>
            </div>
          </div>
        )}

        {activeTab === 'panchanga' && (
          <div className="space-y-3.5 divide-y divide-amber-900/30">
            <div className="flex items-center justify-between text-sm sm:text-base pt-1">
              <span className="font-bold text-red-400 font-serif">{lang === 'ne' ? 'संवत्सर' : 'Samvatsara'}</span>
              <span className="font-semibold text-amber-100 font-serif">{result.panchanga?.samvatsaraNe || 'रौद्र'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-teal-400 font-serif">{lang === 'ne' ? 'अयन / ऋतु' : 'Ayana / Ritu'}</span>
              <span className="font-semibold text-teal-200 font-serif">{result.panchanga?.ayanaNe || 'दक्षिणायन'} / {result.panchanga?.rituNe || 'शरद'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-amber-400 font-serif">{lang === 'ne' ? 'मास / पक्ष' : 'Masa / Paksha'}</span>
              <span className="font-semibold text-amber-200 font-serif">{result.panchanga?.chandraMasaNe || 'कार्तिक'} ({result.panchanga?.pakshaNe || 'शुक्ल'})</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-indigo-300 font-serif">{lang === 'ne' ? 'तिथि' : 'Tithi'}</span>
              <span className="font-semibold text-indigo-200 font-serif">{result.panchanga?.tithiNe || 'चतुर्थी'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-emerald-400 font-serif">{lang === 'ne' ? 'नक्षत्र' : 'Nakshatra'}</span>
              <span className="font-semibold text-emerald-200 font-serif">{result.panchanga?.nakshatraNe || 'ज्येष्ठा'} (चरण {toDevDigits(padNum)})</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-purple-400 font-serif">{lang === 'ne' ? 'योग / करण' : 'Yoga / Karana'}</span>
              <span className="font-semibold text-purple-200 font-serif">{result.panchanga?.yogaNe || 'शोभन'} / {result.panchanga?.karanaNe || 'भद्रा'}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-sky-400 font-serif">{lang === 'ne' ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset'}</span>
              <span className="font-semibold text-sky-200 font-mono">{toDevDigits(result.panchanga?.sunrise || '०६:१२')} / {toDevDigits(result.panchanga?.sunset || '१७:२४')}</span>
            </div>
            <div className="flex items-center justify-between text-sm sm:text-base pt-3">
              <span className="font-bold text-cyan-400 font-serif">{lang === 'ne' ? 'दिनमान / रात्रिमान' : 'Dinamana / Ratrimana'}</span>
              <span className="font-semibold text-cyan-200 font-mono">{toDevDigits(result.panchanga?.dinamanaGhatiPal || 'घ. २८ प. ०२')} / {toDevDigits(result.panchanga?.ratrimanaGhatiPal || 'घ. ३१ प. ५८')}</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-stone-900/80 border border-stone-700/60 rounded-2xl p-3.5 px-4 text-xs sm:text-sm text-stone-300 flex items-center gap-2 shadow-sm">
        <span className="font-bold text-amber-300 font-serif shrink-0">
          {lang === 'ne' ? 'नोट :' : 'Note:'}
        </span>
        <span className="text-stone-300/90">
          {lang === 'ne' ? 'नोट लेख्न पहिले कुण्डली सेभ गर्नुहोस्।' : 'Please save Kundali before writing notes.'}
        </span>
      </div>
    </div>
  );
};

