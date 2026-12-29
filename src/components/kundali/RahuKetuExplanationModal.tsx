import React from 'react';
import { X, BookOpen, CheckCircle, HelpCircle, Layers, Sparkles, Scale, Info } from 'lucide-react';
import { Language, RahuKetuVargaMode } from '../../types';

export const RAHU_KETU_CONJUNCTION_NOTES: Record<string, { ne: string; en: string }> = {
  D2: {
    ne: 'नोट: होरा (D2) मा कर्कट र सिंह राशि मात्र हुन्छन्। राहु र केतु १८०° विपरीत (समान सम/विषम राशि र समान अंश) हुने हुँदा BPHS नियम अनुसार दुवै एउटै होरामा पर्दछन्।',
    en: 'Note: Hora (D2) uses only Cancer and Leo. Since Rahu & Ketu share odd/even parity and identical degrees, BPHS places both in the same Hora.'
  },
  D16: {
    ne: 'नोट: षोडशांश (D16) चर/स्थिर/द्विस्वभाव राशिमा आधारित हुन्छ। ६ राशि पर उही स्वभाव (६%३=०) र समान अंश हुने हुँदा BPHS नियम अनुसार राहु र केतु एउटै राशिमा पर्दछन्।',
    en: 'Note: Shodashamsa (D16) groups signs as movable/fixed/dual. Since 6 mod 3 = 0 with identical degrees, BPHS places Rahu & Ketu in the same sign.'
  },
  D20: {
    ne: 'नोट: विंशांश (D20) चर/स्थिर/द्विस्वभाव राशिमा आधारित हुन्छ। ६ राशि पर उही स्वभाव (६%३=०) र समान अंश हुने हुँदा BPHS नियम अनुसार राहु र केतु एउटै राशिमा पर्दछन्।',
    en: 'Note: Vimsamsa (D20) groups signs as movable/fixed/dual. Since 6 mod 3 = 0 with identical degrees, BPHS places Rahu & Ketu in the same sign.'
  },
  D24: {
    ne: 'नोट: सिद्धांश (D24) विषममा सिंह र सममा कर्कटबाट गनिन्छ। राहु र केतुको सम/विषम प्रकृति र अंश समान हुने हुँदा BPHS नियम अनुसार दुवै एउटै राशिमा पर्दछन्।',
    en: 'Note: Siddhamsa (D24) counts from Leo (odd) or Cancer (even). Same parity and degrees place Rahu & Ketu in the same sign per BPHS.'
  },
  D30: {
    ne: 'नोट: त्रिंशांश (D30) सम/विषम राशिको अंश सीमामा आधारित हुन्छ। राहु र केतुको सम/विषम राशि र अंश समान हुने हुँदा BPHS नियम अनुसार दुवै एउटै राशिमा पर्दछन्।',
    en: 'Note: Trimsamsa (D30) depends on odd/even sign degree bounds. Same parity and degrees place Rahu & Ketu in the same sign per BPHS.'
  },
  D40: {
    ne: 'नोट: खवेदांश (D40) विषममा मेष र सममा तुलाबाट गनिन्छ। राहु र केतुको सम/विषम प्रकृति र अंश समान हुने हुँदा BPHS नियम अनुसार दुवै एउटै राशिमा पर्दछन्।',
    en: 'Note: Khavedamsa (D40) counts from Aries (odd) or Libra (even). Same parity and degrees place Rahu & Ketu in the same sign per BPHS.'
  },
  D45: {
    ne: 'नोट: अक्षवेदांश (D45) चर/स्थिर/द्विस्वभाव राशिमा आधारित हुन्छ। ६ राशि पर उही स्वभाव (६%३=०) र समान अंश हुने हुँदा BPHS नियम अनुसार राहु र केतु एउटै राशिमा पर्दछन्।',
    en: 'Note: Akshavedamsa (D45) groups signs as movable/fixed/dual. Since 6 mod 3 = 0 with identical degrees, BPHS places Rahu & Ketu in the same sign.'
  },
};

interface RahuKetuExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  currentMode: RahuKetuVargaMode;
  onModeChange: (mode: RahuKetuVargaMode) => void;
}

