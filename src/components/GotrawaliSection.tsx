import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Search,
  X,
  ArrowLeft,
  ChevronRight,
  Users,
  Sparkles,
  Copy,
  Check,
  ShieldCheck,
  ScrollText,
} from 'lucide-react';
import { Language } from '../types';
import {
  GOTRAWALI_DATA,
  GotrawaliEntry,
  getGotraById,
  searchGotrawali,
} from '../data/gotrawaliData';

interface GotrawaliExplorerProps {
  lang: Language;
  compact?: boolean;
}

const LINEAGE_TABS: {
  id: 'all' | GotrawaliEntry['lineageGroup'];
  labelNe: string;
  labelEn: string;
}[] = [
  { id: 'all', labelNe: 'सबै गोत्र', labelEn: 'All Gotras' },
  { id: 'saptarishi', labelNe: 'सप्तर्षि वंश', labelEn: 'Saptarishi' },
  { id: 'angiras', labelNe: 'आङ्गिरस वंश', labelEn: 'Angiras' },
  { id: 'bhrigu', labelNe: 'भृगु वंश', labelEn: 'Bhrigu' },
  { id: 'vishwamitra', labelNe: 'विश्वामित्र वंश', labelEn: 'Vishwamitra' },
  { id: 'other', labelNe: 'अन्य कुल–परम्परा', labelEn: 'Other Traditions' },
];

