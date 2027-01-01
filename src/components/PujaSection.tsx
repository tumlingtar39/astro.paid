import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ListOrdered,
  Loader2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { Language } from '../types';
import {
  detectBrowserTimezoneSync,
  getAstronomicalPanchang,
  resolvePanchangLocation,
  toDevanagariDigits,
} from '../utils/panchang';
import {
  createDefaultSankalpaInput,
  resolveLiveSankalpaBlockSegments,
  resolveLiveSankalpaBlockText,
  SankalpaInput,
  SankalpaSegmentKind,
} from '../utils/sankalpaEngine';
import {
  AgnisthapanaChapter,
  BhagavataSkandhaKey,
  calculatePanchagavyaQuantities,
  formatAgnisthapanaText,
  formatBhagavadGitaText,
  formatDurgaSaptashatiText,
  formatJanmotsavaVidhiText,
  formatNagaPujaText,
  formatNavagrahaPujaText,
  formatRudriText,
  formatSaptahMandapText,
  formatShilanyasVidhiText,
  formatShantikadhyayaText,
  formatVastuShantiText,
  formatVivahPaddhatiText,
  formatMandalChakraText,
  formatHinduVivahDarpanText,
  formatBhagavataMahapuranaText,
  formatDeviBhagavataText,
  formatHinduDharmaVigyanaText,
  getAllCachedBhagavataSkandhas,
  getAllCachedPujaChapters,
  getCachedBhagavataSkandha,
  getCachedPujaChapters,
  loadBhagavataMahapuranaChapters,
  loadBhagavataSkandhaChapters,
  loadPujaChapters,
  PANCHAGAVYA_SCRIPTURAL_VERSES,
  PanchagavyaUnit,
  PujaSubMenu,
} from '../utils/pujaEngine';
import { recordOpenedPujaMenu } from '../utils/tabPrefetch';
import { MandalChakraDiagramForChapter } from './MandalChakraDiagrams';
import { useBackButtonHandler } from '../utils/backNavigation';

interface PujaSectionProps {
  lang: Language;
  scope?: 'karma' | 'path';
  initialSubMenu?: PujaSubMenu | null;
  navigationKey?: number;
  isVisible?: boolean;
  onBackHome?: () => void;
}

const SANKALPA_STORAGE_KEY = 'jyotish_sankalpa_profile_v1';

function loadSavedSankalpaProfile(location = resolvePanchangLocation('Kathmandu')): SankalpaInput {
  const base = createDefaultSankalpaInput(location);
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(SANKALPA_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<SankalpaInput>;
    const legacyFamily = String(parsed.familyPhrase || '');
    const normalizedFamilyPhrase: SankalpaInput['familyPhrase'] =
      legacyFamily === 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोहं' ||
      legacyFamily === 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोऽहं'
        ? 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोऽहं'
        : legacyFamily === 'मम सपरिवारसहितोहं' ||
            legacyFamily === 'मम सपरिवारसहितोऽहं'
          ? 'मम सपरिवारसहितोऽहं'
          : 'सपत्नीकः पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गादि सकुलपूजित सद्गुरुसहितोऽहं';
    return {
      ...base,
      ...parsed,
      familyPhrase: normalizedFamilyPhrase,
      pravara: parsed.pravara ?? base.pravara,
      provinceNe: parsed.provinceNe || base.provinceNe,
      mandalaNe: parsed.mandalaNe || base.mandalaNe,
      kshetraNe: parsed.kshetraNe ?? base.kshetraNe,
    };
  } catch {
    return base;
  }
}

function getPujaSankalpaHighlightClass(kind: SankalpaSegmentKind): string {
  switch (kind) {
    case 'panchang':
      return 'text-[#0b4fd6] bg-blue-50 border-b-2 border-[#0b4fd6] px-1 rounded-sm font-extrabold';
    case 'desha':
      return 'text-[#b45309] bg-amber-50 border-b-2 border-[#d97706] px-1 rounded-sm font-extrabold';
    case 'yajamana':
      return 'text-[#047857] bg-emerald-50 border-b-2 border-[#059669] px-1 rounded-sm font-extrabold';
    case 'addedRiver':
    case 'addedTemple':
    case 'addedDeity':
    case 'addedOther':
    case 'karma':
      return 'text-[#9f1239] bg-rose-50 border-b-2 border-[#be123c] px-1 rounded-sm font-extrabold';
    case 'unfilled':
      return 'text-[#7e22ce] bg-purple-50 border-b border-purple-400 px-1 rounded-sm font-bold';
    default:
      return '';
  }
}

function formatAmountDisplay(num: number): string {
  const str = Number.isInteger(num) ? String(num) : String(num).replace(/\.0+$/, '');
  return toDevanagariDigits(str);
}

const AGNI_QUICK_JUMPS = [
  { id: 'agni-section-2', label: 'पञ्चगव्य' },
  { id: 'agni-section-3', label: 'कर्मपात्र' },
  { id: 'agni-section-6', label: 'पञ्चभूसंस्कार' },
  { id: 'agni-section-8', label: 'प्रतिज्ञा सङ्कल्प' },
  { id: 'agni-section-9', label: 'स्वस्तिवाचनम्' },
  { id: 'agni-section-10', label: 'गोदान' },
  { id: 'agni-section-13', label: 'अग्निसंस्कार' },
  { id: 'agni-section-17', label: 'अर्घस्थापनम्' },
  { id: 'agni-section-19', label: 'अग्निपूजनम्' },
  { id: 'agni-section-22', label: 'ब्राह्मण वरण' },
  { id: 'agni-section-23', label: 'पुण्याहवाचनम्' },
  { id: 'agni-section-25', label: 'कलश-गणेश' },
  { id: 'agni-section-30', label: 'होमसङ्कल्प' },
  { id: 'agni-section-32', label: 'प्रधानदेवताहोम' },
  { id: 'agni-section-36', label: 'पूर्णाहुति' },
  { id: 'agni-section-43', label: 'विसर्जन-प्रसाद' },
];

const RUDRI_QUICK_JUMPS = [
  { id: 'rudri-purvanga', label: 'शिव पूर्वाङ्ग' },
  { id: 'rudri-viniyoga', label: 'विनियोग–न्यास' },
  { id: 'rudri-dhyana', label: 'ध्यानम्' },
  { id: 'rudri-ch-1', label: '१. प्रथम' },
  { id: 'rudri-ch-2', label: '२. द्वितीय' },
  { id: 'rudri-ch-3', label: '३. तृतीय' },
  { id: 'rudri-ch-4', label: '४. चतुर्थ' },
  { id: 'rudri-ch-5', label: '५. पञ्चम (नमकम्)' },
  { id: 'rudri-ch-6', label: '६. षष्ठ' },
  { id: 'rudri-ch-7', label: '७. सप्तम' },
  { id: 'rudri-ch-8', label: '८. अष्टम (चमकम्)' },
  { id: 'rudri-ch-9', label: 'शान्त्याऽध्याय' },
  { id: 'rudri-ch-10', label: 'स्वस्तिप्रार्थना' },
  { id: 'rudri-uttaranga', label: 'उत्तराङ्ग पूजा' },
];

const RUDRI_ANGA_STEPS = [
  '१. शिव पूर्वाङ्ग पूजा',
  '२. महाविनियोग र न्यास',
  '३. अष्टाध्यायी (१–८) पाठ',
  '४. शान्ति–स्वस्तिप्रार्थना',
  '५. उत्तराङ्ग पूजा–आरती',
];

const SAPTASHATI_QUICK_JUMPS = [
  { id: 'saptashati-saptashloki', label: 'सप्तश्लोकी' },
  { id: 'saptashati-ashtottara', label: 'अष्टोत्तरशतनाम' },
  { id: 'saptashati-pathavidhi', label: 'पाठविधि/शापोद्धार' },
  { id: 'saptashati-kavach', label: 'कवचम्' },
  { id: 'saptashati-argala', label: 'अर्गला' },
  { id: 'saptashati-kilaka', label: 'कीलक' },
  { id: 'saptashati-vedokta-ratri', label: 'वेदोक्त रात्री' },
  { id: 'saptashati-tantrokta-ratri', label: 'तन्त्रोक्त रात्री' },
  { id: 'saptashati-atharvashirsha', label: 'अथर्वशीर्ष' },
  { id: 'saptashati-navarna-nyasa', label: 'नवार्ण/न्यास' },
  { id: 'saptashati-ch-1', label: 'अध्याय १' },
  { id: 'saptashati-ch-2', label: 'अध्याय २' },
  { id: 'saptashati-ch-3', label: 'अध्याय ३' },
  { id: 'saptashati-ch-4', label: 'अध्याय ४' },
  { id: 'saptashati-ch-5', label: 'अध्याय ५' },
  { id: 'saptashati-ch-6', label: 'अध्याय ६' },
  { id: 'saptashati-ch-7', label: 'अध्याय ७' },
  { id: 'saptashati-ch-8', label: 'अध्याय ८' },
  { id: 'saptashati-ch-9', label: 'अध्याय ९' },
  { id: 'saptashati-ch-10', label: 'अध्याय १०' },
  { id: 'saptashati-ch-11', label: 'अध्याय ११' },
  { id: 'saptashati-ch-12', label: 'अध्याय १२' },
  { id: 'saptashati-ch-13', label: 'अध्याय १३' },
  { id: 'saptashati-vedokta-devisukta', label: 'वेदोक्त देवीसूक्त' },
  { id: 'saptashati-tantrokta-devisukta', label: 'तन्त्रोक्त देवीसूक्त' },
  { id: 'saptashati-pradhanika', label: 'प्राधानिक' },
  { id: 'saptashati-vaikritika', label: 'वैकृतिक' },
  { id: 'saptashati-murti', label: 'मूर्तिरहस्य' },
  { id: 'saptashati-kshama', label: 'क्षमा-प्रार्थना' },
  { id: 'saptashati-manasapuja', label: 'मानस-पूजा' },
  { id: 'saptashati-dvatrimsha', label: 'द्वात्रिंशन्नाम' },
  { id: 'saptashati-aparadha', label: 'अपराधक्षमापन' },
  { id: 'saptashati-kunjika', label: 'सिद्धकुञ्जिका' },
  { id: 'saptashati-samputa', label: 'सम्पुट-मन्त्र' },
  { id: 'saptashati-aarti', label: 'आरती' },
];

const NAMAK_CHAMAK_STAGES = [
  '१. प्रथम आवृत्ति (अष्टम ४ मन्त्र)',
  '२. द्वितीय आवृत्ति (अष्टम ४ मन्त्र)',
  '३. तृतीय आवृत्ति (अष्टम ४ मन्त्र)',
  '४. चतुर्थ आवृत्ति (अष्टम ३ मन्त्र)',
  '५. पञ्चम आवृत्ति (अष्टम ३ मन्त्र)',
  '६. षष्ठ आवृत्ति (अष्टम ३ मन्त्र)',
  '७. सप्तम आवृत्ति (अष्टम २ मन्त्र)',
  '८. अष्टम आवृत्ति (अष्टम १ मन्त्र)',
  '९. नवम आवृत्ति (अष्टम १ मन्त्र)',
  '१०. दशम आवृत्ति (अष्टम २ मन्त्र)',
  '११. एकादश (पूर्ण रुद्र सम्पन्न)',
];

const NAVARNA_TARGET = 108;

const MANDAP_QUICK_JUMPS = [
  { id: 'mandap-mahatmya-nirmana', label: 'मण्डप लक्षण' },
  { id: 'mandap-arambha-ishtika', label: 'इष्टिका-वरण' },
  { id: 'mandap-pravesha-purvanga', label: 'प्रवेश-पुण्याह' },
  { id: 'mandap-shodashamatrika', label: 'षोडशमातृका' },
  { id: 'mandap-nandi-shraddha', label: 'नान्दीश्राद्ध' },
  { id: 'mandap-sarvatobhadra', label: 'सर्वतोभद्र' },
  { id: 'mandap-sadharan-torana', label: 'तोरण-दिक्पाल' },
  { id: 'mandap-dvarapuja-bali', label: 'द्वारपूजा-बलि' },
  { id: 'mandap-navagraha', label: 'नवग्रहपूजा' },
  { id: 'mandap-vastupuja', label: 'वास्तुपूजा' },
  { id: 'mandap-chatur-lingatobhadra', label: 'लिङ्गतोभद्र' },
  { id: 'mandap-purushottama-nyasa', label: 'पुरुषसूक्त-कलश' },
  { id: 'mandap-purushottama-puja', label: 'पुरुषोत्तमपूजा' },
  { id: 'mandap-vyasa-pustaka-vaktr', label: 'पुस्तक-वक्ता' },
  { id: 'mandap-uttaranga-havan', label: 'उत्तराङ्ग-हवन' },
  { id: 'mandap-dana-kshama-visarjana', label: 'दान-विसर्जन' },
  { id: 'mandap-abhisheka-ashirvada', label: 'अभिषेक-आशीर्वाद' },
  { id: 'mandap-aarti-stotras', label: 'आरती' },
];

const MANDAP_SEVENTEEN_STEPS = [
  '१. द्वारपालवरण',
  '२. सर्वतोभद्र',
  '३. कलशस्थापन',
  '४. प्राणप्रतिष्ठा',
  '५. भूतोत्सादन',
  '६. षडङ्गन्यास',
  '७. पुरुषसूक्तन्यास',
  '८. गायत्रीन्यास',
  '९. अर्घनिर्माण',
  '१०. पीठपूजा',
  '११. पुरुषोत्तमपूजा',
  '१२. आवरणपूजा',
  '१३. निर्माल्य',
  '१४. व्यासादिपूजा',
  '१५. पुस्तकपूजा',
  '१६. वक्तावरण',
  '१७. पाठारम्भ',
];

const GITA_QUICK_JUMPS = [
  { id: 'gita-mahatmya', label: 'माहात्म्य/ध्यान' },
  { id: 'gita-ch-1', label: 'अध्याय १' },
  { id: 'gita-ch-2', label: 'अध्याय २' },
  { id: 'gita-ch-3', label: 'अध्याय ३' },
  { id: 'gita-ch-4', label: 'अध्याय ४' },
  { id: 'gita-ch-5', label: 'अध्याय ५' },
  { id: 'gita-ch-6', label: 'अध्याय ६' },
  { id: 'gita-ch-7', label: 'अध्याय ७' },
  { id: 'gita-ch-8', label: 'अध्याय ८' },
  { id: 'gita-ch-9', label: 'अध्याय ९' },
  { id: 'gita-ch-10', label: 'अध्याय १०' },
  { id: 'gita-ch-11', label: 'अध्याय ११' },
  { id: 'gita-ch-12', label: 'अध्याय १२' },
  { id: 'gita-ch-13', label: 'अध्याय १३' },
  { id: 'gita-ch-14', label: 'अध्याय १४' },
  { id: 'gita-ch-15', label: 'अध्याय १५' },
  { id: 'gita-ch-16', label: 'अध्याय १६' },
  { id: 'gita-ch-17', label: 'अध्याय १७' },
  { id: 'gita-ch-18', label: 'अध्याय १८' },
  { id: 'gita-samapana', label: 'समापन' },
];

const NAVAGRAHA_PUJA_QUICK_JUMPS = [
  { id: 'navagraha-purvanga', label: 'सङ्कल्प-मण्डल' },
  { id: 'navagraha-ganesha-kalasha', label: 'गणेश-कलश' },
  { id: 'navagraha-pratishtha-avahana', label: 'प्राणप्रतिष्ठा' },
  { id: 'navagraha-individual-mantras', label: '९ ग्रह मन्त्र' },
  { id: 'navagraha-adhidevata', label: 'अधि-प्रत्यधिदेवता' },
  { id: 'navagraha-upachara-pujan', label: 'दशोपचार पूजन' },
  { id: 'navagraha-havan-tarpan', label: 'समिधा-विनियोग' },
  { id: 'navagraha-stotra-prarthana', label: 'स्तोत्र-विसर्जन' },
];

const NAVAGRAHA_PLANET_LABELS = [
  '१. सूर्य (मध्ये)',
  '२. चन्द्र (आग्नेय)',
  '३. मङ्गल (दक्षिण)',
  '४. बुध (ईशान)',
  '५. बृहस्पति (उत्तर)',
  '६. शुक्र (पूर्व)',
  '७. शनि (पश्चिम)',
  '८. राहु (नैऋत्य)',
  '९. केतु (वायव्य)',
];

const JANMOTSAVA_QUICK_JUMPS = [
  { id: 'janmotsava-niyama-snan', label: 'नियम-स्नान' },
  { id: 'janmotsava-sankalpa-ganesha', label: 'सङ्कल्प-गणेश' },
  { id: 'janmotsava-kuladevata-navagraha', label: 'मातृका-नवग्रह' },
  { id: 'janmotsava-ashtachiranjivi', label: 'अष्टचिरञ्जीवी' },
  { id: 'janmotsava-shashthi-mrityunjaya', label: 'षष्ठी-मृत्युञ्जय' },
  { id: 'janmotsava-granthibandhana-havan', label: 'ग्रन्थिबन्धन-हवन' },
  { id: 'janmotsava-ashirvada-dana', label: 'अभिषेक-दान' },
];