export const RahuKetuExplanationModal: React.FC<RahuKetuExplanationModalProps> = ({
  isOpen,
  onClose,
  lang,
  currentMode,
  onModeChange,
}) => {
  if (!isOpen) return null;

  const isNepali = lang === 'ne';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fadeIn"
    >
      <div className="relative w-full max-w-2xl bg-stone-900 border-2 border-amber-500/60 rounded-3xl shadow-2xl text-stone-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 border-b border-amber-700/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 rounded-xl border border-amber-500/40 text-amber-300">
              <BookOpen className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-amber-100 text-sm sm:text-base">
                {isNepali
                  ? 'D2, D16, D20, D24, D30, D40, D45 मा राहु-केतु एकै ठाउँ किन?'
                  : 'Why Rahu & Ketu Conjoin in D2, D16, D20, D24, D30, D40, D45?'}
              </h3>
              <p className="text-[11px] text-amber-300/80">
                {isNepali
                  ? 'बृहत्पाराशर होराशास्त्र (BPHS) तथा गणितीय प्रमाण'
                  : 'Brihat Parashara Hora Shastra & Mathematical Proof'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm font-sans leading-relaxed text-stone-200">
          {/* Quick Verdict Card */}
          <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-100 space-y-1.5 shadow-md">
            <div className="flex items-center gap-2 font-bold text-emerald-300 text-sm">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{isNepali ? 'शास्त्रीय सत्य तथा ठोस निष्कर्ष:' : 'Authoritative Astrological Finding:'}</span>
            </div>
            <p className="text-xs text-emerald-200/90 leading-normal">
              {isNepali
                ? 'यो गणनामा कुनै गल्ती वा त्रुटि भएको होइन। महर्षि पराशरको «बृहत्पाराशर होराशास्त्र» (BPHS) को मूल गणितीय नियम अनुसार नै D2, D16, D20, D24, D30, D40 र D45 जस्ता सम-हार्मोनिक वर्ग कुण्डलीहरूमा राहु र केतु स्वाभाविक तथा अनिवार्य रूपमा एउटै राशि/भावमा पर्दछन्। विश्वप्रसिद्ध वैदिक सफ्टवेयर «Jagannatha Hora» (पं. पी.भी.आर. नरसिंह राव) मा पनि यही शास्त्रीय मानक प्रयोग गरिएको छ।'
                : 'This is mathematically and traditionally 100% accurate per Maharshi Parashara\'s Brihat Parashara Hora Shastra (BPHS) and Jagannatha Hora software. In these 7 divisional charts (D2, D16, D20, D24, D30, D40, D45), parity and degree symmetry naturally places both nodes in the exact same divisional sign.'}
            </p>
          </div>

          {/* Mathematical & Shastric Reason Breakdown */}
          <div className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 space-y-3">
            <h4 className="font-serif font-bold text-amber-300 text-xs sm:text-sm flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>{isNepali ? '१. गणितीय तथ्य र सममिति (The Mathematical Principle):' : '1. Mathematical Symmetry:'}</span>
            </h4>
            <ul className="space-y-2 text-xs text-stone-300 list-disc list-inside">
              <li>
                <strong className="text-amber-200">{isNepali ? '१८०° को अक्ष र समान अंश:' : '180° Axis & Identical Degrees:'}</strong>{' '}
                {isNepali
                  ? 'लग्न कुण्डली (D1) मा राहु र केतु ठ्याक्कै १८०° (अर्थात ६ पूर्ण राशि) को दूरीमा हुन्छन्। त्यसैले राहु र केतु दुवैको राशिभित्रको अंश, कला र विकला (Degrees, Minutes, Seconds) सधैं ठ्याक्कै समान हुन्छ (उदाहरण: यदि राहु १०°१२\' मा छ भने केतु पनि १०°१२\' मै हुन्छ)।'
                  : 'In D1, Rahu and Ketu are exactly 180° (6 whole signs) apart, meaning their degree within their respective sign is always mathematically identical.'}
              </li>
              <li>
                <strong className="text-amber-200">{isNepali ? 'सम/विषम राशि समानता (Parity of Signs):' : 'Sign Parity:'}</strong>{' '}
                {isNepali
                  ? '६ अंक एउटा सम संख्या (Even Number) हो। त्यसैले यदि राहु विषम राशि (१, ३, ५, ७, ९, ११) मा भए केतु पनि विषम राशिमै हुन्छ (१+६=७, ३+६=९)। र राहु सम राशि (२, ४, ६, ८, १०, १२) मा भए केतु पनि सम राशिमै हुन्छ। यसर्थ दुवैको राशिप्रकृति सधैं समान हुन्छ।'
                  : 'Since 6 is an even number, both nodes always share the exact same odd/even parity.'}
              </li>
            </ul>
          </div>

          {/* Chart-by-Chart Explanation */}
          <div className="bg-stone-950/80 border border-stone-800 rounded-2xl p-4 space-y-3">
            <h4 className="font-serif font-bold text-amber-300 text-xs sm:text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>{isNepali ? '२. कुण्डली अनुसार पराशरी नियम (Chart-by-Chart Rules):' : '2. Chart-by-Chart Rules:'}</span>
            </h4>

            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 bg-stone-900 rounded-xl border border-stone-800">
                <span className="font-bold text-amber-300 block">
                  {isNepali ? '• D2 - होरा कुण्डली (Hora):' : '• D2 - Hora Chart:'}
                </span>
                <p className="text-stone-300 mt-1">
                  {isNepali
                    ? 'होरा कुण्डलीमा जम्मा २ वटा मात्र राशि हुन्छन्—कर्कट (चन्द्र) र सिंह (सूर्य)। विषम राशिमा ०°-१५° सूर्य र १५°-३०° चन्द्र; सम राशिमा उल्टो। राहु र केतुको सम/विषम राशि र अंश एउटै हुने भएकाले दुवै अनिवार्य रूपमा एउटै होरा (सूर्यको वा चन्द्रको) मा एकै ठाउँ पर्दछन्।'
                    : 'Hora divides a sign into only Cancer (Moon) and Leo (Sun). Since both nodes share sign parity and identical degrees, they both fall into the exact same sign (Leo or Cancer).'}
                </p>
              </div>

              <div className="p-2.5 bg-stone-900 rounded-xl border border-stone-800">
                <span className="font-bold text-amber-300 block">
                  {isNepali ? '• D16 (षोडशांश), D20 (विंशांश) र D45 (अक्षवेदांश):' : '• D16 (Shodashamsa), D20 (Vimsamsa) & D45 (Akshavedamsa):'}
                </span>
                <p className="text-stone-300 mt-1">
                  {isNepali
                    ? 'यी तीनै वर्ग चर/स्थिर/द्विस्वभाव राशिमा आधारित हुन्छन्। चर राशिको ६ राशि पर चर नै, स्थिरको पर स्थिर र द्विस्वभावको पर द्विस्वभाव पर्छ (किनकि ६ % ३ = ०)। दुवैको स्वभाव र अंश समान भएकाले प्रस्थान बिन्दु र भाग संख्या एउटै भई राहु र केतु सधैं एउटै राशिमा पर्दछन्।'
                    : 'All three count from Movable, Fixed, and Dual sign groups. Since 6 mod 3 = 0, both nodes always share the exact same category and identical degree division.'}
                </p>
              </div>

              <div className="p-2.5 bg-stone-900 rounded-xl border border-stone-800">
                <span className="font-bold text-amber-300 block">
                  {isNepali ? '• D24 - चतुर्विंशांश / सिद्धांश (Siddhamsa):' : '• D24 - Siddhamsa Chart:'}
                </span>
                <p className="text-stone-300 mt-1">
                  {isNepali
                    ? 'विषम राशि भए सिंहबाट र सम राशि भए कर्कटबाट गणना हुन्छ। राहु-केतुको सम/विषम प्रकृति समान र अंश समान भएकाले दुवै सधैं एउटै राशिमा पर्दछन्।'
                    : 'Counts from Leo for odd signs and Cancer for even signs. Same parity and degrees lead to the exact same sign.'}
                </p>
              </div>

              <div className="p-2.5 bg-stone-900 rounded-xl border border-stone-800">
                <span className="font-bold text-amber-300 block">
                  {isNepali ? '• D30 (त्रिंशांश) र D40 (खवेदांश):' : '• D30 (Trimsamsa) & D40 (Khavedamsa):'}
                </span>
                <p className="text-stone-300 mt-1">
                  {isNepali
                    ? 'D30 पाँच ग्रहहरूको विषम/सम अंश सीमा (५°, ५°, ८°, ७°, ५° तथा ५°, ७°, ८°, ५°, ५°) मा आधारित हुन्छ भने D40 विषममा मेषबाट र सममा तुलाबाट गनिन्छ। दुवैमा सम/विषम राशि र अंश एउटै हुने भएकाले राहु र केतु सधैं एउटै राशि र भावमा पर्दछन्।'
                    : 'D30 uses odd/even planetary bounds (5°, 5°, 8°, 7°, 5° and 5°, 7°, 8°, 5°, 5°) and D40 starts from Aries/Libra by odd/even parity. Same parity and degree produces the exact same sign.'}
                </p>
              </div>

              <div className="p-2.5 bg-amber-950/40 rounded-xl border border-amber-800/40 text-[11px] text-amber-300/90">
                {isNepali
                  ? '📌 टिप्पणी: पराशरी षोडशवर्ग (१६ वर्ग) परम्परामा D34 वर्ग हुँदैन; D24 (सिद्धांश), D27 (भांश), D30 (त्रिंशांश) र D40 (खवेदांश) हुन्छन्।'
                  : '📌 Note: D34 is not a standard Parashari divisional chart; standard ones include D24, D27, D30, and D40.'}
              </div>
            </div>
          </div>

          {/* User Mode Preference Selector */}
          <div className="bg-amber-950/50 border border-amber-600/60 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 font-bold text-amber-200 text-xs sm:text-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{isNepali ? 'तपाईंको रोजाइ अनुसार हेर्ने विकल्प:' : 'Choose Your Preferred Display Mode:'}</span>
            </div>
            <p className="text-xs text-stone-300">
              {isNepali
                ? 'यदि तपाईंलाई परम्परागत दृष्टिले केतु सधैं राहुको ठीक १८०° विपरीत (सातौं भाव) मै देख्न मन पर्छ भने तलको बटन थिची तुरुन्तै परिवर्तन गर्न सक्नुहुन्छ:'
                : 'If you prefer Ketu to be visually placed in the 7th house (180° opposite) from Rahu in all divisional charts, select below:'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onModeChange('parashari')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  currentMode === 'parashari'
                    ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400/50 text-amber-200'
                    : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span>{isNepali ? '📐 शास्त्रीय पाराशरी (सिफारिस)' : '📐 Parashari Mathematical'}</span>
                    {currentMode === 'parashari' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 font-bold">
                        {isNepali ? 'सक्रिय' : 'Active'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-400 mt-1">
                    {isNepali
                      ? 'BPHS र जगन्नाथ होरा मानक (D2, D16, D20, D24, D30, D40, D45 मा एकै ठाउँ)'
                      : 'Pure BPHS math (conjoins in D2, D16, D20, D24, D30, D40, D45)'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onModeChange('opposite')}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  currentMode === 'opposite'
                    ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400/50 text-amber-200'
                    : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span>{isNepali ? '🔄 सधैं आमने-सामने (७ औं भाव)' : '🔄 Always 7th House (Opposite)'}</span>
                    {currentMode === 'opposite' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 font-bold">
                        {isNepali ? 'सक्रिय' : 'Active'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-400 mt-1">
                    {isNepali
                      ? 'सबै वर्ग कुण्डलीमा केतुलाई राहुको ठीक सातौं भावमा राख्ने'
                      : 'Ketu is placed strictly in 7th house from Rahu in all vargas'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-stone-950 border-t border-stone-800 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-stone-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-amber-400" />
            <span>{isNepali ? 'सेटिंग्समा सुरक्षित हुन्छ' : 'Saved automatically'}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            {isNepali ? 'बुझें / बन्द गर्नुहोस्' : 'Understood / Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