export const GotrawaliExplorer: React.FC<GotrawaliExplorerProps> = ({
  lang,
  compact = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [lineageFilter, setLineageFilter] = useState<'all' | GotrawaliEntry['lineageGroup']>('all');
  const [selectedGotraId, setSelectedGotraId] = useState<string | null>(null);
  const [copiedPravara, setCopiedPravara] = useState(false);

  const matches = useMemo(
    () => searchGotrawali(searchQuery, lineageFilter),
    [searchQuery, lineageFilter]
  );

  const selectedEntry = useMemo(
    () => (selectedGotraId ? getGotraById(selectedGotraId) : undefined),
    [selectedGotraId]
  );

  const surnameMatchCount = useMemo(
    () => matches.filter((m) => m.matchedBy === 'surname').length,
    [matches]
  );

  const handleCopyPravara = (entry: GotrawaliEntry) => {
    const text = `${entry.gotra} गोत्र | प्रवर: ${entry.pravara} | मूल ऋषि: ${entry.moolRishi} | वेद: ${entry.veda}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedPravara(true);
      setTimeout(() => setCopiedPravara(false), 2000);
    }).catch(() => {});
  };

  // Detailed Gotra + Pravara View (after opening a Gotra)
  if (selectedEntry) {
    const cleanQuery = searchQuery.trim().toLowerCase();
    return (
      <div className="space-y-4 animate-fadeIn">
        {/* Back button */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedGotraId(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-900/50 hover:bg-amber-800/70 border border-amber-700/60 text-amber-200 text-xs font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {lang === 'ne' ? 'सबै गोत्रावली सूचीमा फर्कनुहोस्' : 'Back to Gotrawali List'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleCopyPravara(selectedEntry)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-700/60 text-emerald-200 text-xs font-semibold transition-all cursor-pointer"
          >
            {copiedPravara ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>{lang === 'ne' ? 'कपि भयो!' : 'Copied!'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{lang === 'ne' ? 'गोत्र र प्रवर कपि गर्नुहोस्' : 'Copy Gotra & Pravara'}</span>
              </>
            )}
          </button>
        </div>

        {/* Gotra Header Card */}
        <div className="bg-gradient-to-br from-amber-950/90 via-stone-900/90 to-amber-950/90 rounded-2xl border-2 border-amber-600/60 p-5 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-800/60 pb-3">
            <div>
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                {lang === 'ne' ? selectedEntry.lineageLabelNe : selectedEntry.lineageLabelEn}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-amber-100 mt-0.5">
                {selectedEntry.gotra} गोत्र{' '}
                <span className="text-base font-sans text-amber-300 font-medium">
                  ({selectedEntry.gotraEn})
                </span>
              </h2>
              {selectedEntry.aliases.length > 0 && (
                <p className="text-xs text-amber-300/80 mt-1">
                  वैकल्पिक नाम / हिज्जे: {selectedEntry.aliases.join(', ')}
                </p>
              )}
            </div>

            <div className="bg-amber-900/50 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-200 shrink-0">
              <span className="text-[10px] text-amber-400 block font-semibold">प्रवर संख्या</span>
              <strong>{selectedEntry.pravaraCountNe}</strong>
            </div>
          </div>

          {/* Pravara Highlight Panel */}
          <div className="bg-amber-900/40 rounded-xl border border-amber-500/60 p-4 space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>
                {lang === 'ne'
                  ? 'शास्त्रीय प्रवर (Pravara Rishis):'
                  : 'Vedic Pravara Lineage:'}
              </span>
            </div>

            <p className="text-base sm:text-lg font-serif font-bold text-amber-100">
              {selectedEntry.pravara}
            </p>

            {/* Step-by-step Pravara Rishis */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
              {selectedEntry.pravaraRishis.map((rishiName, idx) => (
                <div
                  key={idx}
                  className="bg-amber-950/70 border border-amber-700/50 rounded-lg px-3 py-2 text-xs"
                >
                  <span className="text-[10px] text-amber-400 block font-semibold">
                    प्रवर ऋषि {idx + 1}
                  </span>
                  <strong className="text-amber-100">{rishiName}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Mool Rishi, Veda, Shakha, Sutra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-amber-900/30 p-3 rounded-xl border border-amber-800/50 space-y-0.5">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">मूल ऋषि (Mool Rishi)</span>
              <p className="font-semibold text-amber-100">{selectedEntry.moolRishi}</p>
            </div>
            <div className="bg-amber-900/30 p-3 rounded-xl border border-amber-800/50 space-y-0.5">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">वेद (Veda)</span>
              <p className="font-semibold text-amber-100">{selectedEntry.veda}</p>
            </div>
            <div className="bg-amber-900/30 p-3 rounded-xl border border-amber-800/50 space-y-0.5">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">शाखा (Shakha)</span>
              <p className="font-semibold text-amber-100">{selectedEntry.shakha}</p>
            </div>
            <div className="bg-amber-900/30 p-3 rounded-xl border border-amber-800/50 space-y-0.5">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">सूत्र (Sutra)</span>
              <p className="font-semibold text-amber-100">{selectedEntry.sutra}</p>
            </div>
          </div>

          {/* Sagotra Marriage / Ritual Guidance */}
          <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-xl p-3.5 text-xs text-emerald-100 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-300 block mb-0.5">
                सगोत्र तथा सप्रवर विवाह विचार:
              </span>
              <p className="leading-relaxed">{selectedEntry.sagotraRuleNe}</p>
            </div>
          </div>

          {/* Complete Surnames List */}
          <div className="bg-amber-950/70 rounded-xl border border-amber-800/60 p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-400" />
              <span>
                {lang === 'ne'
                  ? `यस गोत्रअन्तर्गत पर्ने प्रमुख थरहरू (${selectedEntry.surnames.length}):`
                  : `Surnames under ${selectedEntry.gotraEn} Gotra (${selectedEntry.surnames.length}):`}
              </span>
            </h3>

            <div className="flex flex-wrap gap-2">
              {selectedEntry.surnames.map((surname, idx) => {
                const isHighlighted =
                  cleanQuery.length > 0 && surname.toLowerCase().includes(cleanQuery);
                return (
                  <span
                    key={idx}
                    className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                      isHighlighted
                        ? 'bg-emerald-600/30 text-emerald-100 border-emerald-400 font-bold shadow-sm'
                        : 'bg-amber-900/40 text-amber-100 border-amber-700/50'
                    }`}
                  >
                    {surname}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="bg-amber-950/70 rounded-2xl border border-amber-800/60 p-3.5 sm:p-4 space-y-3">
        {/* Search Input (by Surname, Gotra, Pravara or Rishi) */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-amber-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'ne'
                ? 'थर (उदा. अधिकारी, पौडेल, थापा, घिमिरे, श्रेष्ठ) वा गोत्र नाम खोज्नुहोस्...'
                : 'Search by surname (e.g. Adhikari, Poudel, Thapa) or Gotra...'
            }
            className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm rounded-xl bg-stone-950/80 border border-amber-700/60 text-amber-100 placeholder-amber-300/60 focus:outline-none focus:border-amber-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={lang === 'ne' ? 'खोज मेटाउनुहोस्' : 'Clear search'}
              className="absolute right-3 top-2.5 text-amber-300/80 hover:text-amber-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Lineage Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {LINEAGE_TABS.map((tab) => {
            const active = lineageFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLineageFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-amber-950 border-amber-400 shadow'
                    : 'bg-amber-900/40 text-amber-200 border-amber-800/60 hover:bg-amber-800/50'
                }`}
              >
                {lang === 'ne' ? tab.labelNe : tab.labelEn}
              </button>
            );
          })}
        </div>

        {/* Dynamic Search Feedback Banner */}
        {searchQuery.trim() && (
          <div className="text-xs text-amber-200 bg-amber-900/40 border border-amber-700/50 rounded-xl px-3 py-2 flex items-center justify-between flex-wrap gap-2">
            <span>
              {surnameMatchCount > 0 ? (
                <>
                  ‘<strong className="text-amber-300">{searchQuery.trim()}</strong>’ थरसँग मिल्ने{' '}
                  <strong className="text-emerald-300">{matches.length}</strong> वटा गोत्र फेला परे।
                  गोत्र खोलेर प्रवर हेर्नुहोस्।
                </>
              ) : matches.length > 0 ? (
                <>
                  ‘<strong className="text-amber-300">{searchQuery.trim()}</strong>’ अनुसार{' '}
                  <strong className="text-emerald-300">{matches.length}</strong> वटा गोत्र फेला परे।
                </>
              ) : (
                <>
                  ‘<strong className="text-rose-300">{searchQuery.trim()}</strong>’ सँग मिल्ने गोत्र फेला परेन।
                </>
              )}
            </span>
            <span className="text-[11px] text-amber-300/80">
              कुल {GOTRAWALI_DATA.length} गोत्र उपलब्ध
            </span>
          </div>
        )}
      </div>

      {/* Gotra Cards Grid */}
      {matches.length === 0 ? (
        <div className="bg-amber-950/60 rounded-2xl border border-amber-800/50 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-amber-200">
            {lang === 'ne'
              ? 'माफ गर्नुहोस्, खोजिएको थर वा गोत्र फेला परेन।'
              : 'No matching Gotra or surname found.'}
          </p>
          <p className="text-xs text-amber-300/80">
            {lang === 'ne'
              ? 'नेपाली वा अङ्ग्रेजीमा थर (जस्तै: पौडेल, अधिकारी, थापा, घिमिरे, Khanal, Adhikari) टाइप गरी हेर्नुहोस्।'
              : 'Try searching by Nepali or English surname/Gotra name.'}
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-3 ${
            compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {matches.map(({ entry, matchedBy, matchedSurnames }) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelectedGotraId(entry.id)}
              className="group text-left bg-gradient-to-b from-amber-950/90 to-stone-900/90 hover:from-amber-900/70 hover:to-stone-900 rounded-2xl border border-amber-700/60 hover:border-amber-400 p-4 space-y-2.5 transition-all shadow-md hover:shadow-amber-900/30 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold font-serif text-amber-100 group-hover:text-amber-300 transition-colors">
                      {entry.gotra} गोत्र
                    </h3>
                    <span className="text-[11px] text-amber-300/80">
                      {entry.gotraEn} • {entry.moolRishi}
                    </span>
                  </div>
                  <span className="text-[10px] bg-amber-900/70 text-amber-300 border border-amber-700/60 px-2 py-0.5 rounded-md shrink-0">
                    {entry.veda.split('/')[0].trim()}
                  </span>
                </div>

                {/* Highlight matched surnames when searching by surname */}
                {matchedBy === 'surname' && matchedSurnames.length > 0 && (
                  <div className="bg-emerald-950/60 border border-emerald-700/60 rounded-lg px-2.5 py-1.5 text-[11px] text-emerald-200">
                    <span className="font-bold text-emerald-300">मिल्ने थर: </span>
                    <span>{matchedSurnames.join(', ')}</span>
                  </div>
                )}

                {/* Preview of surnames under this Gotra */}
                <p className="text-xs text-amber-200/85 line-clamp-2 leading-relaxed">
                  <span className="font-semibold text-amber-300">थरहरू: </span>
                  {entry.surnames.slice(0, 7).join(', ')}
                  {entry.surnames.length > 7 ? ` (+${entry.surnames.length - 7})` : ''}
                </p>
              </div>

              {/* Action prompt to open Pravara & full details */}
              <div className="pt-2 border-t border-amber-800/50 flex items-center justify-between text-xs">
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <ScrollText className="w-3.5 h-3.5" />
                  <span>{lang === 'ne' ? 'खोलेर प्रवर हेर्नुहोस्' : 'Open for Pravara'}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface GotrawaliSectionProps {
  lang: Language;
}

export const GotrawaliSection: React.FC<GotrawaliSectionProps> = ({ lang }) => {
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-950/90 via-amber-900/60 to-amber-950/90 rounded-2xl border-2 border-amber-600/60 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif text-amber-100">
              {lang === 'ne' ? 'विस्तृत वैदिक गोत्रावली एवं प्रवर कोष' : 'Comprehensive Vedic Gotrawali & Pravara'}
            </h1>
            <p className="text-xs text-amber-300/85 mt-1">
              {lang === 'ne'
                ? 'आफ्नो थर (Surname) वा गोत्र खोज्नुहोस् — गोत्र खोलेपछि शास्त्रीय प्रवर, मूल ऋषि, वेद, शाखा र सूत्र देखिनेछ।'
                : 'Search by surname or Gotra name — open any Gotra to view its Vedic Pravara, Rishis, Veda, Shakha, and Sutra.'}
            </p>
          </div>
        </div>

        <div className="bg-amber-900/50 border border-amber-700/60 rounded-xl px-3 py-2 text-xs text-amber-200 shrink-0 self-start sm:self-center">
          <strong className="text-amber-300">{GOTRAWALI_DATA.length}</strong> प्रमुख गोत्र •{' '}
          <strong className="text-amber-300">२५०+</strong> थर
        </div>
      </div>

      <GotrawaliExplorer lang={lang} />
    </div>
  );
};