const CHIRANJIVI_PUJA_LABELS = [
  '१. अश्वत्थामा',
  '२. राजा बलि',
  '३. वेदव्यास',
  '४. हनुमान्',
  '५. विभीषण',
  '६. कृपाचार्य',
  '७. परशुराम',
  '८. मार्कण्डेय',
  '९. षष्ठी देवी',
];

const SHILANYAS_QUICK_JUMPS = [
  { id: 'shilanyas-muhurta-vichara', label: 'मुहूर्त विचार' },
  { id: 'shilanyas-bhumi-nagashira', label: 'नागशिर-दिशा' },
  { id: 'shilanyas-purvanga-sankalpa', label: 'सङ्कल्प-रक्षा' },
  { id: 'shilanyas-ganesha-kalasha', label: 'गणेश-कलश' },
  { id: 'shilanyas-navagraha-matrika', label: 'नवग्रह-मातृका' },
  { id: 'shilanyas-naga-ishtika', label: 'नागकच्छप-५ इँटा' },
  { id: 'shilanyas-kilaka-sthapana', label: 'किलो-शिलान्यास' },
];

const SHILANYAS_STEP_LABELS = [
  '१. आचमन-सङ्कल्प',
  '२. भूतापसारण',
  '३. गौरी-गणेश',
  '४. वरुण कलश',
  '५. नवग्रह',
  '६. षोडशमातृका',
  '७. नाग-कच्छप',
  '८. ५ इँटा (नन्दादि)',
  '९. भूमि अर्घ्य',
  '१०. खयरको किलो',
  '११. शिलान्यास',
  '१२. आरती-आशीर्वाद',
];

const VASTU_SHANTI_QUICK_JUMPS = [
  { id: 'vastu-shanti-intro-sankalpa', label: 'मण्डप-सङ्कल्प' },
  { id: 'vastu-shanti-pratishtha', label: 'वास्तु-प्रतिष्ठा' },
  { id: 'vastu-shanti-45-devatas', label: '४५ पददेवता' },
  { id: 'vastu-shanti-sukta-upachara', label: 'वास्तुसूक्त-पूजन' },
  { id: 'vastu-shanti-havan', label: 'वास्तु-हवन' },
  { id: 'vastu-shanti-balidana', label: 'बलिदान' },
  { id: 'vastu-shanti-dharadana-pravesha', label: 'धारा-गृहप्रवेश' },
  { id: 'vastu-shanti-visarjana', label: 'आरती-विसर्जन' },
];

const VASTU_STEP_LABELS = [
  '१. आचमन-सङ्कल्प',
  '२. पञ्चगव्य प्रोक्षण',
  '३. वास्तु प्रतिष्ठा',
  '४. ४५ पददेवता',
  '५. अष्टदिक्पाल',
  '६. वास्तुसूक्त पाठ',
  '७. वास्तु हवन',
  '८. पूर्णाहुति',
  '९. दशदिक्पाल बलि',
  '१०. दुग्ध-जलधारा',
  '११. गृहप्रवेश-द्वार',
  '१२. अभिषेक-विसर्जन',
];

const NAGA_PUJA_QUICK_JUMPS = [
  { id: 'naga-puja-intro-samagri', label: 'कालसर्प-सामग्री' },
  { id: 'naga-puja-purvanga-sankalpa', label: 'सङ्कल्प-शुद्धि' },
  { id: 'naga-puja-shiva-kalasha-ganesha', label: 'शिव-रुद्राभिषेक' },
  { id: 'naga-puja-avahana-pratishtha', label: 'नाग-प्रतिष्ठा' },
  { id: 'naga-puja-navanaga-upachara', label: 'नवनाग-राहुकेतु' },
  { id: 'naga-puja-stotra-gayatri', label: 'नवनाग-गायत्री' },
  { id: 'naga-puja-havan-shanti', label: 'हवन-छायापात्र' },
  { id: 'naga-puja-aarti-visarjana', label: 'प्रवाह-विसर्जन' },
];

const NAGA_STEP_LABELS = [
  '१. अनन्त',
  '२. वासुकि',
  '३. शेषनाग',
  '४. पद्मनाभ',
  '५. कम्बल',
  '६. शङ्खपाल',
  '७. धृतराष्ट्र',
  '८. तक्षक',
  '९. कालिय',
  '१०. राहु–केतु',
  '११. रुद्राभिषेक',
  '१२. नाग प्रवाह',
];

const SHANTIKADHYAYA_QUICK_JUMPS = [
  { id: 'shantikadhyaya-shiva-parivara', label: 'शिव–परिवार' },
  { id: 'shantikadhyaya-matrika-gana', label: 'सप्तमातृका' },
  { id: 'shantikadhyaya-dikpala-loka', label: 'दिक्पाल–लोक' },
  { id: 'shantikadhyaya-graha-kala', label: 'नवग्रह–कालचक्र' },
  { id: 'shantikadhyaya-rishi-daitya-naga', label: 'ऋषि–अष्टनाग' },
  { id: 'shantikadhyaya-nadi-yaksha-bhumi', label: 'नदी–यक्ष–सागर' },
  { id: 'shantikadhyaya-raksha-stuti', label: 'रक्षःशान्ति–स्तुति' },
  { id: 'shantikadhyaya-phalashruti-shanti', label: 'फलश्रुति–शान्ति' },
];

const SHANTIKADHYAYA_STEP_LABELS = [
  '१. शिव–उमा–विनायक',
  '२. अर्हन्–सप्तमातृका',
  '३. दशदिग्–दिक्पाल',
  '४. ग्रह–तिथि–नक्षत्र',
  '५. सप्तर्षि–अष्टनाग',
  '६. नदी–यक्ष–सप्तसागर',
  '७. भूतप्रेत–शिवस्तुति',
  '८. फलश्रुति–शान्तिपाठ',
];

const VIVAH_QUICK_JUMPS = [
  { id: 'vivah-purvanga-mandap', label: 'पूर्वाङ्ग–मण्डप' },
  { id: 'vivah-janti-vagdan-varani', label: 'वरणी–स्वयंवर' },
  { id: 'vivah-godadhune-kanyadana', label: 'गोडा–कन्यादान' },
  { id: 'vivah-agnisthapana-homa', label: 'विवाह होम' },
  { id: 'vivah-panigrahana-laja-parvatapuja', label: 'पाणिग्रहण–लाजा' },
  { id: 'vivah-saptapadi-hridayalambhana', label: 'सप्तपदी (७ पाइला)' },
  { id: 'vivah-sinduradan-mangalsutra', label: 'सिन्दूर–पोते' },
  { id: 'vivah-madhuparka-aksha-ashirvada', label: 'माहुर–पासा–आशीर्वाद' },
  { id: 'vivah-bidaai-chultho-chaturthi', label: 'बिदाइ–चुल्ठो–चतुर्थी' },
];

const VIVAH_STEP_LABELS = [
  '१. पूर्वाङ्ग–जग्गे',
  '२. वरणी–स्वयंवर',
  '३. गोडा धुने',
  '४. कन्यादान–गाँठो',
  '५. विवाह होम',
  '६. पाणिग्रहण',
  '७. लाजाहोम–पर्वत',
  '८. सप्तपदी (७ पाइला)',
  '९. सिन्दूर–पोते',
  '१०. माहुर–पासा',
  '११. बिदाइ–चुल्ठो',
  '१२. पाथी–चतुर्थी',
];

const MANDAL_QUICK_JUMPS = [
  { id: 'mandal-sarvatobhadra-lingatobhadra', label: 'सर्वतोभद्र–लिङ्ग' },
  { id: 'mandal-navagraha-varuna', label: 'नवग्रह–वारुण' },
  { id: 'mandal-brahmashila-swarnakurma', label: 'ब्रह्माशिला–कूर्म' },
  { id: 'mandal-shodashamatrika-vasordhara', label: 'मातृका–वसोर्द्धारा' },
  { id: 'mandal-yogini-kshetrapala', label: '६४ योगिनी–क्षेत्रपाल' },
  { id: 'mandal-chatushshashti-grihavastu', label: 'गृहवास्तु (पृ.१९)' },
  { id: 'mandal-vastupitha-devasnapana-torana', label: 'स्नपन–तोरणद्वार' },
  { id: 'mandal-kunda-svarupa', label: '१० कुण्ड–मान' },
  { id: 'mandal-puja-yantrani', label: 'नवग्रह–सिद्धयन्त्र' },
];

const MANDAL_STEP_LABELS = [
  '१. सर्वतोभद्र–भद्र',
  '२. नवग्रह–वारुण',
  '३. ब्रह्माशिला–कूर्म',
  '४. मातृका–वसोर्द्धारा',
  '५. ६४ योगिनी–क्षेत्रपाल',
  '६. गृहवास्तु (६३ पद)',
  '७. स्नपन–तोरणद्वार',
  '८. १० कुण्ड–हस्तादि',
  '९. नवग्रह–सिद्धयन्त्र',
];

const DARPAN_QUICK_JUMPS = [
  { id: 'darpan-intro-purvanga', label: 'पूर्वाङ्ग–अधिवास' },
  { id: 'darpan-sankalpa-varabarana', label: 'सङ्कल्प–मधुपर्क' },
  { id: 'darpan-satpak-shubhadrishti', label: 'शुभदृष्टि–मालाबदल' },
  { id: 'darpan-sampradana-granthi', label: 'सम्प्रदान–ग्रन्थि' },
  { id: 'darpan-vivaha-yajna-laja', label: 'पाणिग्रहण–लाजा' },
  { id: 'darpan-saptapadi-mantrartha', label: 'सप्तपदी (अर्थ सहित)' },
  { id: 'darpan-sindura-surya-kanakanjali', label: 'सिन्दूर–कनकाञ्जलि' },
  { id: 'darpan-ashirvada-grihapravesha', label: 'आशीर्वाद–गृहप्रवेश' },
];

const DARPAN_STEP_LABELS = [
  '१. नान्दीमुख–अधिवास',
  '२. सङ्कल्प–वरवरण',
  '३. शुभदृष्टि–माला',
  '४. कन्या सम्प्रदान',
  '५. पाणिग्रहण–लाजा',
  '६. सप्तपदी प्रतिज्ञा',
  '७. सिन्दूर–कनकाञ्जलि',
  '८. गृहप्रवेश–आशीर्वाद',
];

const BHAGAVATA_QUICK_JUMPS = [
  { id: 'bhagavata-mahatmya', label: 'माहात्म्य' },
  { id: 'bhagavata-skandha-1-ch-1', label: '१.१ प्रथम' },
  { id: 'bhagavata-skandha-1-ch-8', label: '१.८ कुन्ती' },
  { id: 'bhagavata-skandha-1-ch-15', label: '१.१५ कलि' },
  { id: 'bhagavata-skandha-1-ch-19', label: '१.१९ परीक्षित्' },
  { id: 'bhagavata-skandha-2-ch-1', label: '२.१ शुक' },
  { id: 'bhagavata-skandha-2-ch-9', label: '२.९ चतुःश्लोकी' },
  { id: 'bhagavata-skandha-3-ch-1', label: '३.१ विदुर' },
  { id: 'bhagavata-skandha-3-ch-13', label: '३.१३ वराह' },
  { id: 'bhagavata-skandha-3-ch-25', label: '३.२५ कपिल' },
  { id: 'bhagavata-skandha-4-ch-1', label: '४.१ दक्ष–सती' },
  { id: 'bhagavata-skandha-4-ch-9', label: '४.९ ध्रुव' },
  { id: 'bhagavata-skandha-4-ch-24', label: '४.२४ रुद्रगीत' },
  { id: 'bhagavata-skandha-5-ch-1', label: '५.१ प्रियव्रत' },
  { id: 'bhagavata-skandha-5-ch-5', label: '५.५ ऋषभदेव' },
  { id: 'bhagavata-skandha-5-ch-18', label: '५.१८ प्रह्लाद' },
  { id: 'bhagavata-skandha-6-ch-1', label: '६.१ अजामिल' },
  { id: 'bhagavata-skandha-6-ch-8', label: '६.८ कवचम्' },
  { id: 'bhagavata-skandha-6-ch-11', label: '६.११ वृत्रासुर' },
  { id: 'bhagavata-skandha-7-ch-1', label: '७.१ प्रह्लाद' },
  { id: 'bhagavata-skandha-7-ch-5', label: '७.५ नवधा' },
  { id: 'bhagavata-skandha-7-ch-8', label: '७.८ नृसिंह' },
  { id: 'bhagavata-skandha-8-ch-3', label: '८.३ गजेन्द्र' },
  { id: 'bhagavata-skandha-8-ch-7', label: '८.७ मन्थन' },
  { id: 'bhagavata-skandha-8-ch-22', label: '८.२२ वामन' },
  { id: 'bhagavata-skandha-9-ch-4', label: '९.४ अम्बरीष' },
  { id: 'bhagavata-skandha-9-ch-10', label: '९.१० श्रीराम' },
  { id: 'bhagavata-skandha-9-ch-21', label: '९.२१ रन्तिदेव' },
  { id: 'bhagavata-skandha-10-ch-3', label: '१०.३ जन्मोत्सव' },
  { id: 'bhagavata-skandha-10-ch-21', label: '१०.२१ वेणुगीत' },
  { id: 'bhagavata-skandha-10-ch-31', label: '१०.३१ गोपीगीत' },
  { id: 'bhagavata-skandha-10-ch-44', label: '१०.४४ कंसवध' },
  { id: 'bhagavata-skandha-10-ch-52', label: '१०.५२ रुक्मिणी' },
  { id: 'bhagavata-skandha-10-ch-81', label: '१०.८१ सुदामा' },
  { id: 'bhagavata-skandha-10-ch-87', label: '१०.८७ वेदस्तुति' },
  { id: 'bhagavata-skandha-11-ch-2', label: '११.२ नवयोगेश्वर' },
  { id: 'bhagavata-skandha-11-ch-13', label: '११.१३ हंसगीता' },
  { id: 'bhagavata-skandha-11-ch-14', label: '११.१४ उद्धवगीता' },
  { id: 'bhagavata-skandha-11-ch-23', label: '११.२३ भिक्षुगीता' },
  { id: 'bhagavata-skandha-12-ch-3', label: '१२.३ कलिगुण' },
  { id: 'bhagavata-skandha-12-ch-13', label: '१२.१३ उपसंहार' },
  { id: 'bhagavata-skandha-12-parayana', label: 'सप्ताह–आरती' },
];

const BHAGAVATA_SKANDHA_LABELS = [
  'माहात्म्य (१–६)',
  '१. प्रथम स्कन्ध (१९ अ.)',
  '२. द्वितीय स्कन्ध (१० अ.)',
  '३. तृतीय स्कन्ध (३३ अ.)',
  '४. चतुर्थ स्कन्ध (३१ अ.)',
  '५. पञ्चम स्कन्ध (२६ अ.)',
  '६. षष्ठ स्कन्ध (१९ अ.)',
  '७. सप्तम स्कन्ध (१५ अ.)',
  '८. अष्टम स्कन्ध (२४ अ.)',
  '९. नवम स्कन्ध (२४ अ.)',
  '१०. दशम पूर्वार्ध (४९ अ.)',
  '१०. दशम उत्तरार्ध (४१ अ.)',
  '११. एकादश स्कन्ध (३१ अ.)',
  '१२. द्वादश स्कन्ध (१३ अ.)',
  'सप्ताह क्रम र आरती',
];

interface BhagavataSkandhaGroup {
  key: BhagavataSkandhaKey;
  shortLabel: string;
  titleNe: string;
  subtitleNe: string;
  matchChapter: (id: string) => boolean;
}

const BHAGAVATA_SKANDHA_GROUPS: BhagavataSkandhaGroup[] = [
  {
    key: 'mahatmya',
    shortLabel: 'माहात्म्य',
    titleNe: 'माहात्म्य एवं भागवत ध्यान',
    subtitleNe: 'पद्मपुराणोक्त माहात्म्य (६ अ.) र द्वादशस्कन्ध सूची',
    matchChapter: (id) => id === 'bhagavata-mahatmya',
  },
  {
    key: 'skandha-1',
    shortLabel: '१. प्रथम (१९)',
    titleNe: '१. प्रथम स्कन्धः (अध्याय १–१९)',
    subtitleNe: 'सम्पूर्ण १९ अध्याय · ८०९ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-1-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-2',
    shortLabel: '२. द्वितीय (१०)',
    titleNe: '२. द्वितीय स्कन्धः (अध्याय १–१०)',
    subtitleNe: 'सम्पूर्ण १० अध्याय · ३९१ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-2-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-3',
    shortLabel: '३. तृतीय (३३)',
    titleNe: '३. तृतीय स्कन्धः (अध्याय १–३३)',
    subtitleNe: 'सम्पूर्ण ३३ अध्याय · १,४१६ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-3-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-4',
    shortLabel: '४. चतुर्थ (३१)',
    titleNe: '४. चतुर्थ स्कन्धः (अध्याय १–३१)',
    subtitleNe: 'सम्पूर्ण ३१ अध्याय · १,४५६ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-4-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-5',
    shortLabel: '५. पञ्चम (२६)',
    titleNe: '५. पञ्चम स्कन्धः (अध्याय १–२६)',
    subtitleNe: 'सम्पूर्ण २६ अध्याय · ६६८ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-5-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-6',
    shortLabel: '६. षष्ठ (१९)',
    titleNe: '६. षष्ठ स्कन्धः (अध्याय १–१९)',
    subtitleNe: 'सम्पूर्ण १९ अध्याय · ८५१ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-6-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-7',
    shortLabel: '७. सप्तम (१५)',
    titleNe: '७. सप्तम स्कन्धः (अध्याय १–१५)',
    subtitleNe: 'सम्पूर्ण १५ अध्याय · ७५१ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-7-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-8',
    shortLabel: '८. अष्टम (२४)',
    titleNe: '८. अष्टम स्कन्धः (अध्याय १–२४)',
    subtitleNe: 'सम्पूर्ण २४ अध्याय · ९३१ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-8-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-9',
    shortLabel: '९. नवम (२४)',
    titleNe: '९. नवम स्कन्धः (अध्याय १–२४)',
    subtitleNe: 'सम्पूर्ण २४ अध्याय · ९६४ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-9-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-10a',
    shortLabel: '१० क. पूर्वार्ध (४९)',
    titleNe: '१० (पूर्वार्ध). दशम स्कन्धः पूर्वार्धः (अध्याय १–४९)',
    subtitleNe: 'सम्पूर्ण ४९ अध्याय · २,०१३ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-10-ch-([1-9]|[1-4]\d)$/.test(id),
  },
  {
    key: 'skandha-10b',
    shortLabel: '१० ख. उत्तरार्ध (४१)',
    titleNe: '१० (उत्तरार्ध). दशम स्कन्धः उत्तरार्धः (अध्याय ५०–९०)',
    subtitleNe: 'सम्पूर्ण ४१ अध्याय · १,९३३ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-10-ch-(5\d|6\d|7\d|8\d|90)$/.test(id),
  },
  {
    key: 'skandha-11',
    shortLabel: '११. एकादश (३१)',
    titleNe: '११. एकादश स्कन्धः (अध्याय १–३१)',
    subtitleNe: 'सम्पूर्ण ३१ अध्याय · १,३६७ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-11-ch-\d+$/.test(id),
  },
  {
    key: 'skandha-12',
    shortLabel: '१२. द्वादश (१३)',
    titleNe: '१२. द्वादश स्कन्धः (अध्याय १–१३)',
    subtitleNe: 'सम्पूर्ण १३ अध्याय · ५६६ श्लोक',
    matchChapter: (id) => /^bhagavata-skandha-12-ch-\d+$/.test(id),
  },
  {
    key: 'parayana-arati',
    shortLabel: 'सप्ताह–आरती',
    titleNe: 'सप्ताह पारायण क्रम र आरती',
    subtitleNe: '७ दिवसीय पारायण विधि, पुष्पाञ्जलि र क्षमाप्रार्थना',
    matchChapter: (id) => id === 'bhagavata-skandha-12-parayana',
  },
];

const findBhagavataSkandhaGroup = (chapterId: string): BhagavataSkandhaGroup | undefined =>
  BHAGAVATA_SKANDHA_GROUPS.find((g) => g.matchChapter(chapterId));

const VIGYANA_QUICK_JUMPS = [
  { id: 'vigyana-ch-1', label: '१. दैनिक आचार–नमस्कार' },
  { id: 'vigyana-ch-2', label: '२. पूजा–मन्दिर–हवन' },
  { id: 'vigyana-ch-3', label: '३. शृङ्गार–सिन्दूर–चुरा' },
  { id: 'vigyana-ch-4', label: '४. आहार–तामाको जल–एकादशी' },
  { id: 'vigyana-ch-5', label: '५. तुलसी–पीपल–गोविज्ञान' },
  { id: 'vigyana-ch-6', label: '६. ग्रहण–पर्व–कुम्भ' },
  { id: 'vigyana-ch-7', label: '७. संस्कार–ॐ–रुद्राक्ष' },
];

const VIGYANA_STEP_LABELS = [
  '१. दैनिक आचार (१–९)',
  '२. पूजा–ध्वनि–हवन (१०–१८)',
  '३. शृङ्गार–आभूषण (१९–२६)',
  '४. आहार–उपवास (२७–३४)',
  '५. प्रकृति–गोविज्ञान (३५–४१)',
  '६. ग्रहण–चाडपर्व (४२–४८)',
  '७. संस्कार–प्रतीक (४९–५५)',
];

const DEVI_BHAGAVATA_QUICK_JUMPS = [
  { id: 'devi-bhagavata-mahatmya', label: 'माहात्म्य' },
  { id: 'devi-bhagavata-skandha-1', label: '१. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-2', label: '२. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-3', label: '३. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-4', label: '४. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-5', label: '५. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-6', label: '६. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-7', label: '७. देवीगीता' },
  { id: 'devi-bhagavata-skandha-8', label: '८. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-9', label: '९. पञ्चप्रकृति' },
  { id: 'devi-bhagavata-skandha-10', label: '१०. स्कन्ध' },
  { id: 'devi-bhagavata-skandha-11', label: '११. गायत्री विधि' },
  { id: 'devi-bhagavata-skandha-12', label: '१२. मणिद्वीप' },
  { id: 'devi-bhagavata-parayana', label: 'पारायण विधि' },
];

const DEVI_BHAGAVATA_STEP_LABELS = [
  'माहात्म्य',
  '१. प्रथम (२० अ.)',
  '२. द्वितीय (१२ अ.)',
  '३. तृतीय (३० अ.)',
  '४. चतुर्थ (२५ अ.)',
  '५. पञ्चम (३५ अ.)',
  '६. षष्ठ (३१ अ.)',
  '७. सप्तम / देवीगीता',
  '८. अष्टम (२४ अ.)',
  '९. नवम (५० अ.)',
  '१०. दशम (१३ अ.)',
  '११. एकादश (२४ अ.)',
  '१२. द्वादश (१४ अ.)',
  'पारायण–आरती',
];

interface PujaMenuItemMeta {
  id: PujaSubMenu;
  orderNe: string;
  icon: string;
  category: 'karma' | 'path';
  titleNe: string;
  titleEn: string;
  subtitleNe: string;
  subtitleEn: string;
  sectionsCount: number;
}

const PUJA_MENU_ITEMS: PujaMenuItemMeta[] = [
  {
    id: 'agnisthapana',
    orderNe: '०१',
    icon: '🔥',
    category: 'karma',
    titleNe: 'अग्निस्थापना',
    titleEn: 'Agnisthapana',
    subtitleNe: 'पञ्चगव्य निर्माण, कर्मपात्र, कलश–गणेश र सम्पूर्ण हवन विधि',
    subtitleEn: 'Panchagavya, Karmapatra & complete Havan Vidhi',
    sectionsCount: 42,
  },
  {
    id: 'rudri',
    orderNe: '०२',
    icon: '🔱',
    category: 'karma',
    titleNe: 'रूद्री (रुद्राष्टाध्यायी)',
    titleEn: 'Rudri Path',
    subtitleNe: 'शिव पूर्वाङ्ग पूजा, विनियोग–न्यास, अष्टाध्यायी (नमक–चमक), शान्तिपाठ र उत्तराङ्ग पूजा',
    subtitleEn: 'Shiva Purvanga, Viniyoga, 8 Chapters (Namak-Chamak) & Uttaranga Puja',
    sectionsCount: 14,
  },
  {
    id: 'saptashati',
    orderNe: '०३',
    icon: '🌺',
    category: 'karma',
    titleNe: 'श्री दुर्गा सप्तशती',
    titleEn: 'Durga Saptashati',
    subtitleNe: 'सप्तश्लोकी, कवच–अर्गला–कीलक, १३ अध्याय (७०० मन्त्र) र कुञ्जिका',
    subtitleEn: 'Complete 700 Mantras, Kavach, Argala & Siddha Kunjika',
    sectionsCount: 35,
  },
  {
    id: 'saptahMandap',
    orderNe: '०४',
    icon: '🏛️',
    category: 'path',
    titleNe: 'सप्ताह मण्डप पूजा',
    titleEn: 'Saptah Mandap Puja',
    subtitleNe: 'मण्डप लक्षण, सर्वतोभद्र, १७–क्रम पुरुषोत्तमपूजा र उत्तराङ्ग',
    subtitleEn: 'Mandap Nirmana, Sarvatobhadra & 17-step Puja Vidhi',
    sectionsCount: 18,
  },
  {
    id: 'bhagavadGita',
    orderNe: '०५',
    icon: '🪷',
    category: 'path',
    titleNe: 'श्रीमद्भगवद्गीता',
    titleEn: 'Shrimad Bhagavad Gita',
    subtitleNe: 'गीता माहात्म्य, ध्यान र सम्पूर्ण १८ अध्याय (मूल संस्कृत श्लोक)',
    subtitleEn: 'Gita Mahatmya, Dhyana & all 18 Adhyayas',
    sectionsCount: 20,
  },
  {
    id: 'navagrahaPuja',
    orderNe: '०६',
    icon: '🪐',
    category: 'karma',
    titleNe: 'नवग्रह पूजा',
    titleEn: 'Navagraha Puja',
    subtitleNe: '९ ग्रह मन्त्र, अधि–प्रत्यधिदेवता, दशोपचार र समिधा हवन विनियोग',
    subtitleEn: '9 Planets Puja, Adhidevata & Samidha Havan Viniyoga',
    sectionsCount: 8,
  },
  {
    id: 'janmotsavaVidhi',
    orderNe: '०७',
    icon: '🪔',
    category: 'karma',
    titleNe: 'जन्मोत्सव विधि',
    titleEn: 'Janmotsava Vidhi',
    subtitleNe: 'तिलाभ्यङ्ग स्नान, नवीन वस्त्र, शनि–भौम दोषपरिहार, अष्टचिरञ्जीवी, षष्ठी र रक्षा–पोटली',
    subtitleEn: 'Tila-Abhyanga Snana, Vastra Dharana, Dosha Parihara, Ashta Chiranjivi & Raksha Potalika',
    sectionsCount: 7,
  },
  {
    id: 'shilanyasVidhi',
    orderNe: '०८',
    icon: '🧱',
    category: 'karma',
    titleNe: 'शिलान्यास पद्धति',
    titleEn: 'Shilanyas Paddhati',
    subtitleNe: 'गृहारम्भ मुहूर्त, नागशिर विचार, नाग–कच्छप र ५ इँटा स्थापना',
    subtitleEn: 'Griharambha Muhurta, Nagashira & 5-Brick Foundation',
    sectionsCount: 7,
  },
  {
    id: 'vastuShanti',
    orderNe: '०९',
    icon: '🏠',
    category: 'karma',
    titleNe: 'वास्तुशान्ति पद्धति',
    titleEn: 'Vastu Shanti Paddhati',
    subtitleNe: '४५ पददेवता, वास्तुसूक्त, वास्तु हवन, बलिदान र गृहप्रवेश विधि',
    subtitleEn: '45 Padadevata, Vastu Sukta, Havan & Griha Pravesh',
    sectionsCount: 8,
  },
  {
    id: 'nagaPuja',
    orderNe: '१०',
    icon: '🐍',
    category: 'karma',
    titleNe: 'नाग पूजा (कालसर्प)',
    titleEn: 'Nag Puja (Kalasarpa)',
    subtitleNe: 'शिव रुद्राभिषेक, नवनाग स्तोत्र, राहु–केतु, छायापात्र र प्रवाह',
    subtitleEn: 'Navanaga Stotram, Rahu-Ketu Shanti & Kalasarpa Vidhi',
    sectionsCount: 8,
  },
  {
    id: 'shantikadhyaya',
    orderNe: '११',
    icon: '🕊️',
    category: 'karma',
    titleNe: 'शान्तिकाध्यायः',
    titleEn: 'Shantikadhyaya',
    subtitleNe: 'शिवधर्मपुराणोक्त २८४ श्लोक — नवग्रह, मातृका, दिक्पाल, नाग र रक्षःशान्ति',
    subtitleEn: 'Shiva Dharma Purana 284 Verses — Universal Peace & Protection',
    sectionsCount: 8,
  },
  {
    id: 'vivahPaddhati',
    orderNe: '१२',
    icon: '💐',
    category: 'karma',
    titleNe: 'विवाह पद्धति (नेपाली)',
    titleEn: 'Vivah Paddhati (Nepali)',
    subtitleNe: 'पूर्वाङ्ग, कन्यादान, होम, पाणिग्रहण, सप्तपदी, सिन्दूरदान र चतुर्थीकर्म',
    subtitleEn: 'Complete Nepali Vedic Marriage Rituals & Mantras',
    sectionsCount: 9,
  },
  {
    id: 'mandalChakra',
    orderNe: '१३',
    icon: '☸️',
    category: 'path',
    titleNe: 'मण्डल चक्र ज्ञान',
    titleEn: 'Mandal Chakra Gyan',
    subtitleNe: 'सर्वतोभद्र, गृहवास्तु (६३ पद), ६४ योगिनी, मातृका, कुण्ड र यन्त्र चित्रण',
    subtitleEn: 'Sarvatobhadra, Grihavastu, 64 Yogini, Kundas & Yantras',
    sectionsCount: 9,
  },
  {
    id: 'hinduVivahDarpan',
    orderNe: '१४',
    icon: '💍',
    category: 'karma',
    titleNe: 'वैदिक विवाह दर्पण',
    titleEn: 'Hindu Marriage (Darpan)',
    subtitleNe: 'सम्पूर्ण मन्त्रार्थ सहित — नान्दीमुख, शुभदृष्टि, मालाबदल, सम्प्रदान, सप्तपदी र कनकाञ्जलि',
    subtitleEn: 'Complete Mantra Meanings — Shubhadrishti, Sampradan & Saptapadi',
    sectionsCount: 8,
  },
  {
    id: 'bhagavataMahapurana',
    orderNe: '१५',
    icon: '📖',
    category: 'path',
    titleNe: 'श्रीमद्भागवत महापुराण',
    titleEn: 'Srimad Bhagavata Mahapurana',
    subtitleNe: 'मोटे अक्षर मूल संस्कृत श्लोक, छन्दोबद्ध नेपाली श्लोक एवं भावार्थ — सम्पूर्ण द्वादश स्कन्ध (३३५ अध्याय, १४,११६ श्लोक) एवं सप्ताह–आरती',
    subtitleEn: 'Bold Sanskrit Moola Path & Nepali Verses/Meaning — Complete 12 Skandhas (335 Chapters, 14,116 Verses) & Aarati',
    sectionsCount: 337,
  },
  {
    id: 'hinduDharmaVigyana',
    orderNe: '१६',
    icon: '🔬',
    category: 'path',
    titleNe: 'किन? — हिन्दू धर्म र विज्ञान',
    titleEn: 'Why? — Hinduism & Science (Nepali)',
    subtitleNe:
      '«क्यों?» पुस्तक — हिन्दू धर्मका मान्यता एवं जिज्ञासाहरूको वैज्ञानिक उत्तर (नेपाली अनुवाद र ५५ प्रश्नोत्तर सहित)',
    subtitleEn:
      'Why? Precious Book with Scientific Answers to Beliefs & Curiosities of Hinduism (55 Q&As in Nepali)',
    sectionsCount: 7,
  },
  {
    id: 'deviBhagavata',
    orderNe: '१७',
    icon: '🌺',
    category: 'path',
    titleNe: 'श्रीमद्देवीभागवत महापुराण',
    titleEn: 'Srimad Devi Bhagavata Mahapurana',
    subtitleNe:
      'माहात्म्य, १२ स्कन्धको नेपाली कथासार (३१८ अध्याय), संस्कृत श्लोक, देवीगीता र नवाह्न पारायण विधि',
    subtitleEn:
      'Mahatmya, 12 Skandhas Nepali Kathasar (318 Chapters), Sanskrit Shlokas, Devi Gita & Parayana Vidhi',
    sectionsCount: 14,
  },
];

export const PujaSection: React.FC<PujaSectionProps> = ({
  lang,
  scope = 'karma',
  initialSubMenu = null,
  navigationKey = 0,
  isVisible = true,
  onBackHome,
}) => {
  const [activeSubMenu, setActiveSubMenu] = useState<PujaSubMenu | null>(initialSubMenu);
  const [menuSearch, setMenuSearch] = useState<string>('');
  const [chaptersByMenu, setChaptersByMenu] = useState<Partial<Record<PujaSubMenu, AgnisthapanaChapter[]>>>(() =>
    getAllCachedPujaChapters()
  );
  const [bhagavataSkandhaMap, setBhagavataSkandhaMap] = useState<
    Partial<Record<BhagavataSkandhaKey, AgnisthapanaChapter[]>>
  >(() => getAllCachedBhagavataSkandhas());
  const [loadingMenu, setLoadingMenu] = useState<boolean>(false);
  const [menuLoadError, setMenuLoadError] = useState<boolean>(false);
  const [menuRetryTick, setMenuRetryTick] = useState<number>(0);
  const [visibleChapterCount, setVisibleChapterCount] = useState<number>(4);

  // High-readability default font size (19px) so priests can read clearly from a distance
  const [fontSizePx, setFontSizePx] = useState<number>(19);
  const [showTocDrawer, setShowTocDrawer] = useState<boolean>(false);
  const [showToolsPanel, setShowToolsPanel] = useState<boolean>(false);
  const [bhagavataSkandhaFilter, setBhagavataSkandhaFilter] = useState<BhagavataSkandhaKey>('mahatmya');
  const [bhagavataSearchQuery, setBhagavataSearchQuery] = useState<string>('');
  const [expandedTocSkandhas, setExpandedTocSkandhas] = useState<Record<string, boolean>>({
    mahatmya: true,
  });

  // Agnisthapana Panchagavya tools state
  const [unit, setUnit] = useState<PanchagavyaUnit>('masha');
  const [multiplier, setMultiplier] = useState<number>(1);
  const [gayatriCount, setGayatriCount] = useState<number>(0);
  const [prashanCount, setPrashanCount] = useState<number>(0);

  // Rudri Namak-Chamak 11-Avritti + 5-Anga ritual tracker state
  const [rudraAvritti, setRudraAvritti] = useState<number>(0);
  const [rudriStepsDone, setRudriStepsDone] = useState<number[]>([]);

  // Durga Saptashati Navarna 108 Japa + 13-Adhyaya Parayana tracker
  const [navarnaCount, setNavarnaCount] = useState<number>(0);
  const [chandiCompleted, setChandiCompleted] = useState<number[]>([]);

  // Saptah Mandap 17-step puja & 7-day parayana + 108 Mula Mantra counter
  const [mandapStepsDone, setMandapStepsDone] = useState<number[]>([]);
  const [mandapDaysDone, setMandapDaysDone] = useState<number[]>([]);
  const [mandapMantraCount, setMandapMantraCount] = useState<number>(0);

  // Bhagavad Gita 18-Adhyaya Parayana tracker + Vasudeva Mantra counter
  const [gitaCompleted, setGitaCompleted] = useState<number[]>([]);
  const [gitaJapaCount, setGitaJapaCount] = useState<number>(0);

  // Sankshipta Navagraha Puja 9-planet tracker + Shanti Japa counter
  const [navagrahaDone, setNavagrahaDone] = useState<number[]>([]);
  const [navagrahaJapaCount, setNavagrahaJapaCount] = useState<number>(0);

  // Janmotsava Vidhi 8-Chiranjivi + Shashthi tracker + Mahamrityunjaya 108 Japa counter
  const [chiranjiviDone, setChiranjiviDone] = useState<number[]>([]);
  const [janmotsavaJapaCount, setJanmotsavaJapaCount] = useState<number>(0);

  // Shilanyas Vidhi 12-step tracker + Vastoshpati 108 Japa counter
  const [shilanyasStepsDone, setShilanyasStepsDone] = useState<number[]>([]);
  const [shilanyasJapaCount, setShilanyasJapaCount] = useState<number>(0);

  // Vastu Shanti Paddhati 12-step tracker + Vastoshpati 108 Japa counter
  const [vastuStepsDone, setVastuStepsDone] = useState<number[]>([]);
  const [vastuJapaCount, setVastuJapaCount] = useState<number>(0);

  // Nag Devta & Kalasarpa Shanti 12-step tracker + Naga Gayatri 108 Japa counter
  const [nagaStepsDone, setNagaStepsDone] = useState<number[]>([]);
  const [nagaJapaCount, setNagaJapaCount] = useState<number>(0);

  // Shantikadhyaya 8-section reading tracker + 108 Shanti Japa counter
  const [shantiStepsDone, setShantiStepsDone] = useState<number[]>([]);
  const [shantiJapaCount, setShantiJapaCount] = useState<number>(0);

  // Vivah Paddhati 12-step ritual tracker + 108 Mangala Japa counter
  const [vivahStepsDone, setVivahStepsDone] = useState<number[]>([]);
  const [vivahJapaCount, setVivahJapaCount] = useState<number>(0);

  // Mandal Chakra 9-section tracker + 108 Mandal Devata Japa counter
  const [mandalStepsDone, setMandalStepsDone] = useState<number[]>([]);
  const [mandalJapaCount, setMandalJapaCount] = useState<number>(0);

  // Hindu Vivah Darpan 8-step tracker + 108 Vivah Mangala Japa counter
  const [darpanStepsDone, setDarpanStepsDone] = useState<number[]>([]);
  const [darpanJapaCount, setDarpanJapaCount] = useState<number>(0);

  // Srimad Bhagavata Mahapurana 13-part Mahatmya/12-Skandha tracker + 108 Dwadashakshari Japa counter
  const [bhagavataCompleted, setBhagavataCompleted] = useState<number[]>([]);
  const [bhagavataJapaCount, setBhagavataJapaCount] = useState<number>(0);

  // Hindu Dharma & Science («क्यों?») 7-part reading tracker & search
  const [vigyanaStepsDone, setVigyanaStepsDone] = useState<number[]>([]);
  const [vigyanaSearchQuery, setVigyanaSearchQuery] = useState<string>('');

  // Srimad Devi Bhagavata 14-part tracker + 108 Navarna Japa counter + single-section view
  const [deviBhagavataCompleted, setDeviBhagavataCompleted] = useState<number[]>([]);
  const [deviBhagavataJapaCount, setDeviBhagavataJapaCount] = useState<number>(0);
  const [selectedDeviBhagavataId, setSelectedDeviBhagavataId] = useState<string>('devi-bhagavata-mahatmya');

  const [copiedFull, setCopiedFull] = useState<boolean>(false);

  // Live Panchang + Yajamana Sankalpa auto-fill state
  const browserSync = useMemo(() => detectBrowserTimezoneSync(), []);
  const locationKey = browserSync.locationKey || 'Kathmandu';
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());
  const activeLocation = useMemo(() => resolvePanchangLocation(locationKey), [locationKey]);
  const livePanchang = useMemo(
    () => getAstronomicalPanchang(liveNow, locationKey, undefined, true),
    [liveNow, locationKey]
  );
  const [sankalpaProfile, setSankalpaProfile] = useState<SankalpaInput>(() =>
    loadSavedSankalpaProfile(resolvePanchangLocation(locationKey))
  );

  // Keep Panchang live every minute so Tithi/Miti/Nakshatra update automatically
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveNow(new Date());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  // Refresh saved Sankalpa profile from storage when switching Pujas
  useEffect(() => {
    if (activeSubMenu) {
      setSankalpaProfile(loadSavedSankalpaProfile(activeLocation));
    }
  }, [activeSubMenu, activeLocation]);

  const renderLiveSankalpaText = (rawText: string): React.ReactNode => {
    const segments = resolveLiveSankalpaBlockSegments(
      rawText,
      livePanchang,
      sankalpaProfile,
      activeLocation
    );
    if (segments.length === 1 && segments[0].kind === 'base') {
      return rawText;
    }
    return segments.map((seg, idx) =>
      seg.kind === 'base' ? (
        <React.Fragment key={idx}>{seg.text}</React.Fragment>
      ) : (
        <span key={idx} className={getPujaSankalpaHighlightClass(seg.kind)}>
          {seg.text}
        </span>
      )
    );
  };

  const activeChapters = useMemo(() => {
    if (!activeSubMenu) return [];
    if (activeSubMenu === 'bhagavataMahapurana') {
      const full = chaptersByMenu.bhagavataMahapurana;
      if (full && full.length > 0) return full;
      return BHAGAVATA_SKANDHA_GROUPS.flatMap((grp) => bhagavataSkandhaMap[grp.key] ?? []);
    }
    return chaptersByMenu[activeSubMenu] ?? [];
  }, [chaptersByMenu, bhagavataSkandhaMap, activeSubMenu]);

  const activeMenuItem = useMemo(
    () => PUJA_MENU_ITEMS.find((item) => item.id === activeSubMenu) ?? null,
    [activeSubMenu]
  );

  const scopedMenuItems = useMemo(
    () => PUJA_MENU_ITEMS.filter((item) => item.category === scope),
    [scope]
  );

  const filteredMenuItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return scopedMenuItems.filter((item) => {
      if (!q) return true;
      return (
        item.titleNe.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.subtitleNe.toLowerCase().includes(q) ||
        item.subtitleEn.toLowerCase().includes(q)
      );
    });
  }, [scopedMenuItems, menuSearch]);

  // Load ONLY the active sub-menu (or single active Bhagavata Skandha) on demand when opened
  useEffect(() => {
    let cancelled = false;
    if (!activeSubMenu) {
      setLoadingMenu(false);
      setMenuLoadError(false);
      return;
    }

    if (activeSubMenu === 'bhagavataMahapurana') {
      const fullLoaded = chaptersByMenu.bhagavataMahapurana || getCachedPujaChapters('bhagavataMahapurana');
      if (fullLoaded) {
        if (!chaptersByMenu.bhagavataMahapurana) {
          setChaptersByMenu((prev) => ({ ...prev, bhagavataMahapurana: fullLoaded }));
        }
        setLoadingMenu(false);
        setMenuLoadError(false);
        return;
      }

      const skandhaCached =
        bhagavataSkandhaMap[bhagavataSkandhaFilter] ||
        getCachedBhagavataSkandha(bhagavataSkandhaFilter);
      if (skandhaCached) {
        if (!bhagavataSkandhaMap[bhagavataSkandhaFilter]) {
          setBhagavataSkandhaMap((prev) => ({
            ...prev,
            [bhagavataSkandhaFilter]: skandhaCached,
          }));
        }
        setLoadingMenu(false);
        setMenuLoadError(false);
        return;
      }

      setLoadingMenu(true);
      setMenuLoadError(false);
      loadBhagavataSkandhaChapters(bhagavataSkandhaFilter)
        .then((loaded) => {
          if (cancelled) return;
          setBhagavataSkandhaMap((prev) => ({
            ...prev,
            [bhagavataSkandhaFilter]: loaded,
          }));
          setVisibleChapterCount(8);
          setLoadingMenu(false);
        })
        .catch(() => {
          if (!cancelled) {
            setLoadingMenu(false);
            setMenuLoadError(true);
          }
        });
      return () => {
        cancelled = true;
      };
    }

    const existing = chaptersByMenu[activeSubMenu] || getCachedPujaChapters(activeSubMenu);
    if (existing) {
      if (!chaptersByMenu[activeSubMenu]) {
        setChaptersByMenu((prev) => ({ ...prev, [activeSubMenu]: existing }));
      }
      setLoadingMenu(false);
      setMenuLoadError(false);
      return;
    }
    setLoadingMenu(true);
    setMenuLoadError(false);
    loadPujaChapters(activeSubMenu)
      .then((loaded) => {
        if (cancelled) return;
        setChaptersByMenu((prev) => ({ ...prev, [activeSubMenu]: loaded }));
        setVisibleChapterCount(4);
        setLoadingMenu(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadingMenu(false);
          setMenuLoadError(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeSubMenu, bhagavataSkandhaFilter, chaptersByMenu, bhagavataSkandhaMap, menuRetryTick]);

  // If user types a cross-Skandha search query inside Bhagavata, lazily load remaining Skandhas once
  useEffect(() => {
    if (activeSubMenu !== 'bhagavataMahapurana') return;
    if (!bhagavataSearchQuery.trim()) return;
    if (chaptersByMenu.bhagavataMahapurana || getCachedPujaChapters('bhagavataMahapurana')) return;
    let cancelled = false;
    loadBhagavataMahapuranaChapters()
      .then((full) => {
        if (!cancelled) {
          setChaptersByMenu((prev) => ({ ...prev, bhagavataMahapurana: full }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeSubMenu, bhagavataSearchQuery, chaptersByMenu.bhagavataMahapurana]);

  const activeBhagavataGroup = useMemo(
    () =>
      BHAGAVATA_SKANDHA_GROUPS.find((g) => g.key === bhagavataSkandhaFilter) ??
      BHAGAVATA_SKANDHA_GROUPS[0],
    [bhagavataSkandhaFilter]
  );

  const bhagavataSearchCountsBySkandha = useMemo(() => {
    const rawQ = bhagavataSearchQuery.trim();
    if (activeSubMenu !== 'bhagavataMahapurana' || !rawQ) return null;
    const qLower = rawQ.toLowerCase();
    const qDeva = toDevanagariDigits(rawQ).toLowerCase();
    const counts: Partial<Record<BhagavataSkandhaKey, number>> = {};
    for (const grp of BHAGAVATA_SKANDHA_GROUPS) {
      let c = 0;
      for (const ch of activeChapters) {
        if (!grp.matchChapter(ch.id)) continue;
        const titleLower = ch.title.toLowerCase();
        if (
          titleLower.includes(qLower) ||
          titleLower.includes(qDeva) ||
          ch.blocks.some((b) => {
            const txt = b.text.toLowerCase();
            return txt.includes(qLower) || txt.includes(qDeva);
          })
        ) {
          c += 1;
        }
      }
      counts[grp.key] = c;
    }
    return counts;
  }, [activeSubMenu, activeChapters, bhagavataSearchQuery]);

  const filteredBhagavataChapters = useMemo(() => {
    if (activeSubMenu !== 'bhagavataMahapurana') return activeChapters;
    const list = activeChapters.filter((c) => activeBhagavataGroup.matchChapter(c.id));
    const rawQ = bhagavataSearchQuery.trim();
    if (!rawQ) return list;
    const qLower = rawQ.toLowerCase();
    const qDeva = toDevanagariDigits(rawQ).toLowerCase();
    return list.filter((ch) => {
      const titleLower = ch.title.toLowerCase();
      if (titleLower.includes(qLower) || titleLower.includes(qDeva)) return true;
      return ch.blocks.some((b) => {
        const txt = b.text.toLowerCase();
        return txt.includes(qLower) || txt.includes(qDeva);
      });
    });
  }, [activeSubMenu, activeChapters, activeBhagavataGroup, bhagavataSearchQuery]);

  const filteredVigyanaChapters = useMemo(() => {
    if (activeSubMenu !== 'hinduDharmaVigyana') return activeChapters;
    const rawQ = vigyanaSearchQuery.trim();
    if (!rawQ) return activeChapters;
    const qLower = rawQ.toLowerCase();
    const qDeva = toDevanagariDigits(rawQ).toLowerCase();
    return activeChapters.filter((ch) => {
      const titleLower = ch.title.toLowerCase();
      if (titleLower.includes(qLower) || titleLower.includes(qDeva)) return true;
      return ch.blocks.some((b) => {
        const txt = b.text.toLowerCase();
        return txt.includes(qLower) || txt.includes(qDeva);
      });
    });
  }, [activeSubMenu, activeChapters, vigyanaSearchQuery]);

  const filteredDeviBhagavataChapters = useMemo(() => {
    if (activeSubMenu !== 'deviBhagavata') return activeChapters;
    const match = activeChapters.find((ch) => ch.id === selectedDeviBhagavataId);
    return match ? [match] : activeChapters.length > 0 ? [activeChapters[0]] : [];
  }, [activeSubMenu, activeChapters, selectedDeviBhagavataId]);

  const activeDeviBhagavataAdhyayas = useMemo(() => {
    if (activeSubMenu !== 'deviBhagavata' || filteredDeviBhagavataChapters.length === 0) return [];
    const ch = filteredDeviBhagavataChapters[0];
    const jumps: Array<{ id: string; label: string; title: string }> = [];
    let count = 0;
    ch.blocks.forEach((b, bIdx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) {
        count++;
        jumps.push({
          id: `${ch.id}-block-${bIdx}`,
          label: `अ.${toDevanagariDigits(count)}`,
          title: b.text,
        });
      }
    });
    return jumps;
  }, [activeSubMenu, filteredDeviBhagavataChapters]);

  const readerChapters =
    activeSubMenu === 'bhagavataMahapurana'
      ? filteredBhagavataChapters
      : activeSubMenu === 'deviBhagavata'
      ? filteredDeviBhagavataChapters
      : activeSubMenu === 'hinduDharmaVigyana'
      ? filteredVigyanaChapters
      : activeChapters;

  // Smoothly mount remaining chapters across idle frames so tab switching stays <16ms & lock-free
  useEffect(() => {
    if (readerChapters.length === 0 || visibleChapterCount >= readerChapters.length) return;
    let rafId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const bump = () => {
      setVisibleChapterCount((prev) => Math.min(readerChapters.length, prev + 6));
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(bump);
    } else {
      timerId = setTimeout(bump, 16);
    }

    return () => {
      if (rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [readerChapters.length, visibleChapterCount]);

  // Ensure all chapters are mounted cleanly before printing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleBeforePrint = () => {
      if (activeChapters.length > 0) {
        setVisibleChapterCount(activeChapters.length);
      }
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    return () => window.removeEventListener('beforeprint', handleBeforePrint);
  }, [activeChapters.length]);

  const calculatedRows = useMemo(
    () => calculatePanchagavyaQuantities(unit, multiplier),
    [unit, multiplier]
  );

  const activeQuickJumps =
    activeSubMenu === 'rudri'
      ? RUDRI_QUICK_JUMPS
      : activeSubMenu === 'saptashati'
      ? SAPTASHATI_QUICK_JUMPS
      : activeSubMenu === 'saptahMandap'
      ? MANDAP_QUICK_JUMPS
      : activeSubMenu === 'bhagavadGita'
      ? GITA_QUICK_JUMPS
      : activeSubMenu === 'navagrahaPuja'
      ? NAVAGRAHA_PUJA_QUICK_JUMPS
      : activeSubMenu === 'janmotsavaVidhi'
      ? JANMOTSAVA_QUICK_JUMPS
      : activeSubMenu === 'shilanyasVidhi'
      ? SHILANYAS_QUICK_JUMPS
      : activeSubMenu === 'vastuShanti'
      ? VASTU_SHANTI_QUICK_JUMPS
      : activeSubMenu === 'nagaPuja'
      ? NAGA_PUJA_QUICK_JUMPS
      : activeSubMenu === 'shantikadhyaya'
      ? SHANTIKADHYAYA_QUICK_JUMPS
      : activeSubMenu === 'vivahPaddhati'
      ? VIVAH_QUICK_JUMPS
      : activeSubMenu === 'mandalChakra'
      ? MANDAL_QUICK_JUMPS
      : activeSubMenu === 'hinduVivahDarpan'
      ? DARPAN_QUICK_JUMPS
      : activeSubMenu === 'bhagavataMahapurana'
      ? BHAGAVATA_QUICK_JUMPS
      : activeSubMenu === 'deviBhagavata'
      ? DEVI_BHAGAVATA_QUICK_JUMPS
      : activeSubMenu === 'hinduDharmaVigyana'
      ? VIGYANA_QUICK_JUMPS
      : AGNI_QUICK_JUMPS;

  const prefetchSubMenu = (target: PujaSubMenu) => {
    if (target === 'bhagavataMahapurana') {
      if (!bhagavataSkandhaMap.mahatmya && !getCachedBhagavataSkandha('mahatmya')) {
        void loadBhagavataSkandhaChapters('mahatmya').catch(() => {});
      }
      return;
    }
    if (!chaptersByMenu[target]) {
      void loadPujaChapters(target).catch(() => {});
    }
  };

  const readerRef = useRef<HTMLDivElement | null>(null);

  // Sync deep-link requests from outside (e.g., clicking a Sacred Text directly on Home Grid)
  useEffect(() => {
    if (navigationKey > 0) {
      setActiveSubMenu(initialSubMenu ?? null);
      setVisibleChapterCount(4);
      setShowTocDrawer(false);
      setShowToolsPanel(false);
      setCopiedFull(false);
      setBhagavataSkandhaFilter('mahatmya');
      setBhagavataSearchQuery('');
      setVigyanaSearchQuery('');
      requestAnimationFrame(() => {
        readerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      });
    }
  }, [navigationKey, initialSubMenu]);

  // Full-page reader body scroll lock + Escape key to return to Grid Menu (only when tab is visible)
  useEffect(() => {
    if (typeof document === 'undefined' || !activeSubMenu || !isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showTocDrawer) {
          setShowTocDrawer(false);
        } else {
          setActiveSubMenu(null);
          setShowToolsPanel(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeSubMenu, showTocDrawer, isVisible]);

  const openSubMenu = (next: PujaSubMenu) => {
    recordOpenedPujaMenu(next);
    const cached = chaptersByMenu[next] || getCachedPujaChapters(next);
    if (cached && !chaptersByMenu[next]) {
      setChaptersByMenu((prev) => ({ ...prev, [next]: cached }));
    }
    if (cached) {
      setLoadingMenu(false);
      setMenuLoadError(false);
    }
    setActiveSubMenu(next);
    setVisibleChapterCount(4);
    setShowTocDrawer(false);
    setShowToolsPanel(false);
    setCopiedFull(false);
    setBhagavataSkandhaFilter('mahatmya');
    setBhagavataSearchQuery('');
    setVigyanaSearchQuery('');
    requestAnimationFrame(() => {
      readerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  const closeSubMenu = () => {
    setActiveSubMenu(null);
    setShowTocDrawer(false);
    setShowToolsPanel(false);
    setCopiedFull(false);
    setBhagavataSkandhaFilter('mahatmya');
    setBhagavataSearchQuery('');
    setVigyanaSearchQuery('');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useBackButtonHandler(
    Boolean(isVisible && activeSubMenu !== null),
    () => closeSubMenu(),
    20,
    `puja-reader-${scope}-${activeSubMenu ?? 'none'}`
  );
  useBackButtonHandler(
    Boolean(isVisible && activeSubMenu !== null && showToolsPanel),
    () => setShowToolsPanel(false),
    30,
    `puja-tools-${scope}`
  );
  useBackButtonHandler(
    Boolean(isVisible && activeSubMenu !== null && showTocDrawer),
    () => setShowTocDrawer(false),
    40,
    `puja-toc-${scope}`
  );

  const handleCopyFullText = async () => {
    if (!activeSubMenu) return;
    let rawChapters: AgnisthapanaChapter[];
    try {
      if (activeSubMenu === 'bhagavataMahapurana') {
        rawChapters =
          chaptersByMenu.bhagavataMahapurana || (await loadBhagavataMahapuranaChapters());
      } else {
        rawChapters = activeChapters.length > 0 ? activeChapters : await loadPujaChapters(activeSubMenu);
      }
    } catch {
      return;
    }
    const chapters = rawChapters.map((ch) => ({
      ...ch,
      blocks: ch.blocks.map((block) => ({
        ...block,
        text: resolveLiveSankalpaBlockText(block.text, livePanchang, sankalpaProfile, activeLocation),
      })),
    }));
    const fullText =
      activeSubMenu === 'rudri'
        ? formatRudriText(chapters)
        : activeSubMenu === 'saptashati'
        ? formatDurgaSaptashatiText(chapters)
        : activeSubMenu === 'saptahMandap'
        ? formatSaptahMandapText(chapters)
        : activeSubMenu === 'bhagavadGita'
        ? formatBhagavadGitaText(chapters)
        : activeSubMenu === 'navagrahaPuja'
        ? formatNavagrahaPujaText(chapters)
        : activeSubMenu === 'janmotsavaVidhi'
        ? formatJanmotsavaVidhiText(chapters)
        : activeSubMenu === 'shilanyasVidhi'
        ? formatShilanyasVidhiText(chapters)
        : activeSubMenu === 'vastuShanti'
        ? formatVastuShantiText(chapters)
        : activeSubMenu === 'nagaPuja'
        ? formatNagaPujaText(chapters)
        : activeSubMenu === 'shantikadhyaya'
        ? formatShantikadhyayaText(chapters)
        : activeSubMenu === 'vivahPaddhati'
        ? formatVivahPaddhatiText(chapters)
        : activeSubMenu === 'mandalChakra'
        ? formatMandalChakraText(chapters)
        : activeSubMenu === 'hinduVivahDarpan'
        ? formatHinduVivahDarpanText(chapters)
        : activeSubMenu === 'bhagavataMahapurana'
        ? formatBhagavataMahapuranaText(chapters)
        : activeSubMenu === 'deviBhagavata'
        ? formatDeviBhagavataText(chapters)
        : activeSubMenu === 'hinduDharmaVigyana'
        ? formatHinduDharmaVigyanaText(chapters)
        : formatAgnisthapanaText(chapters);
    navigator.clipboard
      ?.writeText(fullText)
      .then(() => {
        setCopiedFull(true);
        setTimeout(() => setCopiedFull(false), 2200);
      })
      .catch(() => {});
  };

  const handlePrint = () => {
    if (readerChapters.length > 0) {
      setVisibleChapterCount(readerChapters.length);
    }
    if (typeof window !== 'undefined' && window.print) {
      setTimeout(() => window.print(), 40);
    }
  };

  const selectBhagavataSkandha = (key: BhagavataSkandhaKey) => {
    setBhagavataSkandhaFilter(key);
    setVisibleChapterCount(12);
    if (!bhagavataSkandhaMap[key] && !chaptersByMenu.bhagavataMahapurana) {
      const cached = getCachedBhagavataSkandha(key);
      if (cached) {
        setBhagavataSkandhaMap((prev) => ({ ...prev, [key]: cached }));
      }
    }
    requestAnimationFrame(() => {
      readerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const selectDeviBhagavataSection = (id: string) => {
    setSelectedDeviBhagavataId(id);
    setShowTocDrawer(false);
    setVisibleChapterCount(1);
    requestAnimationFrame(() => {
      readerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const scrollToSection = (id: string) => {
    setShowTocDrawer(false);
    if (activeSubMenu === 'deviBhagavata') {
      selectDeviBhagavataSection(id);
      return;
    }
    let listForIndex = readerChapters;
    if (activeSubMenu === 'bhagavataMahapurana') {
      const grp = findBhagavataSkandhaGroup(id);
      if (grp && grp.key !== bhagavataSkandhaFilter) {
        setBhagavataSkandhaFilter(grp.key);
        setBhagavataSearchQuery('');
        const grpChapters = bhagavataSkandhaMap[grp.key] ?? activeChapters.filter((c) => grp.matchChapter(c.id));
        listForIndex = grpChapters;
      } else if (!readerChapters.some((c) => c.id === id) && grp) {
        setBhagavataSearchQuery('');
        const grpChapters = bhagavataSkandhaMap[grp.key] ?? activeChapters.filter((c) => grp.matchChapter(c.id));
        listForIndex = grpChapters;
      }
    }
    const targetIdx = listForIndex.findIndex((c) => c.id === id);
    if (targetIdx >= 0 && targetIdx + 2 > visibleChapterCount) {
      setVisibleChapterCount(Math.min(listForIndex.length, targetIdx + 3));
    }
    if (typeof document === 'undefined') return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  const toggleRudriStep = (num: number) => {
    setRudriStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleChandiChapter = (num: number) => {
    setChandiCompleted((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleMandapStep = (num: number) => {
    setMandapStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleMandapDay = (num: number) => {
    setMandapDaysDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleGitaChapter = (num: number) => {
    setGitaCompleted((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleNavagrahaPlanet = (num: number) => {
    setNavagrahaDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleChiranjivi = (num: number) => {
    setChiranjiviDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleShilanyasStep = (num: number) => {
    setShilanyasStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleVastuStep = (num: number) => {
    setVastuStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleNagaStep = (num: number) => {
    setNagaStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleShantiStep = (num: number) => {
    setShantiStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleVivahStep = (num: number) => {
    setVivahStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleMandalStep = (num: number) => {
    setMandalStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleDarpanStep = (num: number) => {
    setDarpanStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleBhagavataSection = (num: number) => {
    setBhagavataCompleted((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleVigyanaStep = (num: number) => {
    setVigyanaStepsDone((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleDeviBhagavataSection = (num: number) => {
    setDeviBhagavataCompleted((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const adjustFontSize = (delta: number) => {
    setFontSizePx((prev) => Math.min(36, Math.max(14, prev + delta)));
  };

  const bodyStyle: React.CSSProperties = {
    fontSize: `${fontSizePx}px`,
    lineHeight: 1.85,
  };
  const h1Style: React.CSSProperties = {
    fontSize: `${Math.round(fontSizePx * 1.35)}px`,
    lineHeight: 1.45,
  };
  const h2Style: React.CSSProperties = {
    fontSize: `${Math.round(fontSizePx * 1.22)}px`,
    lineHeight: 1.5,
  };
  const h3Style: React.CSSProperties = {
    fontSize: `${Math.round(fontSizePx * 1.08)}px`,
    lineHeight: 1.6,
  };
  const h4Style: React.CSSProperties = {
    fontSize: `${Math.round(fontSizePx * 1.02)}px`,
    lineHeight: 1.65,
  };

  const displayedChapters = readerChapters.slice(0, visibleChapterCount);

  if (activeSubMenu === null) {
    const isPathScope = scope === 'path';
    return (
      <div className="min-h-screen w-full bg-[#fcfaf6] text-[#111111]">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-8 space-y-6">
          {/* Clean Archival Menu Header */}
          <header className="space-y-4 border-b border-stone-200 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#8b1d1d] tracking-normal text-balance">
                  {isPathScope
                    ? lang === 'ne'
                      ? 'भागवत, गीता, मण्डप एवं मण्डल चक्र'
                      : 'Bhagavata, Gita, Mandap & Mandal Chakra'
                    : lang === 'ne'
                    ? 'वैदिक कर्मकाण्ड एवं पूजा विधि'
                    : 'Vedic Karmakanda & Rituals'}
                </h1>
                <p className="text-sm sm:text-base text-stone-600">
                  {isPathScope
                    ? lang === 'ne'
                      ? '५ प्रमुख ग्रन्थ, मण्डप पूजा र मण्डल चक्र ज्ञान · मूल संस्कृत श्लोक, छन्दोबद्ध नेपाली एवं चित्रण'
                      : '5 sacred texts, Mandap Puja & Mandal Chakra · Sanskrit verses, commentary & diagrams'
                    : lang === 'ne'
                    ? '११ प्रामाणिक कर्मकाण्ड विधि · नेपाली निर्देश तथा शुद्ध संस्कृत मन्त्र'
                    : '11 authentic Karmakanda rituals · Nepali guidance & Sanskrit mantras'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                {onBackHome && (
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-xs sm:text-sm font-bold text-stone-700 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span>{lang === 'ne' ? 'मुख्य मेनु' : 'Home'}</span>
                  </button>
                )}

                <div className="relative flex-1 sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder={
                      isPathScope
                        ? lang === 'ne'
                          ? 'ग्रन्थ वा पाठ खोज्नुहोस्...'
                          : 'Search book or path...'
                        : lang === 'ne'
                        ? 'कर्मकाण्ड विधि खोज्नुहोस्...'
                        : 'Search ritual...'
                    }
                    className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-xl text-sm text-[#111111] placeholder:text-stone-400 focus:outline-none focus:border-[#8b1d1d]"
                  />
                </div>
              </div>
            </div>
          </header>

          {/* Clean Grid Mode of Scoped Items */}
          {filteredMenuItems.length === 0 ? (
            <div className="py-12 text-center space-y-3 bg-white border border-stone-200 rounded-2xl">
              <p className="text-sm sm:text-base font-semibold text-stone-600">
                {isPathScope
                  ? lang === 'ne'
                    ? 'खोजिएको ग्रन्थ वा पाठ भेटिएन।'
                    : 'No matching text found.'
                  : lang === 'ne'
                  ? 'खोजिएको कर्मकाण्ड विधि भेटिएन।'
                  : 'No matching ritual found.'}
              </p>
              <button
                type="button"
                onClick={() => setMenuSearch('')}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs sm:text-sm font-bold text-[#8b1d1d] cursor-pointer"
              >
                {lang === 'ne' ? 'सबै देखाउनुहोस्' : 'Show All'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {filteredMenuItems.map((item, idx) => {
                const displayOrder = toDevanagariDigits(String(idx + 1).padStart(2, '0'));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onPointerDown={() => prefetchSubMenu(item.id)}
                    onMouseEnter={() => prefetchSubMenu(item.id)}
                    onClick={() => openSubMenu(item.id)}
                    className="group bg-white hover:bg-[#fffcf7] border border-stone-200 hover:border-[#8b1d1d] rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between gap-4 transition-all duration-150 cursor-pointer hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b1d1d]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="w-10 h-10 rounded-xl bg-[#fcfaf6] border border-stone-200 flex items-center justify-center text-xl shrink-0">
                          <span aria-hidden="true">{item.icon}</span>
                        </span>
                        <span className="text-xs font-bold tabular-nums text-stone-400">
                          {displayOrder}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h2 className="text-base sm:text-lg font-bold text-[#8b1d1d] leading-snug group-hover:text-[#6e1414]">
                          {lang === 'ne' ? item.titleNe : item.titleEn}
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-2">
                          {lang === 'ne' ? item.subtitleNe : item.subtitleEn}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs font-bold text-stone-500">
                      <span>
                        {toDevanagariDigits(item.sectionsCount)}{' '}
                        {lang === 'ne' ? 'खण्ड' : 'sections'}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#1558c0] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                        <span>{lang === 'ne' ? 'खोल्नुहोस्' : 'Open'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const menuBackLabel =
    activeMenuItem?.category === 'path' || scope === 'path'
      ? lang === 'ne'
        ? 'पाठ–ग्रन्थ मेनु'
        : 'Texts Menu'
      : lang === 'ne'
      ? 'कर्मकाण्ड मेनु'
      : 'Karmakanda Menu';

  return (
    <div
      ref={readerRef}
      className="fixed inset-0 z-50 w-full h-full overflow-y-auto bg-white text-[#111111] print:static print:inset-auto print:h-auto print:overflow-visible"
    >
      {/* Full-Page Sticky Top Bar — ONLY the opened item is shown */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200 shadow-xs print:hidden">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-2.5 flex items-center justify-between gap-2">
          {/* Back to Clean Grid Menu + Current Opened Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={closeSubMenu}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-xs sm:text-sm font-bold text-[#8b1d1d] cursor-pointer whitespace-nowrap transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{menuBackLabel}</span>
            </button>
            {activeMenuItem && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span aria-hidden="true" className="text-base sm:text-lg shrink-0">
                  {activeMenuItem.icon}
                </span>
                <span className="text-sm sm:text-base font-bold text-stone-900 truncate">
                  {lang === 'ne' ? activeMenuItem.titleNe : activeMenuItem.titleEn}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center gap-1 sm:gap-2 bg-stone-100 border border-stone-300 rounded-xl px-2 py-1">
              <button
                type="button"
                onClick={() => adjustFontSize(-2)}
                className="px-1.5 py-0.5 rounded-lg hover:bg-stone-200 text-sm sm:text-base font-bold text-stone-900 cursor-pointer"
                aria-label="अक्षर सानो बनाउनुहोस्"
                title="अक्षर सानो"
              >
                A-
              </button>
              <span className="text-sm sm:text-base font-extrabold text-[#8b1d1d] min-w-[26px] text-center">
                {toDevanagariDigits(fontSizePx)}
              </span>
              <button
                type="button"
                onClick={() => adjustFontSize(2)}
                className="px-1.5 py-0.5 rounded-lg hover:bg-stone-200 text-sm sm:text-base font-bold text-stone-900 cursor-pointer"
                aria-label="अक्षर ठूलो बनाउनुहोस्"
                title="परैबाट पढ्न अक्षर ठूलो"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowToolsPanel((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                showToolsPanel
                  ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-900 border-stone-300'
              }`}
              title={
                activeSubMenu === 'rudri'
                  ? 'रुद्राभिषेक ११ आवृत्ति (नमक–चमक) काउन्टर'
                  : activeSubMenu === 'saptashati'
                  ? 'नवार्ण जप (१०८) र चण्डी पाठ (१३ अध्याय) ट्र्याकर'
                  : activeSubMenu === 'saptahMandap'
                  ? 'सप्ताहमण्डप १७-क्रम पूजन, ७-दिने पारायण र १०८ जप'
                  : activeSubMenu === 'bhagavadGita'
                  ? 'श्रीमद्भगवद्गीता १८ अध्याय पारायण र १०८ जप काउन्टर'
                  : activeSubMenu === 'navagrahaPuja'
                  ? '९ ग्रह पूजन क्रम ट्र्याकर र नवग्रह शान्ति १०८ जप'
                  : activeSubMenu === 'janmotsavaVidhi'
                  ? 'अष्टचिरञ्जीवी/षष्ठी क्रम र महामृत्युञ्जय १०८ जप'
                  : activeSubMenu === 'shilanyasVidhi'
                  ? 'शिलान्यास १२-क्रम र वास्तोष्पति १०८ जप'
                  : activeSubMenu === 'vastuShanti'
                  ? 'वास्तुशान्ति १२-क्रम र वास्तोष्पति १०८ जप'
                  : activeSubMenu === 'nagaPuja'
                  ? 'नवनाग पूजन क्रम र नागगायत्री १०८ जप'
                  : activeSubMenu === 'shantikadhyaya'
                  ? 'शान्तिकाध्याय ८-खण्ड पाठ र शिव शान्ति १०८ जप'
                  : activeSubMenu === 'vivahPaddhati'
                  ? 'विवाह १२-क्रम र मङ्गल १०८ जप'
                  : activeSubMenu === 'mandalChakra'
                  ? 'मण्डल ९-क्रम र मण्डलदेवता १०८ जप'
                  : activeSubMenu === 'hinduVivahDarpan'
                  ? 'वैदिक विवाह दर्पण ८-क्रम र मङ्गल १०८ जप'
                  : activeSubMenu === 'bhagavataMahapurana'
                  ? 'भागवत १२ स्कन्ध पारायण क्रम र द्वादशाक्षरी १०८ जप'
                  : activeSubMenu === 'deviBhagavata'
                  ? 'देवीभागवत १२ स्कन्ध पारायण क्रम र नवार्ण १०८ जप'
                  : activeSubMenu === 'hinduDharmaVigyana'
                  ? 'हिन्दू धर्म र विज्ञान — ७ खण्ड अध्ययन ट्र्याकर'
                  : 'पञ्चगव्य परिमाण गणना र गायत्री जप काउन्टर'
              }
            >
              <Calculator className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {activeSubMenu === 'rudri'
                  ? 'आवृत्ति'
                  : activeSubMenu === 'saptashati'
                  ? 'नवार्ण / पाठ'
                  : activeSubMenu === 'saptahMandap'
                  ? 'मण्डप क्रम'
                  : activeSubMenu === 'bhagavadGita'
                  ? 'गीता पारायण'
                  : activeSubMenu === 'navagrahaPuja'
                  ? 'नवग्रह क्रम'
                  : activeSubMenu === 'janmotsavaVidhi'
                  ? 'चिरञ्जीवी क्रम'
                  : activeSubMenu === 'shilanyasVidhi'
                  ? 'शिलान्यास क्रम'
                  : activeSubMenu === 'vastuShanti'
                  ? 'वास्तु क्रम'
                  : activeSubMenu === 'nagaPuja'
                  ? 'नवनाग क्रम'
                  : activeSubMenu === 'shantikadhyaya'
                  ? 'शान्ति पाठ'
                  : activeSubMenu === 'vivahPaddhati'
                  ? 'विवाह क्रम'
                  : activeSubMenu === 'mandalChakra'
                  ? 'मण्डल क्रम'
                  : activeSubMenu === 'hinduVivahDarpan'
                  ? 'विवाह दर्पण'
                  : activeSubMenu === 'bhagavataMahapurana'
                  ? 'स्कन्ध पारायण'
                  : activeSubMenu === 'deviBhagavata'
                  ? 'नवाह्न / जप'
                  : activeSubMenu === 'hinduDharmaVigyana'
                  ? 'अध्ययन क्रम'
                  : 'गणना / जप'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCopyFullText}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-900 text-xs font-bold cursor-pointer"
              title="सम्पूर्ण पाठ कपि गर्नुहोस्"
            >
              {copiedFull ? (
                <Check className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{copiedFull ? 'कपि भयो' : 'कपि'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-900 text-xs font-bold cursor-pointer"
              title="प्रिन्ट गर्नुहोस्"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Slim 1-line Quick-Jump Strip / Bhagavata Skandha Filter Tabs */}
        {activeSubMenu === 'bhagavataMahapurana' ? (
          <div className="w-full px-4 sm:px-8 lg:px-12 pb-2 space-y-1.5 border-t border-stone-100 pt-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold [&::-webkit-scrollbar]:hidden">
              {BHAGAVATA_SKANDHA_GROUPS.map((grp) => (
                <button
                  key={grp.key}
                  type="button"
                  onClick={() => selectBhagavataSkandha(grp.key)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg border cursor-pointer whitespace-nowrap transition-colors ${
                    bhagavataSkandhaFilter === grp.key
                      ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                      : 'bg-stone-100 text-[#8b1d1d] border-stone-200 hover:bg-stone-200'
                  }`}
                >
                  {grp.shortLabel}
                </button>
              ))}
            </div>
            {readerChapters.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold [&::-webkit-scrollbar]:hidden">
                <span className="text-stone-500 shrink-0">अध्याय:</span>
                {readerChapters.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => scrollToSection(ch.id)}
                    className="shrink-0 px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[#8b1d1d] cursor-pointer whitespace-nowrap"
                    title={ch.title}
                  >
                    अ.{toDevanagariDigits(idx + 1)}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : activeSubMenu === 'deviBhagavata' ? (
          <div className="w-full px-4 sm:px-8 lg:px-12 pb-2 space-y-1.5 border-t border-stone-100 pt-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold [&::-webkit-scrollbar]:hidden">
              {DEVI_BHAGAVATA_QUICK_JUMPS.map((tab) => {
                const isActive =
                  (filteredDeviBhagavataChapters[0]?.id || selectedDeviBhagavataId) === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectDeviBhagavataSection(tab.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg border cursor-pointer whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                        : 'bg-stone-100 text-[#8b1d1d] border-stone-200 hover:bg-stone-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            {activeDeviBhagavataAdhyayas.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold [&::-webkit-scrollbar]:hidden">
                <span className="text-stone-500 shrink-0">अध्याय:</span>
                {activeDeviBhagavataAdhyayas.map((adj) => (
                  <button
                    key={adj.id}
                    type="button"
                    onClick={() =>
                      document.getElementById(adj.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className="shrink-0 px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[#8b1d1d] cursor-pointer whitespace-nowrap"
                    title={adj.title}
                  >
                    {adj.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full px-4 sm:px-8 lg:px-12 pb-2 flex items-center gap-2 overflow-x-auto text-xs sm:text-sm font-bold border-t border-stone-100 pt-1.5 [&::-webkit-scrollbar]:hidden">
            {activeQuickJumps.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => scrollToSection(tab.id)}
                className="shrink-0 px-2 py-0.5 rounded hover:bg-stone-100 text-[#8b1d1d] hover:text-[#1558c0] transition-colors cursor-pointer whitespace-nowrap"
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Floating Right Table-of-Contents Button */}
      <button
        type="button"
        onClick={() => setShowTocDrawer((v) => !v)}
        className="fixed right-0 top-32 sm:top-36 z-40 bg-[#7a1c1c] hover:bg-[#5e1414] text-white p-2.5 sm:p-3 rounded-l-xl shadow-lg cursor-pointer transition-all print:hidden"
        aria-label="विषय सूची खोल्नुहोस्"
        title={`विषय सूची (${toDevanagariDigits(activeChapters.length)} खण्ड)`}
      >
        <ListOrdered className="w-5 h-5" />
      </button>

      {/* Slide-out TOC Drawer for active Puja Sub-menu */}
      {showTocDrawer && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 flex justify-end print:hidden"
          onClick={() => setShowTocDrawer(false)}
        >
          <div
            className="w-80 max-w-[85vw] bg-white text-[#111111] h-full shadow-2xl border-l border-stone-200 p-4 flex flex-col gap-1.5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-2.5 mb-1 sticky top-0 bg-white">
              <h3 className="font-bold text-base text-[#8b1d1d]">
                {activeSubMenu === 'rudri'
                  ? 'रूद्री विषय सूची'
                  : activeSubMenu === 'saptashati'
                  ? 'दुर्गा सप्तशती विषय सूची'
                  : activeSubMenu === 'saptahMandap'
                  ? 'सप्ताहमण्डप पूजा विषय सूची'
                  : activeSubMenu === 'bhagavadGita'
                  ? 'श्रीमद्भगवद्गीता विषय सूची'
                  : activeSubMenu === 'navagrahaPuja'
                  ? 'नवग्रह पूजन विषय सूची'
                  : activeSubMenu === 'janmotsavaVidhi'
                  ? 'जन्मोत्सव विधि विषय सूची'
                  : activeSubMenu === 'shilanyasVidhi'
                  ? 'गृहारम्भ–शिलान्यास विषय सूची'
                  : activeSubMenu === 'vastuShanti'
                  ? 'वास्तुशान्ति विषय सूची'
                  : activeSubMenu === 'nagaPuja'
                  ? 'नाग पूजा (कालसर्प) विषय सूची'
                  : activeSubMenu === 'shantikadhyaya'
                  ? 'शान्तिकाध्यायः विषय सूची'
                  : activeSubMenu === 'vivahPaddhati'
                  ? 'विवाह पद्धति विषय सूची'
                  : activeSubMenu === 'mandalChakra'
                  ? 'मण्डल चक्र ज्ञान विषय सूची'
                  : activeSubMenu === 'hinduVivahDarpan'
                  ? 'वैदिक विवाह दर्पण विषय सूची'
                  : activeSubMenu === 'bhagavataMahapurana'
                  ? 'श्रीमद्भागवत महापुराण विषय सूची'
                  : activeSubMenu === 'deviBhagavata'
                  ? 'श्रीमद्देवीभागवत विषय सूची'
                  : activeSubMenu === 'hinduDharmaVigyana'
                  ? 'हिन्दू धर्म र विज्ञान विषय सूची'
                  : 'अग्निस्थापना विषय सूची'}{' '}
                ({toDevanagariDigits(activeChapters.length)} खण्ड)
              </h3>
              <button
                type="button"
                onClick={() => setShowTocDrawer(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {activeSubMenu === 'bhagavataMahapurana' ? (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bhagavataSearchQuery}
                    onChange={(e) => setBhagavataSearchQuery(e.target.value)}
                    placeholder="स्कन्ध, अध्याय वा श्लोक खोज्नुहोस्..."
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-8 pr-8 py-1.5 text-xs font-medium text-stone-900 focus:outline-none focus:border-[#8b1d1d]"
                  />
                  {bhagavataSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setBhagavataSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {BHAGAVATA_SKANDHA_GROUPS.map((grp) => {
                  const q = bhagavataSearchQuery.trim().toLowerCase();
                  const qDeva = toDevanagariDigits(bhagavataSearchQuery.trim()).toLowerCase();
                  const sourceList =
                    chaptersByMenu.bhagavataMahapurana
                      ? activeChapters.filter((ch) => grp.matchChapter(ch.id))
                      : bhagavataSkandhaMap[grp.key] ?? [];
                  const grpChapters = sourceList.filter((ch) => {
                    if (!q) return true;
                    if (ch.title.toLowerCase().includes(q) || ch.title.toLowerCase().includes(qDeva)) {
                      return true;
                    }
                    return ch.blocks.some((b) => {
                      const t = b.text.toLowerCase();
                      return t.includes(q) || t.includes(qDeva);
                    });
                  });
                  if (q && grpChapters.length === 0) return null;
                  const isExpanded = Boolean(q) || Boolean(expandedTocSkandhas[grp.key]);
                  return (
                    <div key={grp.key} className="border border-stone-200 rounded-xl overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          const nextOpen = !expandedTocSkandhas[grp.key];
                          setExpandedTocSkandhas((prev) => ({
                            ...prev,
                            [grp.key]: nextOpen,
                          }));
                          if (nextOpen && grpChapters.length === 0 && !chaptersByMenu.bhagavataMahapurana) {
                            void loadBhagavataSkandhaChapters(grp.key)
                              .then((loaded) => {
                                setBhagavataSkandhaMap((prev) => ({ ...prev, [grp.key]: loaded }));
                              })
                              .catch(() => {});
                          }
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-stone-100 hover:bg-stone-200/80 text-left cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#8b1d1d]">{grp.titleNe}</div>
                          <div className="text-[11px] text-stone-600">{grp.subtitleNe}</div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {grpChapters.length > 0 && (
                            <span className="text-[11px] font-bold text-[#1558c0] bg-white px-1.5 py-0.5 rounded border border-stone-200">
                              {toDevanagariDigits(grpChapters.length)}
                            </span>
                          )}
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-stone-600" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-stone-600" />
                          )}
                        </div>
                      </button>
                      {isExpanded && (
                        <div className="p-1.5 space-y-1 bg-white">
                          {grpChapters.length === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setShowTocDrawer(false);
                                selectBhagavataSkandha(grp.key);
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-xs font-bold text-[#8b1d1d] cursor-pointer"
                            >
                              यो स्कन्ध खोल्नुहोस् →
                            </button>
                          ) : (
                            grpChapters.map((chapter, cIdx) => (
                              <button
                                key={chapter.id}
                                type="button"
                                onClick={() => scrollToSection(chapter.id)}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-amber-50 text-xs font-semibold text-stone-800 cursor-pointer flex items-baseline gap-1.5"
                              >
                                <span className="font-bold text-[#8b1d1d] shrink-0">
                                  {toDevanagariDigits(cIdx + 1)}.
                                </span>
                                <span>{chapter.title}</span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              activeChapters.map((chapter, idx) => {
                const isSelectedDevi =
                  activeSubMenu === 'deviBhagavata' &&
                  (filteredDeviBhagavataChapters[0]?.id || selectedDeviBhagavataId) === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => scrollToSection(chapter.id)}
                    className={`text-left px-3 py-2 rounded-xl text-sm font-semibold cursor-pointer border flex items-baseline gap-2 transition-colors ${
                      isSelectedDevi
                        ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                        : 'hover:bg-stone-100 text-stone-800 border-transparent hover:border-stone-200'
                    }`}
                  >
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        isSelectedDevi ? 'text-amber-100' : 'text-[#8b1d1d]'
                      }`}
                    >
                      {toDevanagariDigits(idx + 1)}.
                    </span>
                    <span>{chapter.title}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Collapsible Contextual Utility Drawer */}
      {showToolsPanel && (
        <div className="bg-stone-50 border-b border-stone-300 print:hidden">
          <div className="w-full px-4 sm:px-8 lg:px-12 py-4 space-y-4">
            {activeSubMenu === 'agnisthapana' ? (
              <>
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      पञ्चगव्य परिमाण गणना (८ : १६ : १२ : १० : ८ : ४)
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center bg-stone-100 border border-stone-300 rounded-lg p-0.5 text-xs">
                        {(
                          [
                            { id: 'masha', label: 'माष / पल' },
                            { id: 'ml', label: 'मि.लि. / ग्राम' },
                            { id: 'spoon', label: 'चम्चा' },
                          ] as const
                        ).map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => setUnit(u.id)}
                            className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                              unit === u.id ? 'bg-[#1558c0] text-white' : 'text-stone-800'
                            }`}
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1 bg-stone-100 border border-stone-300 rounded-lg px-2 py-1">
                        <button
                          type="button"
                          onClick={() => setMultiplier((m) => Math.max(1, m - 1))}
                          className="p-0.5 rounded hover:bg-stone-200 text-stone-900 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-stone-900 min-w-[42px] text-center">
                          {toDevanagariDigits(multiplier)}×
                        </span>
                        <button
                          type="button"
                          onClick={() => setMultiplier((m) => Math.min(20, m + 1))}
                          className="p-0.5 rounded hover:bg-stone-200 text-stone-900 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {calculatedRows.map(({ ingredient, calculatedAmount, unitLabelNe }) => (
                      <div
                        key={ingredient.id}
                        className="bg-stone-50 border border-stone-200 rounded-xl p-2 text-center"
                      >
                        <div className="text-xs font-bold text-stone-900">{ingredient.nameNe}</div>
                        <div className="text-base font-extrabold text-[#1558c0]">
                          {formatAmountDisplay(calculatedAmount)} {unitLabelNe}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white border border-stone-300 rounded-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                      <span>गायत्री जप काउन्टर: {toDevanagariDigits(gayatriCount)} / १०</span>
                      {gayatriCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setGayatriCount(0)}
                          className="text-[#8b1d1d] cursor-pointer"
                        >
                          रिसेट
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setGayatriCount((c) => (c >= 10 ? 10 : c + 1))}
                      className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        gayatriCount >= 10
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                      }`}
                    >
                      {gayatriCount >= 10
                        ? "✓ १० पटक गायत्री जप पूरा — 'ॐ' भन्दै प्राशन गर्नुहोस्"
                        : `जप गन्नुहोस् (${toDevanagariDigits(gayatriCount + 1)} / १०)`}
                    </button>
                  </div>

                  <div className="bg-white border border-stone-300 rounded-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                      <span>पञ्चगव्य प्राशन (३ पटक): {toDevanagariDigits(prashanCount)} / ३</span>
                      {prashanCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setPrashanCount(0)}
                          className="text-[#8b1d1d] cursor-pointer"
                        >
                          रिसेट
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrashanCount((c) => (c >= 3 ? 3 : c + 1))}
                      className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        prashanCount >= 3
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#8b1d1d] hover:bg-[#6e1515] text-white'
                      }`}
                    >
                      {prashanCount >= 3
                        ? '✓ ३ पटक प्राशन सम्पन्न भयो'
                        : `प्राशन गन्नुहोस् (${toDevanagariDigits(prashanCount + 1)} / ३)`}
                    </button>
                  </div>
                </div>
              </>
            ) : activeSubMenu === 'rudri' ? (
              <div className="space-y-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      साङ्ग रूद्री पूजा क्रम ({toDevanagariDigits(rudriStepsDone.length)} / ५)
                    </span>
                    {rudriStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setRudriStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {RUDRI_ANGA_STEPS.map((label, idx) => {
                      const stepNum = idx + 1;
                      const done = rudriStepsDone.includes(stepNum);
                      return (
                        <button
                          key={stepNum}
                          type="button"
                          onClick={() => toggleRudriStep(stepNum)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        नमक–चमक रुद्राभिषेक (११ आवृत्ति) काउन्टर
                      </span>
                      <span className="text-xs text-stone-600">
                        पञ्चम अध्याय (११ पटक) र अष्टम अध्याय (४, ४, ४, ३, ३, ३, २, १, १, २ मन्त्र विश्राम) = १ रुद्र
                      </span>
                    </div>
                    {rudraAvritti > 0 && (
                      <button
                        type="button"
                        onClick={() => setRudraAvritti(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRudraAvritti((c) => (c >= 11 ? 11 : c + 1))}
                      className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                        rudraAvritti >= 11
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                      }`}
                    >
                      {rudraAvritti >= 11
                        ? '✓ ११ आवृत्ति (१ पूर्ण रुद्राभिषेक) सम्पन्न'
                        : `अर्को आवृत्ति गन्नुहोस् (${toDevanagariDigits(rudraAvritti + 1)} / ११): ${NAMAK_CHAMAK_STAGES[rudraAvritti]}`}
                    </button>
                  </div>

                  <div className="grid grid-cols-11 gap-1">
                    {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRudraAvritti(n)}
                        className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                          n <= rudraAvritti
                            ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                            : 'bg-stone-100 text-stone-700 border-stone-300'
                        }`}
                      >
                        {toDevanagariDigits(n)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'saptahMandap' ? (
              <div className="space-y-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      सप्ताहमण्डप (पुरुषोत्तमपूजा) १७ क्रम ({toDevanagariDigits(mandapStepsDone.length)} / १७)
                    </span>
                    {mandapStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMandapStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5">
                    {MANDAP_SEVENTEEN_STEPS.map((label, idx) => {
                      const stepNum = idx + 1;
                      const done = mandapStepsDone.includes(stepNum);
                      return (
                        <button
                          key={stepNum}
                          type="button"
                          onClick={() => toggleMandapStep(stepNum)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-sm text-[#8b1d1d] block">
                          नित्य पाठारम्भ जप (१०८)
                        </span>
                        <span className="text-xs text-[#1558c0] font-bold">
                          ॐ नमो भगवते वासुदेवाय ॥
                        </span>
                      </div>
                      {mandapMantraCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setMandapMantraCount(0)}
                          className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                        >
                          रिसेट
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setMandapMantraCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                      }
                      className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                        mandapMantraCount >= NAVARNA_TARGET
                          ? 'bg-emerald-700 text-white'
                          : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                      }`}
                    >
                      {mandapMantraCount >= NAVARNA_TARGET
                        ? '✓ १०८ जप (१ माला) सम्पन्न भयो'
                        : `जप गन्नुहोस् (${toDevanagariDigits(mandapMantraCount)} / १०८)`}
                    </button>
                  </div>

                  <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#8b1d1d]">
                        ७-दिने सप्ताह पारायण ({toDevanagariDigits(mandapDaysDone.length)} / ७ दिन)
                      </span>
                      {mandapDaysDone.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setMandapDaysDone([])}
                          className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                        >
                          रिसेट
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: 7 }, (_, i) => i + 1).map((d) => {
                        const done = mandapDaysDone.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleMandapDay(d)}
                            className={`py-2 rounded-lg text-xs font-bold cursor-pointer border ${
                              done
                                ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                                : 'bg-stone-100 text-stone-700 border-stone-300'
                            }`}
                          >
                            दिन {toDevanagariDigits(d)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'bhagavadGita' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        भगवद्गीता नित्य जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ नमो भगवते वासुदेवाय ॥
                      </span>
                    </div>
                    {gitaJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setGitaJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setGitaJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      gitaJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {gitaJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ वासुदेव मन्त्र जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(gitaJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      गीता १८ अध्याय पारायण ({toDevanagariDigits(gitaCompleted.length)} / १८)
                    </span>
                    {gitaCompleted.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setGitaCompleted([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-9 gap-1">
                    {Array.from({ length: 18 }, (_, i) => i + 1).map((n) => {
                      const done = gitaCompleted.includes(n);
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => toggleGitaChapter(n)}
                          className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                        >
                          {toDevanagariDigits(n)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'navagrahaPuja' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        नवग्रह शान्ति प्रार्थना जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ब्रह्मा मुरारिस्त्रिपुरान्तकारी... सर्वे ग्रहाः शान्तिकरा भवन्तु ॥
                      </span>
                    </div>
                    {navagrahaJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setNavagrahaJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNavagrahaJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      navagrahaJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {navagrahaJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ नवग्रह शान्ति जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(navagrahaJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      नवग्रह पूजन क्रम ({toDevanagariDigits(navagrahaDone.length)} / ९ ग्रह)
                    </span>
                    {navagrahaDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setNavagrahaDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {NAVAGRAHA_PLANET_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = navagrahaDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleNavagrahaPlanet(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'janmotsavaVidhi' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        महामृत्युञ्जय / आयुष्य जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ...
                      </span>
                    </div>
                    {janmotsavaJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setJanmotsavaJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setJanmotsavaJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      janmotsavaJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {janmotsavaJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ महामृत्युञ्जय जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(janmotsavaJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      अष्टचिरञ्जीवी एवं षष्ठी पूजन क्रम ({toDevanagariDigits(chiranjiviDone.length)} / ९)
                    </span>
                    {chiranjiviDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setChiranjiviDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {CHIRANJIVI_PUJA_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = chiranjiviDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleChiranjivi(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'shilanyasVidhi' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        वास्तोष्पति शान्ति जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ वास्तोष्पते प्रति जानीह्यस्मान् स्वावेशो अनमीवो भवा नः ॥
                      </span>
                    </div>
                    {shilanyasJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setShilanyasJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setShilanyasJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      shilanyasJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {shilanyasJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ वास्तोष्पति जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(shilanyasJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      शिलान्यास पूजा क्रम ({toDevanagariDigits(shilanyasStepsDone.length)} / १२)
                    </span>
                    {shilanyasStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShilanyasStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SHILANYAS_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = shilanyasStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleShilanyasStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'vastuShanti' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        वास्तुशान्ति / वास्तोष्पति जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ वास्तोष्पते प्रति जानीह्यस्मान् स्वावेशो अनमीवो भवा नः ॥
                      </span>
                    </div>
                    {vastuJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setVastuJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setVastuJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      vastuJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {vastuJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ वास्तुशान्ति जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(vastuJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      वास्तुशान्ति पूजा क्रम ({toDevanagariDigits(vastuStepsDone.length)} / १२)
                    </span>
                    {vastuStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setVastuStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {VASTU_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = vastuStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleVastuStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'nagaPuja' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        नागगायत्री मन्त्र जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ नागकुलाय विद्महे विषदन्ताय धीमहि तन्नो सर्पः प्रचोदयात् ॥
                      </span>
                    </div>
                    {nagaJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setNagaJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setNagaJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      nagaJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {nagaJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ नागगायत्री जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(nagaJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      नवनाग एवं कालसर्प शान्ति क्रम ({toDevanagariDigits(nagaStepsDone.length)} / १२)
                    </span>
                    {nagaStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setNagaStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {NAGA_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = nagaStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleNagaStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'shantikadhyaya' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        शिव शान्ति मन्त्र जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ नमः शिवाय शान्ताय सर्वोपद्रवनाशिने ॥
                      </span>
                    </div>
                    {shantiJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setShantiJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setShantiJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      shantiJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {shantiJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ शिव शान्ति जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(shantiJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      शान्तिकाध्याय पारायण क्रम ({toDevanagariDigits(shantiStepsDone.length)} / ८)
                    </span>
                    {shantiStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShantiStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {SHANTIKADHYAYA_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = shantiStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleShantiStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'vivahPaddhati' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        लक्ष्मीनारायण मङ्गल जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ श्रीलक्ष्मीनारायणाभ्यां नमः । शुभं भवतु ॥
                      </span>
                    </div>
                    {vivahJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setVivahJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setVivahJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      vivahJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {vivahJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ विवाह मङ्गल जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(vivahJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      नेपाली विवाह पद्धति क्रम ({toDevanagariDigits(vivahStepsDone.length)} / १२)
                    </span>
                    {vivahStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setVivahStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {VIVAH_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = vivahStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleVivahStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'mandalChakra' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        मण्डल एवं वास्तुदेवता जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ वास्तोष्पतये सर्वमण्डलदेवताभ्यो नमः ॥
                      </span>
                    </div>
                    {mandalJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setMandalJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setMandalJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      mandalJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {mandalJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ मण्डलदेवता जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(mandalJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      मण्डल निर्माण क्रम ({toDevanagariDigits(mandalStepsDone.length)} / ९)
                    </span>
                    {mandalStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMandalStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {MANDAL_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = mandalStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleMandalStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'hinduVivahDarpan' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        दाम्पत्य मङ्गल मन्त्र जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ समञ्जन्तु विश्वेदेवाः समापो हृदयानि नौ ॥
                      </span>
                    </div>
                    {darpanJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setDarpanJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDarpanJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      darpanJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {darpanJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ दाम्पत्य मङ्गल जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(darpanJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      वैदिक विवाह दर्पण क्रम ({toDevanagariDigits(darpanStepsDone.length)} / ८)
                    </span>
                    {darpanStepsDone.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDarpanStepsDone([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {DARPAN_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = darpanStepsDone.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleDarpanStep(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'bhagavataMahapurana' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        द्वादशाक्षरी मूलमन्त्र जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ नमो भगवते वासुदेवाय ॥
                      </span>
                    </div>
                    {bhagavataJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setBhagavataJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBhagavataJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      bhagavataJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {bhagavataJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ द्वादशाक्षरी मन्त्र जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(bhagavataJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      भागवत माहात्म्य एवं १२ स्कन्ध पारायण ({toDevanagariDigits(bhagavataCompleted.length)} / १४)
                    </span>
                    {bhagavataCompleted.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setBhagavataCompleted([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {BHAGAVATA_SKANDHA_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = bhagavataCompleted.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleBhagavataSection(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'deviBhagavata' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        नवार्ण मूलमन्त्र जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे ॥
                      </span>
                    </div>
                    {deviBhagavataJapaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setDeviBhagavataJapaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDeviBhagavataJapaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))
                    }
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      deviBhagavataJapaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {deviBhagavataJapaCount >= NAVARNA_TARGET
                      ? '✓ १०८ नवार्ण मन्त्र जप (१ माला) सम्पन्न भयो'
                      : `जप गन्नुहोस् (${toDevanagariDigits(deviBhagavataJapaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      देवीभागवत माहात्म्य, १२ स्कन्ध र पारायण ({toDevanagariDigits(deviBhagavataCompleted.length)} / १४)
                    </span>
                    {deviBhagavataCompleted.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDeviBhagavataCompleted([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {DEVI_BHAGAVATA_STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const done = deviBhagavataCompleted.includes(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => toggleDeviBhagavataSection(num)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSubMenu === 'hinduDharmaVigyana' ? (
              <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-[#8b1d1d] block">
                      «क्यों?» — हिन्दू धर्म र विज्ञान अध्ययन क्रम ({toDevanagariDigits(vigyanaStepsDone.length)} / ७)
                    </span>
                    <span className="text-xs text-stone-600">
                      जम्मा ५५ प्रश्नोत्तर · पढेका खण्डमा चिनो लगाउनुहोस्
                    </span>
                  </div>
                  {vigyanaStepsDone.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setVigyanaStepsDone([])}
                      className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                    >
                      रिसेट
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                  {VIGYANA_STEP_LABELS.map((label, idx) => {
                    const num = idx + 1;
                    const done = vigyanaStepsDone.includes(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => toggleVigyanaStep(num)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border text-left truncate ${
                          done
                            ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                            : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-[#8b1d1d] block">
                        नवार्ण मन्त्र जप (१ माला = १०८)
                      </span>
                      <span className="text-xs text-[#1558c0] font-bold">
                        ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे ॥
                      </span>
                    </div>
                    {navarnaCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setNavarnaCount(0)}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setNavarnaCount((c) => (c >= NAVARNA_TARGET ? NAVARNA_TARGET : c + 1))}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                      navarnaCount >= NAVARNA_TARGET
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#1558c0] hover:bg-[#10479e] text-white'
                    }`}
                  >
                    {navarnaCount >= NAVARNA_TARGET
                      ? '✓ १०८ नवार्ण मन्त्र जप (१ माला) सम्पन्न भयो'
                      : `नवार्ण जप गन्नुहोस् (${toDevanagariDigits(navarnaCount)} / १०८)`}
                  </button>
                </div>

                <div className="bg-white border border-stone-300 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#8b1d1d]">
                      सप्तशती १३ अध्याय पारायण ({toDevanagariDigits(chandiCompleted.length)} / १३)
                    </span>
                    {chandiCompleted.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setChandiCompleted([])}
                        className="text-xs font-bold text-[#8b1d1d] cursor-pointer"
                      >
                        रिसेट
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 13 }, (_, i) => i + 1).map((n) => {
                      const done = chandiCompleted.includes(n);
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => toggleChandiChapter(n)}
                          className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                            done
                              ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                              : 'bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                        >
                          {toDevanagariDigits(n)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full-Page High-Contrast Pustak Book Reader */}
      <article className="w-full px-4 sm:px-8 md:px-14 lg:px-20 py-6 sm:py-10 pb-20 space-y-8 bg-white text-[#111111]">
        <h1 className="font-bold text-[#8b1d1d] tracking-normal" style={h1Style}>
          {activeSubMenu === 'rudri'
            ? 'सरल रुद्राष्टाध्यायी — साङ्ग रूद्री पाठ (शिव पूर्वाङ्ग, विनियोग र उत्तराङ्ग सहित)'
            : activeSubMenu === 'saptashati'
            ? 'श्रीदुर्गासप्तशती — सम्पूर्ण मूल पाठ (७०० मन्त्र, गीताप्रेस)'
            : activeSubMenu === 'saptahMandap'
            ? 'साङ्ग सप्ताहमण्डप पूजा विधि — सम्पूर्ण क्रम'
            : activeSubMenu === 'bhagavadGita'
            ? 'श्रीमद्भगवद्गीता — माहात्म्य एवं सम्पूर्ण १८ अध्याय'
            : activeSubMenu === 'navagrahaPuja'
            ? 'संक्षिप्त नवग्रह पूजन विधि — सम्पूर्ण क्रम'
            : activeSubMenu === 'janmotsavaVidhi'
            ? 'जन्मोत्सव (वर्षवृद्धि) पूजा विधि — सम्पूर्ण क्रम'
            : activeSubMenu === 'shilanyasVidhi'
            ? 'गृहारम्भ एवं शिलान्यास पद्धति — सम्पूर्ण क्रम'
            : activeSubMenu === 'vastuShanti'
            ? 'वास्तुशान्ति पद्धति (गृहप्रवेश सहित) — सम्पूर्ण क्रम'
            : activeSubMenu === 'nagaPuja'
            ? 'नाग देवता पूजन विधि (कालसर्प दोष शान्ति) — सम्पूर्ण क्रम'
            : activeSubMenu === 'shantikadhyaya'
            ? 'शान्तिकाध्यायः (शिवधर्मपुराण) — सम्पूर्ण मूल पाठ'
            : activeSubMenu === 'vivahPaddhati'
            ? 'नेपाली विवाह पद्धतिः — सम्पूर्ण वैदिक क्रम'
            : activeSubMenu === 'mandalChakra'
            ? 'मण्डल चक्र ज्ञान — सम्पूर्ण मण्डल, वास्तु, कुण्ड र यन्त्र चित्रण'
            : activeSubMenu === 'hinduVivahDarpan'
            ? 'वैदिक विवाह दर्पणः — सम्पूर्ण मन्त्रार्थ सहित विवाह विधिः'
            : activeSubMenu === 'bhagavataMahapurana'
            ? 'श्रीमद्भागवत महापुराण — मोटे अक्षर मूल संस्कृत श्लोक एवं छन्दोबद्ध नेपाली श्लोक (१२ स्कन्ध)'
            : activeSubMenu === 'deviBhagavata'
            ? 'श्रीमद्देवीभागवत महापुराण — कथासार, संस्कृत + नेपाली'
            : activeSubMenu === 'hinduDharmaVigyana'
            ? '«क्यों?» — हिन्दू धर्मका मान्यता एवं जिज्ञासाहरूको विज्ञानसम्मत उत्तर (नेपाली अनुवाद सहित)'
            : 'अग्निस्थापना — सम्पूर्ण विधि'}
        </h1>

        {activeSubMenu === 'hinduDharmaVigyana' && (
          <div className="bg-stone-50 border border-stone-300 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#8b1d1d]">
                  विषय एवं प्रश्नोत्तर खोज (५५ वैज्ञानिक प्रश्नोत्तर)
                </h2>
                <p className="text-xs text-stone-600">
                  हिन्दू धर्मका परम्परा, तिलक, सिन्दूर, शङ्ख, तुलसी, ग्रहण र संस्कारबारे वैज्ञानिक उत्तर खोज्नुहोस्
                </p>
              </div>
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={vigyanaSearchQuery}
                  onChange={(e) => {
                    setVigyanaSearchQuery(e.target.value);
                    setVisibleChapterCount(7);
                  }}
                  placeholder="खोज्नुहोस् (जस्तै: तिलक, तुलसी, ग्रहण, सिन्दूर)..."
                  className="w-full bg-white border border-stone-300 rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-[#8b1d1d]"
                />
                {vigyanaSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setVigyanaSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900 cursor-pointer"
                    aria-label="खोज मेटाउनुहोस्"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubMenu === 'bhagavataMahapurana' && (
          <div className="bg-white border border-stone-300 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xs print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#8b1d1d]">
                  स्कन्ध–विभाजित सूची एवं श्लोक खोज
                </h2>
                <p className="text-xs text-stone-600">
                  स्कन्ध छानेर वा विषय/श्लोक लेखेर तुरुन्तै आवश्यक अध्यायमा पुग्नुहोस् (कुल{' '}
                  {toDevanagariDigits(activeChapters.length)} खण्ड)
                </p>
              </div>
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bhagavataSearchQuery}
                  onChange={(e) => {
                    setBhagavataSearchQuery(e.target.value);
                    setVisibleChapterCount(20);
                  }}
                  placeholder="खोज्नुहोस् (जस्तै: कपिल, वराह, चतुःश्लोकी, २५)..."
                  className="w-full bg-stone-50 border border-stone-300 rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm text-stone-900 focus:outline-none focus:border-[#8b1d1d]"
                />
                {bhagavataSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setBhagavataSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900 cursor-pointer"
                    aria-label="खोज मेटाउनुहोस्"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {BHAGAVATA_SKANDHA_GROUPS.map((grp) => {
                const isSelected = bhagavataSkandhaFilter === grp.key;
                const matchCount = bhagavataSearchCountsBySkandha?.[grp.key];
                return (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => selectBhagavataSkandha(grp.key)}
                    className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#8b1d1d] text-white border-[#8b1d1d]'
                        : 'bg-stone-50 hover:bg-amber-50 text-stone-900 border-stone-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          isSelected ? 'text-white' : 'text-[#8b1d1d]'
                        }`}
                      >
                        {grp.titleNe}
                      </div>
                      {typeof matchCount === 'number' && matchCount > 0 && (
                        <span
                          className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-amber-100 text-[#8b1d1d]'
                          }`}
                        >
                          {toDevanagariDigits(matchCount)}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 leading-snug ${
                        isSelected ? 'text-amber-100' : 'text-stone-600'
                      }`}
                    >
                      {grp.subtitleNe}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200 text-xs">
              <span className="font-bold text-[#1558c0]">
                खोलिएको स्कन्ध: {activeBhagavataGroup.titleNe} ({toDevanagariDigits(readerChapters.length)} खण्ड)
              </span>
              {bhagavataSearchQuery.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setBhagavataSearchQuery('')}
                  className="font-bold text-[#8b1d1d] hover:underline cursor-pointer"
                >
                  खोजी हटाउनुहोस्
                </button>
              )}
            </div>
          </div>
        )}

        {loadingMenu && readerChapters.length === 0 ? (
          <div className="flex items-center justify-center py-16 gap-2 text-[#8b1d1d] font-bold text-sm">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{lang === 'ne' ? 'पाठ लोड हुँदैछ...' : 'Loading sacred text...'}</span>
          </div>
        ) : menuLoadError && readerChapters.length === 0 ? (
          <div className="bg-stone-50 border border-stone-200 rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm font-bold text-[#8b1d1d]">
              {lang === 'ne'
                ? 'यो पाठ लोड गर्न अस्थायी समस्या आयो। कृपया पुन: प्रयास गर्नुहोस्।'
                : 'Temporary issue loading this sacred text. Please retry.'}
            </p>
            <button
              type="button"
              onClick={() => setMenuRetryTick((t) => t + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8b1d1d] hover:bg-[#6e1414] text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ne' ? 'पुन: प्रयास गर्नुहोस्' : 'Retry'}</span>
            </button>
          </div>
        ) : readerChapters.length === 0 ? (
          <div className="bg-stone-50 border border-stone-200 rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm font-bold text-stone-700">
              {activeSubMenu === 'hinduDharmaVigyana'
                ? `“${vigyanaSearchQuery}” सम्बन्धित प्रश्नोत्तर फेला परेन ।`
                : `“${bhagavataSearchQuery}” यस स्कन्ध (${activeBhagavataGroup.titleNe}) भित्र भेटिएन ।`}
            </p>
            <button
              type="button"
              onClick={() =>
                activeSubMenu === 'hinduDharmaVigyana'
                  ? setVigyanaSearchQuery('')
                  : setBhagavataSearchQuery('')
              }
              className="px-4 py-2 rounded-xl bg-[#8b1d1d] text-white text-xs font-bold cursor-pointer"
            >
              {activeSubMenu === 'hinduDharmaVigyana'
                ? 'खोजी हटाउनुहोस् (सबै ७ खण्ड)'
                : `खोजी हटाउनुहोस् (${activeBhagavataGroup.shortLabel})`}
            </button>
          </div>
        ) : (
          displayedChapters.map((chapter, chapterIdx) => {
            const currentGroup =
              activeSubMenu === 'bhagavataMahapurana'
                ? findBhagavataSkandhaGroup(chapter.id)
                : undefined;
            const prevGroup =
              activeSubMenu === 'bhagavataMahapurana' && chapterIdx > 0
                ? findBhagavataSkandhaGroup(displayedChapters[chapterIdx - 1].id)
                : undefined;
            const showSkandhaBanner =
              activeSubMenu === 'bhagavataMahapurana' &&
              currentGroup &&
              (chapterIdx === 0 || prevGroup?.key !== currentGroup.key);

            return (
              <React.Fragment key={chapter.id}>
                {showSkandhaBanner && currentGroup && (
                  <div className="mt-6 first:mt-0 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#8b1d1d]/10 via-amber-50 to-stone-50 border-l-4 border-[#8b1d1d] border border-stone-200">
                    <div className="text-base sm:text-lg font-bold text-[#8b1d1d]">
                      ॥ {currentGroup.titleNe} ॥
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-[#1558c0] mt-0.5">
                      {currentGroup.subtitleNe}
                    </div>
                  </div>
                )}
                <section
                  id={chapter.id}
                  className={`space-y-3.5 scroll-mt-28 ${
                    chapterIdx > 0 ? 'pt-6 border-t-2 border-stone-200' : ''
                  }`}
                >
                  <h2 className="font-bold text-[#8b1d1d]" style={h2Style}>
                    {activeSubMenu === 'deviBhagavata'
                      ? chapter.title
                      : `${toDevanagariDigits(chapterIdx + 1)}. ${chapter.title}`}
                  </h2>

              {/* Scriptural Panchagavya Ratio Note inside Agnisthapana Chapter 1 */}
              {activeSubMenu === 'agnisthapana' && chapter.id === 'agni-section-2' && (
                <div className="space-y-1.5 pb-2 border-b border-stone-200" style={bodyStyle}>
                  <p className="font-bold text-[#1558c0]">
                    पाराशर, स्कन्दपुराण, नृसिंह र याज्ञवल्क्यस्मृति अनुसार मात्रा प्रमाण:
                  </p>
                  <p className="text-[#111111] whitespace-pre-line">
                    {PANCHAGAVYA_SCRIPTURAL_VERSES.skandaColors}
                    {'\n'}
                    {PANCHAGAVYA_SCRIPTURAL_VERSES.yajnavalkyaQuantities}
                  </p>
                  <p className="font-bold text-[#1558c0]">
                    मात्रा सारांश (माष/पलमा): गोमूत्र: ८, गोबर: १६, दूध: १२, दही: १०, घिउ: ८, कुशोदक: ४
                  </p>
                </div>
              )}

              {activeSubMenu === 'mandalChakra' && (
                <MandalChakraDiagramForChapter chapterId={chapter.id} />
              )}

              <div className="space-y-2.5">
                {chapter.blocks.map((block, bIdx) => {
                  if (block.kind === 'h3') {
                    return (
                      <h3
                        key={bIdx}
                        id={activeSubMenu === 'deviBhagavata' ? `${chapter.id}-block-${bIdx}` : undefined}
                        className="font-bold text-[#1558c0] pt-2 scroll-mt-32"
                        style={h3Style}
                      >
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.kind === 'h4') {
                    return (
                      <h4 key={bIdx} className="font-bold text-[#8b1d1d] pt-1.5" style={h4Style}>
                        {block.text}
                      </h4>
                    );
                  }
                  if (block.kind === 'speaker') {
                    return (
                      <p
                        key={bIdx}
                        className="font-bold text-[#8b1d1d] pt-1 underline decoration-stone-300 underline-offset-4"
                        style={bodyStyle}
                      >
                        {block.text} :
                      </p>
                    );
                  }
                  if (block.kind === 'directive') {
                    return (
                      <p key={bIdx} className="font-bold text-[#1558c0] whitespace-pre-line" style={bodyStyle}>
                        {renderLiveSankalpaText(block.text)}
                      </p>
                    );
                  }
                  return (
                    <p
                      key={bIdx}
                      className={`${
                        activeSubMenu === 'bhagavataMahapurana' ? 'font-bold ' : ''
                      }text-[#111111] whitespace-pre-line`}
                      style={bodyStyle}
                    >
                      {renderLiveSankalpaText(block.text)}
                    </p>
                  );
                })}
              </div>
                </section>
              </React.Fragment>
            );
          })
        )}

        {((activeSubMenu === 'agnisthapana' && (gayatriCount > 0 || prashanCount > 0)) ||
          (activeSubMenu === 'rudri' && (rudraAvritti > 0 || rudriStepsDone.length > 0)) ||
          (activeSubMenu === 'saptashati' && (navarnaCount > 0 || chandiCompleted.length > 0)) ||
          (activeSubMenu === 'saptahMandap' &&
            (mandapStepsDone.length > 0 || mandapDaysDone.length > 0 || mandapMantraCount > 0)) ||
          (activeSubMenu === 'bhagavadGita' && (gitaCompleted.length > 0 || gitaJapaCount > 0)) ||
          (activeSubMenu === 'navagrahaPuja' && (navagrahaDone.length > 0 || navagrahaJapaCount > 0)) ||
          (activeSubMenu === 'janmotsavaVidhi' && (chiranjiviDone.length > 0 || janmotsavaJapaCount > 0)) ||
          (activeSubMenu === 'shilanyasVidhi' && (shilanyasStepsDone.length > 0 || shilanyasJapaCount > 0)) ||
          (activeSubMenu === 'vastuShanti' && (vastuStepsDone.length > 0 || vastuJapaCount > 0)) ||
          (activeSubMenu === 'nagaPuja' && (nagaStepsDone.length > 0 || nagaJapaCount > 0)) ||
          (activeSubMenu === 'shantikadhyaya' && (shantiStepsDone.length > 0 || shantiJapaCount > 0)) ||
          (activeSubMenu === 'vivahPaddhati' && (vivahStepsDone.length > 0 || vivahJapaCount > 0)) ||
          (activeSubMenu === 'mandalChakra' && (mandalStepsDone.length > 0 || mandalJapaCount > 0)) ||
          (activeSubMenu === 'hinduVivahDarpan' && (darpanStepsDone.length > 0 || darpanJapaCount > 0)) ||
          (activeSubMenu === 'bhagavataMahapurana' &&
            (bhagavataCompleted.length > 0 || bhagavataJapaCount > 0)) ||
          (activeSubMenu === 'deviBhagavata' &&
            (deviBhagavataCompleted.length > 0 || deviBhagavataJapaCount > 0)) ||
          (activeSubMenu === 'hinduDharmaVigyana' && vigyanaStepsDone.length > 0)) && (
          <div className="pt-4 print:hidden">
            <button
              type="button"
              onClick={() => {
                setGayatriCount(0);
                setPrashanCount(0);
                setRudraAvritti(0);
                setRudriStepsDone([]);
                setNavarnaCount(0);
                setChandiCompleted([]);
                setMandapStepsDone([]);
                setMandapDaysDone([]);
                setMandapMantraCount(0);
                setGitaCompleted([]);
                setGitaJapaCount(0);
                setNavagrahaDone([]);
                setNavagrahaJapaCount(0);
                setChiranjiviDone([]);
                setJanmotsavaJapaCount(0);
                setShilanyasStepsDone([]);
                setShilanyasJapaCount(0);
                setVastuStepsDone([]);
                setVastuJapaCount(0);
                setNagaStepsDone([]);
                setNagaJapaCount(0);
                setShantiStepsDone([]);
                setShantiJapaCount(0);
                setVivahStepsDone([]);
                setVivahJapaCount(0);
                setMandalStepsDone([]);
                setMandalJapaCount(0);
                setDarpanStepsDone([]);
                setDarpanJapaCount(0);
                setBhagavataCompleted([]);
                setBhagavataJapaCount(0);
                setDeviBhagavataCompleted([]);
                setDeviBhagavataJapaCount(0);
                setVigyanaStepsDone([]);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>काउन्टर रिसेट गर्नुहोस्</span>
            </button>
          </div>
        )}

        <div className="pt-8 border-t border-stone-200 flex items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={closeSubMenu}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-sm font-bold text-[#8b1d1d] cursor-pointer whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>
              {activeMenuItem?.category === 'path' || scope === 'path'
                ? lang === 'ne'
                  ? 'पाठ–ग्रन्थ मेनुमा फर्कनुहोस्'
                  : 'Back to Texts Menu'
                : lang === 'ne'
                ? 'कर्मकाण्ड मेनुमा फर्कनुहोस्'
                : 'Back to Karmakanda Menu'}
            </span>
          </button>
          {onBackHome && (
            <button
              type="button"
              onClick={() => {
                closeSubMenu();
                onBackHome();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-sm font-bold text-stone-700 cursor-pointer whitespace-nowrap transition-colors"
            >
              <span>{lang === 'ne' ? 'मुख्य मेनु' : 'Home'}</span>
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
