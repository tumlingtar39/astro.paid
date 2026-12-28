import { LocationConfig, PanchangDetail, toDevanagariDigits } from './panchang';

export type SankalpaMode = 'brihat' | 'nitya' | 'sankshipta' | 'pratijna';
export type SankalpaTitleSuffix =
  | 'शर्मणोहं'
  | 'वर्मणोहं'
  | 'गुप्तोहं'
  | 'दाशोहं'
  | 'देव्याहं';

export type SankalpaKarishyeForm =
  | 'अहं करिष्ये'
  | 'आवां करिष्यावहे'
  | 'वयं करिष्यामहे';

export type SankalpaTithiMode = 'auto' | 'single' | 'tadupari';
export type SankalpaChandiStyle = 'साङ्गोपाङ्ग' | 'पुटिक' | 'संपुटिक';

export type SankalpaFamilyScope =
  | 'सपत्नीकः पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गादि सकुलपूजित सद्गुरुसहितोऽहं'
  | 'पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गसहितोऽहं'
  | 'मम सपरिवारसहितोऽहं';

export const KARMA_EMPTY_PLACEHOLDER = '(अमुक) खाली राख्ने';

export const SANKSHIPTA_KARMA_PRESETS: string[] = [
  KARMA_EMPTY_PLACEHOLDER,
  'सन्ध्योपासनं',
  'नित्यकर्म',
  'नित्यतर्पणं',
  'पञ्चायतनपूजनं',
  'श्रीगणेशपूजनं',
  'शिवपूजनं',
  'विष्णुपूजनं',
  'श्रीकृष्णपूजनं',
  'श्रीरामपूजनं',
  'देवीपूजनं',
  'लक्ष्मीपूजनं',
  'सरस्वतीपूजनं',
  'सूर्यपूजनं',
  'तुलसीपूजनं',
  'गौपूजनं',
  'कुलदेवतापूजनं',
  'इष्टदेवतापूजनं',
  'गुरुपूजनं',
  'नवग्रहपूजनं',
  'दीपकलशगणेशादिपूजनं',
  'सत्यनारायणपूजनं',
  'रुद्राभिषेकं',
  'हवनकर्म',
  'जपपाठपूजनं',
  'व्रतपूजनं',
];

export type SankalpaSegmentKind =
  | 'base'
  | 'panchang'
  | 'desha'
  | 'yajamana'
  | 'karma'
  | 'addedRiver'
  | 'addedTemple'
  | 'addedDeity'
  | 'addedOther'
  | 'unfilled';

export interface SankalpaSegment {
  text: string;
  kind: SankalpaSegmentKind;
}

export interface SankalpaInput {
  mode: SankalpaMode;
  deshaScope: 'nepal' | 'abroad';
  countryNe: string;
  provinceNe: string;
  mandalaNe: string;
  gramaNe: string;
  kshetraNe: string;
  tithiJoinMode: SankalpaTithiMode;
  gotra: string;
  pravara: string;
  veda: string;
  yajamanaName: string;
  titleSuffix: SankalpaTitleSuffix;
  karishyeForm: SankalpaKarishyeForm;
  familyPhrase: SankalpaFamilyScope;
  ishtaDevata: string;
  kripaDevata: string;
  rudrabhishekType: string;
  chandiStyle: SankalpaChandiStyle;
  chandiAvritti: string;
  vedaPathName: string;
  yagnaKarmaName: string;
  selectedKarmas: string[];
  includeRudrabhishek: boolean;
  includeNavagraha: boolean;
  includeChandi: boolean;
  includeVedaPath: boolean;
  includeBhagavat: boolean;
  includeSatyanarayan: boolean;
  nearbyRivers: string[];
  nearbyTemples: string[];
  nearbyDeities: string[];
  nearbyOthers: string[];
}

export interface ResolvedPanchangSankalpaFields {
  samvatsara: string;
  ayanaLoc: string;
  ritu: string;
  solarMasa: string;
  chandraMasa: string;
  pakshaLoc: string;
  currentTithiLoc: string;
  nextTithiLoc: string;
  hasSameDayTithiChange: boolean;
  tithiPhrase: string;
  varaStem: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  sunRashi: string;
  guruRashi: string;
  moonRashi: string;
}

export interface LocalSacredSuggestions {
  rivers: string[];
  temples: string[];
  deities: string[];
  others: string[];
}

const TITHI_LOCATIVE_PAKSHA = [
  'प्रतिपदि',
  'द्वितीयायाम्',
  'तृतीयायाम्',
  'चतुर्थ्याम्',
  'पञ्चम्याम्',
  'षष्ठ्याम्',
  'सप्तम्याम्',
  'अष्टम्याम्',
  'नवम्याम्',
  'दशम्याम्',
  'एकादश्याम्',
  'द्वादश्याम्',
  'त्रयोदश्याम्',
  'चतुर्दश्याम्',
];

export function getSanskritTithiLocative(tithiNumber: number): string {
  const safe = ((Math.floor(tithiNumber) - 1 + 30) % 30) + 1;
  if (safe === 15) return 'पौर्णमास्याम्';
  if (safe === 30) return 'अमावास्यायाम्';
  const posInPaksha = safe <= 15 ? safe : safe - 15;
  return TITHI_LOCATIVE_PAKSHA[posInPaksha - 1] || 'प्रतिपदि';
}

export function getNextTithiNumber(tithiNumber: number): number {
  const safe = ((Math.floor(tithiNumber) - 1 + 30) % 30) + 1;
  return (safe % 30) + 1;
}

export function extractBaseRashiName(signLabel: string): string {
  const clean = (signLabel || '')
    .replace(/\(.*?\)/g, '')
    .replace(/·.*/g, '')
    .trim();
  return clean || 'मेष';
}

export function getSanskritVaraStem(dayNameNe: string): string {
  const clean = (dayNameNe || '').trim();
  if (clean.includes('आइत') || clean.includes('रवि') || clean.includes('आदित्य')) return 'आदित्य';
  if (clean.includes('सोम')) return 'सोम';
  if (clean.includes('मङ्गल') || clean.includes('मंगल') || clean.includes('भौम')) return 'भौम';
  if (clean.includes('बुध') || clean.includes('सौम्य')) return 'बुध';
  if (clean.includes('बिही') || clean.includes('गुरु')) return 'गुरु';
  if (clean.includes('शुक्र') || clean.includes('भृगु')) return 'शुक्र';
  if (clean.includes('शनि') || clean.includes('स्थिर')) return 'शनि';
  return 'आदित्य';
}

export function getSanskritSamvatsaraName(samvatsaraStr: string): string {
  const clean = (samvatsaraStr || '')
    .replace(/\(.*?\)/g, '')
    .replace(/संवत्सर/g, '')
    .trim();
  return clean || 'रौद्र';
}

function cleanPanchangTerm(str: string, fallback: string): string {
  const cleaned = (str || '').replace(/\(.*?\)/g, '').trim();
  return cleaned || fallback;
}

function detectSameDayTithiChange(tithiEndApprox: string): boolean {
  const s = (tithiEndApprox || '').trim();
  if (!s || s === '—' || s.includes('राति/पर') || s.includes('भोलि') || s.includes('Next')) {
    return false;
  }
  return /[\d०-९]/.test(s);
}

export function normalizeAddedItems(items: string[] | undefined): string[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const clean = String(raw || '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

export function normalizeKarmaItems(items: string[] | undefined): string[] {
  return normalizeAddedItems(items).filter(
    (k) => k !== KARMA_EMPTY_PLACEHOLDER && k !== '(अमुक)' && k !== 'अमुक'
  );
}

export function formatMultiKarmaPhrase(
  karmas: string[] | undefined,
  fallback: string = '(अमुक) पूजनं'
): string {
  const clean = normalizeKarmaItems(karmas);
  if (clean.length === 0) return fallback;
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} ${clean[1]} च`;
  return `${clean.join(', ')} च`;
}

export function getLocalSacredSuggestions(
  provinceNe: string = '',
  mandalaNe: string = ''
): LocalSacredSuggestions {
  const ctx = `${provinceNe} ${mandalaNe}`;

  if (ctx.includes('कोशी') || ctx.includes('संखुवासभा') || ctx.includes('मोरङ') || ctx.includes('सुनसरी') || ctx.includes('झापा') || ctx.includes('इलाम') || ctx.includes('ताप्लेजुङ') || ctx.includes('धनकुटा') || ctx.includes('खोटाङ')) {
    return {
      rivers: ['अरुण नदी', 'वरुण नदी', 'सभाखोला', 'तामोर नदी', 'दूधकोशी', 'सुनकोशी', 'माई खोला'],
      temples: ['मनकामना मन्दिर', 'हलेसी महादेव', 'पिण्डेश्वर धाम', 'चतराधाम', 'सताक्षीधाम', 'पाथीभरा धाम'],
      deities: ['जालपादेवी', 'सिद्धकाली', 'पाथीभरा माता', 'बुढासुब्बा', 'दन्तकाली', 'कुलदेवता'],
      others: ['मकालु हिमशैल', 'अरुण उपत्यका', 'माईपोखरी', 'शिवधारा'],
    };
  }

  if (ctx.includes('गण्डकी') || ctx.includes('कास्की') || ctx.includes('गोरखा') || ctx.includes('मुस्ताङ') || ctx.includes('बागलुङ') || ctx.includes('तनहुँ') || ctx.includes('स्याङ्जा')) {
    return {
      rivers: ['सेती गण्डकी', 'कालीगण्डकी', 'मर्स्याङ्दी', 'मादी नदी', 'फेवा ताल', 'मोदी खोला'],
      temples: ['विन्ध्यवासिनी मन्दिर', 'बागलुङ कालिका', 'गलेश्वर धाम', 'मनकामना मन्दिर', 'देवघाटधाम'],
      deities: ['तालबाराही देवी', 'मनकामना माता', 'गोरखकाली', 'विन्ध्यवासिनी', 'कुलदेवता'],
      others: ['दामोदर कुण्ड', 'मुक्तिनाथ क्षेत्र', 'पञ्चासे', 'कागबेनी'],
    };
  }

  if (ctx.includes('लुम्बिनी') || ctx.includes('रुपन्देही') || ctx.includes('पाल्पा') || ctx.includes('प्यूठान') || ctx.includes('गुल्मी') || ctx.includes('दाङ') || ctx.includes('बाँके')) {
    return {
      rivers: ['तिनाउ नदी', 'कालीगण्डकी', 'राप्ती नदी', 'बबई नदी', 'वाणगङ्गा'],
      temples: ['स्वर्गद्वारी आश्रम', 'रुरुक्षेत्र (रिडी)', 'सिद्धबाबा धाम', 'सुपा देउराली', 'वागेश्वरी मन्दिर'],
      deities: ['वागेश्वरी देवी', 'रुरुकन्या', 'सुपा देउराली माता', 'भैरवनाथ', 'कुलदेवता'],
      others: ['लुम्बिनी क्षेत्र', 'रेसुङ्गा तपोभूमि', 'गौमुखी'],
    };
  }

  if (ctx.includes('मधेश') || ctx.includes('धनुषा') || ctx.includes('सप्तरी') || ctx.includes('बारा') || ctx.includes('पर्सा') || ctx.includes('महोत्तरी')) {
    return {
      rivers: ['कमला नदी', 'बागमती', 'सप्तकोशी', 'नारायणी', 'दुधमती'],
      temples: ['जानकी मन्दिर', 'राममन्दिर', 'गढीमाई मन्दिर', 'छिन्नमस्ता सखडा', 'जलेश्वर महादेव'],
      deities: ['सीतामहारानी', 'छिन्नमस्ता भगवती', 'गढीमाई', 'कङ्कालिनी माता', 'कुलदेवता'],
      others: ['धनुषाधाम', 'गङ्गासागर', 'त्रिवेणी'],
    };
  }

  if (ctx.includes('कर्णाली') || ctx.includes('सुदूर') || ctx.includes('जुम्ला') || ctx.includes('कैलाली') || ctx.includes('कञ्चनपुर') || ctx.includes('बाजुरा') || ctx.includes('डडेल्धुरा')) {
    return {
      rivers: ['कर्णाली नदी', 'भेरी नदी', 'सेती नदी', 'महाकाली नदी', 'तिला नदी', 'रारा दह'],
      temples: ['चन्दननाथ मन्दिर', 'खप्तड आश्रम', 'बडीमालिका मन्दिर', 'शैलेश्वरी मन्दिर', 'उग्रतारा धाम'],
      deities: ['बडीमालिका माता', 'त्रिपुरासुन्दरी', 'शैलेश्वरी देवी', 'उग्रतारा भगवती', 'कुलदेवता'],
      others: ['मानसरोवर मार्ग', 'खप्तड त्रिवेणी', 'रामारोशन'],
    };
  }

  // Default (Bagmati / Kathmandu & pan-Nepal)
  return {
    rivers: ['बागमती', 'विष्णुमती', 'रुद्रमती', 'हनुमन्ते', 'इन्द्रावती', 'त्रिशूली', 'मनोहरा'],
    temples: ['पशुपतिनाथ', 'चाँगुनारायण', 'बूढानीलकण्ठ', 'गोकर्णेश्वर', 'बज्रबाराही', 'सूर्यविनायक'],
    deities: ['गुह्येश्वरी', 'भद्रकाली', 'सङ्कटा माई', 'दक्षिणकाली', 'शोभा भगवती', 'कुलदेवता'],
    others: ['गोसाइँकुण्ड', 'मातातीर्थ', 'दहचोक', 'फुलचोकी'],
  };
}

export function extractPanchangSankalpaFields(
  panchang: PanchangDetail,
  tithiJoinMode: SankalpaTithiMode = 'auto'
): ResolvedPanchangSankalpaFields {
  const samvatsara = getSanskritSamvatsaraName(panchang.samvatsara);
  const ayanaBase = cleanPanchangTerm(panchang.ayana, 'दक्षिणायन');
  const ayanaLoc = ayanaBase.includes('उत्तर') ? 'उत्तरायणे' : 'दक्षिणायने';
  const ritu = cleanPanchangTerm(panchang.ritu, 'शरद्');
  const solarMasa = cleanPanchangTerm(panchang.solarMasa, 'कार्तिक');
  const chandraMasa = cleanPanchangTerm(panchang.chandraMasa, solarMasa);
  const pakshaLoc = (panchang.paksha || '').includes('कृष्ण')
    ? 'कृष्णपक्षे'
    : 'शुक्लपक्षे';

  const tithiNum = panchang.tithiNumber || 1;
  const currentTithiLoc = getSanskritTithiLocative(tithiNum);
  const nextTithiLoc = getSanskritTithiLocative(getNextTithiNumber(tithiNum));
  const hasSameDayTithiChange =
    typeof panchang.tithiEndsToday === 'boolean'
      ? panchang.tithiEndsToday
      : detectSameDayTithiChange(panchang.tithiEndApprox);

  const showTadupari =
    tithiJoinMode === 'tadupari' ||
    (tithiJoinMode === 'auto' && hasSameDayTithiChange);

  const tithiPhrase = showTadupari
    ? `${currentTithiLoc} तदनन्तरम् (तदुपरि) ${nextTithiLoc}`
    : currentTithiLoc;

  const varaStem = getSanskritVaraStem(panchang.dayNameNe || panchang.varaNe);
  const nakshatra = cleanPanchangTerm(panchang.nakshatra, 'श्रवण');
  const yoga = cleanPanchangTerm(panchang.yoga, 'वृद्धि');
  const karana = cleanPanchangTerm(panchang.karana, 'वणिज');

  const sunRashi = extractBaseRashiName(panchang.sunSign);
  const guruRashi = extractBaseRashiName(panchang.guruSign);
  const moonRashi = extractBaseRashiName(panchang.moonSign);

  return {
    samvatsara,
    ayanaLoc,
    ritu,
    solarMasa,
    chandraMasa,
    pakshaLoc,
    currentTithiLoc,
    nextTithiLoc,
    hasSameDayTithiChange,
    tithiPhrase,
    varaStem,
    nakshatra,
    yoga,
    karana,
    sunRashi,
    guruRashi,
    moonRashi,
  };
}

export function createDefaultSankalpaInput(location?: LocationConfig): SankalpaInput {
  const isAbroad = Boolean(location?.isInternational);
  const cleanProvince = (location?.provinceNe || '')
    .replace(/\s*प्रदेश$/, '')
    .trim();
  const cleanDistrict = (location?.districtNe || '').trim();
  const cleanCity = (location?.nameNe || '').replace(/\(.*?\)/g, '').trim();

  return {
    mode: 'brihat',
    deshaScope: isAbroad ? 'abroad' : 'nepal',
    countryNe: location?.countryNe || 'नेपाल',
    provinceNe: isAbroad ? location?.provinceNe || '' : cleanProvince,
    mandalaNe: isAbroad ? cleanCity : cleanDistrict,
    gramaNe: '',
    kshetraNe: '',
    tithiJoinMode: 'auto',
    gotra: '',
    pravara: '',
    veda: 'यजुर्वेदाध्यायी',
    yajamanaName: '',
    titleSuffix: 'शर्मणोहं',
    karishyeForm: 'अहं करिष्ये',
    familyPhrase: 'सपत्नीकः पुत्रपौत्रादि सकुटुम्ब बन्धुवर्गादि सकुलपूजित सद्गुरुसहितोऽहं',
    ishtaDevata: 'श्रीपरमेश्वर',
    kripaDevata: 'इष्ट',
    rudrabhishekType: 'अमुक',
    chandiStyle: 'साङ्गोपाङ्ग',
    chandiAvritti: 'अमुक',
    vedaPathName: 'चतुर्वेद',
    yagnaKarmaName: 'नित्य पूजन / शुभ',
    selectedKarmas: [],
    includeRudrabhishek: true,
    includeNavagraha: true,
    includeChandi: true,
    includeVedaPath: true,
    includeBhagavat: true,
    includeSatyanarayan: true,
    nearbyRivers: [],
    nearbyTemples: [],
    nearbyDeities: [],
    nearbyOthers: [],
  };
}

export function formatDeshaClause(input: SankalpaInput): string {
  const p = (input.provinceNe || '').trim();
  const m = (input.mandalaNe || '').trim();
  const g = (input.gramaNe || '').trim();
  const k = (input.kshetraNe || '').trim();

  const provincePart = p
    ? `${p.replace(/प्रदेशे?$/, '').trim()} प्रदेशे`
    : '...... प्रदेशे';
  const mandalaPart = m
    ? `${m.replace(/मण्डले?$/, '').trim()} मण्डले`
    : '....... मण्डले';
  const gramaPart = g
    ? `${g.replace(/ग्रामान्तर्गत$/, '').trim()} ग्रामान्तर्गत`
    : '...... ग्रामान्तर्गत';
  const kshetraPart = k
    ? `${k.replace(/क्षेत्रे?$/, '').trim()} क्षेत्रे`
    : '...... क्षेत्रे';

  if (input.deshaScope === 'abroad') {
    const country = (input.countryNe || 'विदेश').trim();
    return `${country} देशान्तर्गत ${mandalaPart} ${gramaPart} ${kshetraPart} इह पुण्यभूमौ`;
  }

  return `नेपालदेशान्तर्गत ${provincePart} ${mandalaPart} ${gramaPart} ${kshetraPart} इह पुण्यभूमौ`;
}

export function buildKarmaClauses(input: SankalpaInput): string {
  const parts: string[] = [];

  if (input.includeRudrabhishek) {
    const rudraKind = (input.rudrabhishekType || 'अमुक').trim();
    parts.push(
      `श्रीसाम्बसदाशिवोपरि अविच्छिन्न जलधारासाङ्ख्यक ब्राह्मण द्वारा (${rudraKind}) रुद्राभिषेक कर्मणि`
    );
  }

  if (input.includeNavagraha) {
    parts.push(
      `तथा नवग्रह अरिष्टतो शान्त्यर्थम् नवग्रह पूजन तथा (षडङ्ग) ग्रहसूक्त पाठ कर्मणि`
    );
  }

  if (input.includeChandi) {
    const avritti = (input.chandiAvritti || 'अमुक').trim();
    parts.push(
      `श्रीमहाकाली महालक्ष्मी महासरस्वती श्रीदुर्गादेव्या पूजनपूर्वकं मार्कण्डेय पुराणान्तर्गत "दुर्गासप्तशती" (${input.chandiStyle}) (${avritti}) आवृत्ति पाठ कर्मणि`
    );
  }

  if (input.includeVedaPath) {
    const vedaPath = (input.vedaPathName || 'अमुक').trim();
    parts.push(`तथा (${vedaPath}) वेद पाठ कर्मणि`);
  }

  if (input.includeBhagavat) {
    parts.push(`तथा च श्रीमद्भागवत पाठ कर्मणि`);
  }

  if (input.includeSatyanarayan) {
    parts.push(
      `श्रीरमासहित सत्यनारायण पूजन पूर्वक राधा दामोदर तुलसीदेवता पूजन कर्मणि तथा तत् दशांश हवन कर्मणि`
    );
  }

  if (parts.length === 0) {
    return 'यथाशक्ति पञ्चोपचार / षोडशोपचार पूजन कर्मणि';
  }

  return parts.join(' ');
}

function buildKaalSegments(fields: ResolvedPanchangSankalpaFields): SankalpaSegment[] {
  return [
    { text: 'विक्रमशके बौद्धावतारे प्रभवादि-षष्टिसम्वत्सरान्तर्गतः ', kind: 'base' },
    { text: fields.samvatsara, kind: 'panchang' },
    { text: ' नाम्नि सम्वत्सरे श्रीसूर्ये ', kind: 'base' },
    { text: fields.ayanaLoc, kind: 'panchang' },
    { text: ', ', kind: 'base' },
    { text: fields.ritu, kind: 'panchang' },
    { text: ' ऋतौ मासानां मासोत्तममासे सौरेण ', kind: 'base' },
    { text: fields.solarMasa, kind: 'panchang' },
    { text: ' मासे चान्द्रेण ', kind: 'base' },
    { text: `${fields.chandraMasa} ${fields.pakshaLoc} ${fields.tithiPhrase}`, kind: 'panchang' },
    { text: ' शुभपुण्यतिथौ ', kind: 'base' },
    { text: fields.varaStem, kind: 'panchang' },
    { text: ' वासरे ', kind: 'base' },
    { text: fields.nakshatra, kind: 'panchang' },
    { text: '-नाम्नि नक्षत्रे ', kind: 'base' },
    { text: fields.yoga, kind: 'panchang' },
    { text: '-नाम्नि योगे ', kind: 'base' },
    { text: fields.karana, kind: 'panchang' },
    { text: '-करणे ', kind: 'base' },
    { text: fields.sunRashi, kind: 'panchang' },
    { text: 'राशिस्थिते श्रीसूर्ये ', kind: 'base' },
    { text: fields.guruRashi, kind: 'panchang' },
    { text: 'राशिस्थिते देवगुरौ ', kind: 'base' },
    { text: fields.moonRashi, kind: 'panchang' },
    {
      text: 'राशिस्थिते चन्द्रमसि अन्येषु शेषेषु ग्रहेषु यथा-यथा राशिस्थानस्थितेषु सत्सु एवं ग्रहगणगुणविशेषेण विशिष्टान्वितायां शुभपुण्यतिथौ ',
      kind: 'base',
    },
  ];
}

function toAnusvaraTithi(tithiLoc: string): string {
  return tithiLoc.endsWith('म्') ? `${tithiLoc.slice(0, -2)}ं` : tithiLoc;
}

function mapTitleSuffixShort(suffix: SankalpaTitleSuffix): string {
  switch (suffix) {
    case 'शर्मणोहं':
      return 'शर्माहं';
    case 'वर्मणोहं':
      return 'वर्माहं';
    case 'गुप्तोहं':
      return 'गुप्तोऽहं';
    case 'दाशोहं':
      return 'दासोऽहं';
    case 'देव्याहं':
      return 'देव्यहं';
    default:
      return 'शर्माहं';
  }
}

export function formatSankshiptaPlaceClause(input: SankalpaInput): string {
  const parts: string[] = [];
  const p = (input.provinceNe || '').trim();
  const m = (input.mandalaNe || '').trim();
  const g = (input.gramaNe || '').trim();
  const k = (input.kshetraNe || '').trim();

  if (input.deshaScope === 'nepal' && p) {
    parts.push(`${p.replace(/प्रदेशे?$/, '').trim()} प्रदेशे`);
  }
  if (m) {
    parts.push(`${m.replace(/मण्डले?$/, '').trim()} मण्डले`);
  }
  if (g) {
    parts.push(`${g.replace(/(ग्रामान्तर्गत|ग्रामे?)$/, '').trim()} ग्रामे`);
  }
  if (k) {
    const cleanK = k.replace(/(क्षेत्रे?|स्थाने?)$/, '').trim();
    parts.push(`${cleanK} स्थाने`);
  }

  if (parts.length === 0) {
    return 'अमुक स्थाने';
  }
  if (!k) {
    return `${parts.join(' ')} स्थाने`;
  }
  return parts.join(' ');
}

export function buildSankalpaText(
  panchang: PanchangDetail,
  input: SankalpaInput
): {
  fullText: string;
  segments: SankalpaSegment[];
  fields: ResolvedPanchangSankalpaFields;
  deshaClause: string;
  addedSummary: {
    rivers: string[];
    temples: string[];
    deities: string[];
    others: string[];
    totalAddedCount: number;
  };
} {
  const fields = extractPanchangSankalpaFields(panchang, input.tithiJoinMode);
  const deshaClause = formatDeshaClause(input);

  const rivers = normalizeAddedItems(input.nearbyRivers);
  const temples = normalizeAddedItems(input.nearbyTemples);
  const deities = normalizeAddedItems(input.nearbyDeities);
  const others = normalizeAddedItems(input.nearbyOthers);
  const selectedKarmas = normalizeKarmaItems(input.selectedKarmas);

  const gotraText = (input.gotra || '').trim() || '......';
  const vedaText = (input.veda || '').trim() || 'वेदाध्यायी';
  const nameText = (input.yajamanaName || '').trim() || '.........';
  const ishtaText = (input.ishtaDevata || '').trim() || '.......देवता';
  const kripaText = (input.kripaDevata || '').trim() || 'अमुक';
  const yagnaText = (input.yagnaKarmaName || '').trim() || 'अमुक';
  const multiKarmaText = formatMultiKarmaPhrase(
    selectedKarmas,
    input.mode === 'sankshipta' ? 'अमुक पूजनं' : yagnaText
  );

  const yajamanaPhrase = `${gotraText} गोत्रोत्पन्नस्य ${vedaText} ${nameText}-${input.titleSuffix} मम ${input.familyPhrase}`;
  const kaalSegments = buildKaalSegments(fields);

  const segments: SankalpaSegment[] = [];

  if (input.mode === 'sankshipta') {
    const pakshaStem = fields.pakshaLoc.replace(/पक्षे$/, '');
    const tithiSankshipta =
      fields.tithiPhrase.includes('तदुपरि')
        ? `${toAnusvaraTithi(fields.currentTithiLoc)} तदनन्तरम् (तदुपरि) ${toAnusvaraTithi(fields.nextTithiLoc)}`
        : toAnusvaraTithi(fields.currentTithiLoc);
    const placeText = formatSankshiptaPlaceClause(input);
    const hasCustomName = Boolean((input.yajamanaName || '').trim());
    const hasCustomGotra = Boolean((input.gotra || '').trim());
    const hasCustomPravara = Boolean((input.pravara || '').trim());

    const gotraPart = hasCustomGotra
      ? input.titleSuffix === 'देव्याहं'
        ? `${(input.gotra || '').trim()} गोत्रा`
        : `${(input.gotra || '').trim()} गोत्रः`
      : '(अमुक) गोत्रः/गोत्रा';
    const pravaraPart = hasCustomPravara
      ? input.titleSuffix === 'देव्याहं'
        ? `${(input.pravara || '').trim()} प्रवरा`
        : `${(input.pravara || '').trim()} प्रवरः`
      : '(अमुक) प्रवरः/प्रवरा';
    const namePart = hasCustomName
      ? `${(input.yajamanaName || '').trim()} ${mapTitleSuffixShort(input.titleSuffix)} ${
          input.titleSuffix === 'देव्याहं'
            ? '(सभर्तृका) पुत्रपौत्रबन्धुबान्धवसपरिवारसहिता'
            : '(सपत्नीकः) पुत्रपौत्रबन्धुबान्धवसपरिवारसहितः'
        }`
      : '(अमुक) शर्माहं/वर्माहं/गुप्तोऽहं/देव्यहं (सपत्नीकः/सभर्तृका) पुत्रपौत्रबन्धुबान्धवसपरिवारसहितः/सहिता';

    const cleanIshta = (input.ishtaDevata || '').trim() || 'श्रीपरमेश्वर';
    const preetayeWord = cleanIshta.endsWith('प्रीतये') ? cleanIshta : `${cleanIshta}प्रीतये`;

    segments.push({
      text: 'हरिः ॐ तत्सत् ३ ॐ विष्णुः ३\n\nअद्येह श्रीमद्भगवतो महापुराणपुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य सकलजगतः सृष्टिकारिणो ब्रह्मणो द्वितीये परार्धे श्रीश्वेतवराहकल्पे (प्रह्लादाधिपत्ये) मनौ सप्तमे वैवस्वतमन्वन्तरे सत्यत्रेता द्वापरान्ते अष्टाविंशतितमे कलियुगे बौद्धावतारे तस्य प्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे भरतखण्डे आर्यावर्ते, हिमवत्खण्डे ',
      kind: 'base',
    });

    if (input.deshaScope === 'abroad') {
      const country = (input.countryNe || 'विदेश').trim();
      segments.push(
        { text: `${country} देशे `, kind: 'base' },
        { text: placeText, kind: 'desha' }
      );
    } else {
      segments.push(
        { text: 'नेपालदेशे पशुपतेः, गुह्यकाल्याश्च समीपे ', kind: 'base' },
        { text: placeText, kind: 'desha' }
      );
    }

    if (rivers.length > 0) {
      segments.push(
        { text: ' ', kind: 'base' },
        { text: rivers.join(', '), kind: 'addedRiver' },
        { text: '-आदि पवित्र नदीतीरे', kind: 'base' }
      );
    }
    if (temples.length > 0) {
      segments.push(
        { text: ' ', kind: 'base' },
        { text: temples.join(', '), kind: 'addedTemple' },
        { text: '-आदि मन्दिरसन्निधौ', kind: 'base' }
      );
    }
    if (others.length > 0) {
      segments.push(
        { text: ' ', kind: 'base' },
        { text: others.join(', '), kind: 'addedOther' },
        { text: '-आदि तीर्थसन्निधौ', kind: 'base' }
      );
    }

    segments.push(
      { text: ' इह पुण्यभूमौ षष्टिसंवत्सराणां मध्ये ', kind: 'base' },
      { text: fields.samvatsara, kind: 'panchang' },
      { text: ' नाम्नि संवत्सरे श्रीसूर्ये ', kind: 'base' },
      { text: `${fields.ayanaLoc} ${fields.ritu}`, kind: 'panchang' },
      { text: ' ऋतौ ', kind: 'base' },
      { text: fields.chandraMasa, kind: 'panchang' },
      { text: ' मासे ', kind: 'base' },
      { text: pakshaStem, kind: 'panchang' },
      { text: ' पक्षे ', kind: 'base' },
      { text: tithiSankshipta, kind: 'panchang' },
      { text: ' तिथौ ', kind: 'base' },
      { text: `${fields.varaStem}वासरे`, kind: 'panchang' },
      { text: ' ', kind: 'base' },
      { text: fields.nakshatra, kind: 'panchang' },
      { text: ' नक्षत्रे ', kind: 'base' },
      { text: fields.yoga, kind: 'panchang' },
      { text: ' योगे ', kind: 'base' },
      { text: fields.karana, kind: 'panchang' },
      { text: ' करणे ', kind: 'base' },
      { text: fields.moonRashi, kind: 'panchang' },
      { text: ' राशिस्थिते चन्द्रमसि, ', kind: 'base' },
      { text: fields.sunRashi, kind: 'panchang' },
      { text: ' राशी स्थिते श्रीसूर्ये, ', kind: 'base' },
      { text: fields.guruRashi, kind: 'panchang' },
      {
        text: ' राशी स्थिते देवगुरौ, अन्येषु शेषेषु ग्रहेषु यथायथाराशिस्थितेषु सत्सु एवं ग्रहगणगुणविशेषेणविशिष्टायां शुभपुण्यतिथौ ',
        kind: 'base',
      },
      { text: `${gotraPart}, ${pravaraPart} ${namePart}`, kind: 'yajamana' },
      { text: ` सकलपापक्षयपूर्वकं ${preetayeWord}`, kind: 'base' }
    );

    if (deities.length > 0) {
      segments.push(
        { text: ' तथा स्थानीय ', kind: 'base' },
        { text: deities.join(', '), kind: 'addedDeity' },
        { text: '-प्रीतये', kind: 'base' }
      );
    }

    segments.push(
      { text: ' ', kind: 'base' },
      { text: multiKarmaText, kind: 'karma' },
      { text: ' ', kind: 'base' },
      { text: input.karishyeForm, kind: 'yajamana' },
      { text: ' ।', kind: 'base' }
    );
  } else if (input.mode === 'pratijna') {
    const isFemale = input.titleSuffix === 'देव्याहं';
    const pakshaStem = fields.pakshaLoc.replace(/पक्षे$/, '');
    const tithiPratijna =
      fields.tithiPhrase.includes('तदुपरि')
        ? `${fields.currentTithiLoc} तदनन्तरम् (तदुपरि) ${fields.nextTithiLoc}`
        : fields.currentTithiLoc;

    const pClean = (input.provinceNe || '').trim().replace(/प्रदेशे?$/, '').trim();
    const mClean = (input.mandalaNe || '').trim().replace(/(मण्डले?|जनपदे?)$/, '').trim();
    const gClean = (input.gramaNe || '').trim();
    const kClean = (input.kshetraNe || '').trim();

    const provinceLabel = pClean ? `${pClean} प्रदेशे` : '(अमुक) प्रदेशे';
    const janapadaLabel = mClean ? `${mClean} जनपदे` : '(अमुक) जनपदे';
    const palikaLabel = gClean ? `${gClean} ग्रामपालिकायां/नगरपालिकायां` : '(अमुक) ग्रामपालिकायां/नगरपालिकायां';
    const gramLabel = kClean ? `${kClean} नगरे/ग्रामे` : '(अमुक) नगरे/ग्रामे';

    const hasCustomGotra = Boolean((input.gotra || '').trim());
    const hasCustomPravara = Boolean((input.pravara || '').trim());
    const hasCustomName = Boolean((input.yajamanaName || '').trim());

    const gotraPart = hasCustomGotra
      ? `${(input.gotra || '').trim()} ${isFemale ? 'गोत्रा' : 'गोत्रः'}`
      : '(अमुक) गोत्रः/गोत्रा';
    const pravaraPart = hasCustomPravara
      ? `${(input.pravara || '').trim()} ${isFemale ? 'प्रवरा' : 'प्रवरः'}`
      : '(अमुक) प्रवरः/प्रवरा';
    const vedaPart = `(${(input.veda || '').trim() || 'अमुकवेद... शाखा'}) ${isFemale ? 'अनुयायिनी' : 'अनुयायी'}`;
    const nameFamilyPart = hasCustomName
      ? `${(input.yajamanaName || '').trim()} ${
          isFemale ? 'नाम्नी अहं सभर्तृका सपरिवारा' : 'नामा अहं सपत्नीकः सपरिवारः'
        } अहं`
      : '(अमुक नामा/नाम्नी) अहं सपत्नीकः/सभर्तृका सपरिवारः/सपरिवारा अहं';

    const cleanDeity = (input.ishtaDevata || '').trim();
    const deityText = cleanDeity && cleanDeity !== 'श्रीपरमेश्वर' ? cleanDeity : '(अमुक)';
    const pratijnaKarmaText =
      selectedKarmas.length > 0
        ? multiKarmaText
        : `श्री ${deityText} देवता-पूजनं विविधपाठपारायणञ्च`;

    segments.push({
      text: 'हरिः ॐ तत्सत् ३ ॐ विष्णुः ३\n\nअद्येह श्रीमद्भगवतो महापुराणपुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य सकलजगतः सृष्टिकारिणो ब्रह्मणो द्वितीये परार्धे श्रीश्वेतवाराहकल्पे (प्रह्लादाधिपत्ये) मनौ सप्तमे वैवस्वतमन्वन्तरे सत्यत्रेता-द्वापरान्ते अष्टाविंशतितमे कलियुगे बौद्धावतारे तस्य प्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे भरतखण्डे आर्यावर्ते, हिमवत्खण्डे सगरमाथा-गौरीशङ्कराद्यधिष्ठित-हिमालयस्य दक्षिणपार्श्वे ',
      kind: 'base',
    });

    if (input.deshaScope === 'abroad') {
      const country = (input.countryNe || 'विदेश').trim();
      segments.push(
        { text: `${country} देशे `, kind: 'desha' },
        { text: `${provinceLabel}, ${janapadaLabel}, ${palikaLabel} ${gramLabel}`, kind: 'desha' }
      );
    } else {
      segments.push(
        {
          text: 'नेपालदेशे विराजमानस्य भगवतः पशुपतेः, भगवत्या गुह्यकाल्याश्च-(अमुक) दिग्भागे ',
          kind: 'base',
        },
        { text: `${provinceLabel}, ${janapadaLabel}, ${palikaLabel} ${gramLabel}`, kind: 'desha' }
      );
    }

    if (rivers.length > 0) {
      segments.push(
        { text: ' ', kind: 'base' },
        { text: rivers.join(', '), kind: 'addedRiver' },
        { text: ' नदीतटे/सन्निधौ', kind: 'base' }
      );
    } else {
      segments.push({ text: ' (अमुक) नदीतटे/सन्निधौ', kind: 'base' });
    }

    if (temples.length > 0) {
      segments.push(
        { text: ' ', kind: 'base' },
        { text: temples.join(', '), kind: 'addedTemple' },
        { text: '-सन्निधौ', kind: 'base' }
      );
    }
    if (others.length > 0) {
      segments.push(
        { text: ' ', kind: 'base' },
        { text: others.join(', '), kind: 'addedOther' },
        { text: '-आदि तीर्थसन्निधौ', kind: 'base' }
      );
    }

    segments.push(
      { text: ' इह पुण्यभूमौ षष्टिसंवत्सराणां मध्ये ', kind: 'base' },
      { text: fields.samvatsara, kind: 'panchang' },
      { text: ' नाम्नि संवत्सरे श्रीसूर्ये ', kind: 'base' },
      { text: fields.ayanaLoc, kind: 'panchang' },
      { text: ' ', kind: 'base' },
      { text: fields.ritu, kind: 'panchang' },
      { text: ' ऋतौ ', kind: 'base' },
      { text: fields.chandraMasa, kind: 'panchang' },
      { text: ' मासे ', kind: 'base' },
      { text: pakshaStem, kind: 'panchang' },
      { text: ' पक्षे ', kind: 'base' },
      { text: tithiPratijna, kind: 'panchang' },
      { text: ' तिथौ ', kind: 'base' },
      { text: `${fields.varaStem}वासरे`, kind: 'panchang' },
      { text: ' ', kind: 'base' },
      { text: fields.nakshatra, kind: 'panchang' },
      { text: ' नक्षत्रे ', kind: 'base' },
      { text: fields.yoga, kind: 'panchang' },
      { text: ' योगे ', kind: 'base' },
      { text: fields.karana, kind: 'panchang' },
      { text: ' करणे ', kind: 'base' },
      { text: fields.sunRashi, kind: 'panchang' },
      { text: ' राशिस्थिते श्रीसूर्ये ', kind: 'base' },
      { text: fields.guruRashi, kind: 'panchang' },
      { text: ' राशिस्थिते देवगुरौ ', kind: 'base' },
      { text: fields.moonRashi, kind: 'panchang' },
      {
        text: ' राशिस्थिते चन्द्रमसि अन्येषु शेषेषु ग्रहेषु यथाराशिस्थितेषु सत्सु एवं ग्रहगणगुणविशेषविशिष्टायां शुभपुण्यतिथौ ',
        kind: 'base',
      },
      { text: `${gotraPart}, ${pravaraPart} ${vedaPart} ${nameFamilyPart}`, kind: 'yajamana' },
      {
        text: ' मम इह जन्मनि जन्मान्तरे वा समर्जित-कायिक-वाचिक-मानसिकादि-समस्त-प्रत्यवाय-परिहारपूर्वक-मायुरारोग्यैश्वर्योत्तरोत्तर-हर्षविजयोदय-पूर्वक-दारिद्र्य-दुःख-दुर्भिक्ष-दौर्मनस्य-दौर्भाग्योपसर्ग-महामारी-त्रासोल्कापात-निर्घात-भूकम्पादि-सूचित-सकल-दोषोपशान्त्यर्थं तथा प्रतिकूलस्थानस्थित-सूर्यादि-नवग्रहाणां प्रातिकूल्योपशमनपूर्वक-मानुकुल्य-सिद्धये दुःस्वप्न-सुस्वप्नतावाप्ति-पूर्वक-बालग्रह-दशान्तर्दशा-गोचर-दशादि-सकलदोषोपशमनार्थं तथा बाह्याभ्यन्तर-ज्वरातिसारापस्मार-श्वासकासादि-समस्तरोग-निवृत्तिपूर्वक दीर्घायुरारोग्यैश्वर्याद्यभिवृद्धयर्थं तथाध्यात्मिकाधिदैविकाधिभौतिकाभिध-तापत्रयोपशमनपूर्वक-धर्मार्थ-काम-मोक्षाख्य-चतुर्विध-पुरुषार्थ-फलप्राप्तये विशेषतः ',
        kind: 'base',
      },
      { text: deityText, kind: 'karma' },
      { text: ' देवताप्रीतये तत्प्रसादाद् ', kind: 'base' },
      { text: deityText, kind: 'karma' },
      {
        text: ' देवतायाम् अविच्छिन्न-भक्तिफलावाप्तये तथा तदनुकम्पया सर्वपापक्षय-पूर्वक-सर्वारिष्ट-निरसनार्थं श्रुतिस्मृति-पुराणोक्त-फलप्राप्तये च यथोपचारैः ',
        kind: 'base',
      },
      { text: pratijnaKarmaText, kind: 'karma' },
      { text: ' ब्राह्मणद्वारा कारयिष्ये/करिष्ये ।', kind: 'base' }
    );

    if (deities.length > 0) {
      segments.push(
        { text: ' तथा स्थानीय ', kind: 'base' },
        { text: deities.join(', '), kind: 'addedDeity' },
        { text: ' प्रीतये च', kind: 'base' }
      );
    }

    segments.push({
      text: ' तदङ्गत्वेन करिष्यमाणकर्मणि निर्विघ्नतासिद्ध्यर्थं दीपकलशगणेशादीनां पूजनं ब्राह्मणवरणं पुण्याहवाचनञ्च करिष्ये ।',
      kind: 'base',
    });
  } else if (input.mode === 'nitya') {
    segments.push(
      {
        text: 'हरि ॐ तत्सत् तत्सत् तत्सत् विष्णुः विष्णुः विष्णुः स्वस्ति श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य अद्य ब्रह्मणोऽह्नि द्वितीयपरार्धे श्रीश्वेतवाराहकल्पे वैवस्वतमन्वन्तरे अष्टाविंशतितमे कलियुगे कलिप्रथमचरणे जम्बूद्वीपे आर्यावर्तैक पुण्यतमे हिमवत्खण्डे ',
        kind: 'base',
      },
      { text: deshaClause, kind: 'desha' },
      { text: ' ', kind: 'base' }
    );

    if (rivers.length > 0) {
      segments.push(
        { text: `${rivers.join(', ')}-आदि पवित्र जल पाविते`, kind: 'addedRiver' },
        { text: ' ', kind: 'base' }
      );
    }
    if (temples.length > 0) {
      segments.push(
        { text: `${temples.join(', ')}-आदि मन्दिर–धाम विराजिते`, kind: 'addedTemple' },
        { text: ' ', kind: 'base' }
      );
    }
    if (others.length > 0) {
      segments.push(
        { text: `${others.join(', ')}-आदि स्थानीय तीर्थसन्निधौ`, kind: 'addedOther' },
        { text: ' ', kind: 'base' }
      );
    }

    segments.push(
      ...kaalSegments,
      { text: 'अद्येह ', kind: 'base' },
      { text: yajamanaPhrase, kind: 'yajamana' },
      {
        text: ' मम कायिक-वाचिक-मानसिक सकलपापक्षयपूर्वक आयुः-आरोग्य-ऐश्वर्योत्तरोत्तर अभिवृद्धये समस्त ग्रहदोषोपशमनपूर्वक धर्मार्थकाममोक्षादि चतुर्विधपुरुषार्थ सिद्धये (',
        kind: 'base',
      },
      { text: ishtaText, kind: 'karma' }
    );

    if (deities.length > 0) {
      segments.push(
        { text: ' तथा स्थानीय ', kind: 'base' },
        { text: deities.join(', '), kind: 'addedDeity' }
      );
    }

    segments.push(
      { text: ') प्रीत्यर्थं श्रीदेवब्राह्मण श्रीसूर्यनारायण सन्निधौ (', kind: 'base' },
      { text: selectedKarmas.length > 0 ? multiKarmaText : yagnaText, kind: 'karma' },
      { text: ') कर्मणि प्रतिज्ञा संकल्प ', kind: 'base' },
      { text: input.karishyeForm, kind: 'yajamana' },
      { text: ' ।', kind: 'base' }
    );
  } else {
    const karmaClauses = buildKarmaClauses(input);
    const brihatYagnaText = selectedKarmas.length > 0 ? multiKarmaText : yagnaText;

    segments.push({
      text: 'हरि ॐ तत्सत् तत्सत् तत्सत् विष्णुः विष्णुः विष्णुः स्वस्ति श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य सकलजगत् सृष्टिकारिणो ब्रह्मणोऽह्नि द्वितीयपरार्धे एकपञ्चाशत्तमे वर्षे रथन्तरादि द्वात्रिंशत् कल्पानां मध्ये श्री श्वेतवाराहकल्पे वैवस्वत मन्वन्तरे अष्टाविंशतितमे कलियुगे कलि प्रथमचरणे भूवादीनां अतलादीनां च लोकानां मध्यभागे सप्तद्वीपमध्यवर्तिनि जम्बूद्वीपे आर्यावर्तैक पुण्यतमे हिमवत्खण्डे श्रीमद्विष्णु प्रजापतिक्षेत्रे मुक्तिनाथ स्वर्गद्वारी पुलस्त्य वराहक्षेत्रादि मानसरोवर दामोदर नीलकण्ठ नागकुण्डादि पाविते सप्तगण्डकी, श्वेतगण्डकी, कृष्णगण्डकी, माहेन्द्री नारायणी, त्रिशूली गङ्गा सुवर्ण कौशिकी सप्तकौशिकी बागमती विष्णुमत्या',
      kind: 'base',
    });

    if (rivers.length > 0) {
      segments.push(
        { text: `, `, kind: 'base' },
        { text: rivers.join(', '), kind: 'addedRiver' },
        { text: '-आदीनां परम पवित्र जल पाविते ', kind: 'base' }
      );
    } else {
      segments.push({ text: 'दीनां परम पवित्र जल पाविते ', kind: 'base' });
    }

    segments.push({
      text: 'देवघट्ट गजेन्द्रमोक्ष जनकपुर धामा',
      kind: 'base',
    });

    if (temples.length > 0) {
      segments.push(
        { text: ', ', kind: 'base' },
        { text: temples.join(', '), kind: 'addedTemple' },
        { text: '-आदि मन्दिर–धाम विराजिते ', kind: 'base' }
      );
    } else {
      segments.push({ text: 'दि विराजिते ', kind: 'base' });
    }

    segments.push({
      text: 'सिद्धनाथ मत्स्येन्द्रनाथ गोरखनाथ वैद्यनाथ चन्दननाथ स्वयम्भूनाथादि संरक्षिते गोकर्णेश्वर डोलेश्वरादि महालिङ्ग विराजिते अन्नपूर्ण गणेश माछापुच्छ्रे गौरीशङ्कर धवलागिरि सगरमाथादि हिमशैल विराजिते शालग्राम बाणलिङ्गादि प्रतिष्ठे ',
      kind: 'base',
    });

    if (others.length > 0) {
      segments.push(
        { text: `${others.join(', ')}-आदि स्थानीय तीर्थस्थल विराजिते`, kind: 'addedOther' },
        { text: ' ', kind: 'base' }
      );
    }

    segments.push({
      text: 'गुह्येश्वरी दक्षिणकाली मनकामना गोरखकाली त्रिपुरासुन्दरी छिन्नमस्ता पाथीभरा विन्ध्यवासिनी तालबाराही मालिका',
      kind: 'base',
    });

    if (deities.length > 0) {
      segments.push(
        { text: ', ', kind: 'base' },
        { text: deities.join(', '), kind: 'addedDeity' },
        { text: '-आदि शक्तिपीठ तथा स्थानीय देवीदेवता विराजिते ', kind: 'base' }
      );
    } else {
      segments.push({ text: 'दि शक्तिपीठ विराजिते ', kind: 'base' });
    }

    segments.push(
      { text: 'ने मुनिना पालिते ', kind: 'base' },
      { text: deshaClause, kind: 'desha' },
      { text: ' ', kind: 'base' },
      ...kaalSegments,
      { text: 'अद्येह ', kind: 'base' },
      { text: yajamanaPhrase, kind: 'yajamana' },
      {
        text: ' मम श्रुतिस्मृति पुराणोक्त फलप्राप्तये कायिक वाचिक मानसिक सांसर्गिक ज्ञात अज्ञात सकल पापक्षयपूर्वक आयुः-आरोग्य ऐश्वर्योत्तरोत्तर हर्ष विजयोदयपूर्वक दारिद्र्य दुःख दुर्भिक्ष दौर्मनस्य दौर्भाग्य उपसर्ग महामारी त्रासोल्का भूकम्पादि सूचित सकलदोषोपशान्त्यर्थं दुःस्वप्न सुस्वप्नतावाप्तिपूर्वक मम जन्मकुण्डल्यां द्वादशभाव मध्ये अशुभ स्थानस्थित सम्पूर्ण अरिष्ट अरिष्टादि क्रूर ग्रह शान्त्यर्थम् ग्रह शुभानुकूल सिद्ध्यर्थं बाह्याभ्यन्तर ज्वरातिसार अपस्मार श्वासकासादि समस्त रोगाणां झटिति निवृत्ति पूर्वक आरोग्यता प्राप्तये — समस्त चौर भय शस्त्र भय अस्त्र भय अकाल मृत्यु भय जलभय अग्निभय रोगभय राजभय सम्पूर्ण दुःख कष्ट भयपीडा निवृत्ति कामनार्थम् अप्राप्त लक्ष्मी प्राप्त्यर्थम् प्राप्त लक्ष्मी चिरकाल पर्यन्त संरक्षणार्थं अविच्छिन्न श्रीवृद्धिद्वारा सर्वसुख प्राप्त्यर्थं विशेषतः आध्यात्मिक आधिदैविक आधिभौतिकादि तापत्रयोपशमन पूर्वक धर्मार्थ काममोक्षादि चतुर्विध पुरुषार्थ सिद्धये इहलोके सुख सौभाग्य ऐश्वर्य फलप्राप्तये परलोके भुक्तिमुक्ति प्राप्तये (',
        kind: 'base',
      },
      { text: ishtaText, kind: 'karma' }
    );

    if (deities.length > 0) {
      segments.push(
        { text: ' तथा स्थानीय ', kind: 'base' },
        { text: deities.join(', '), kind: 'addedDeity' }
      );
    }

    segments.push(
      {
        text: ') प्रीतये अद्यदिने — (स्थापना गरेको देवताहरू हेर्दै भन्ने-) दीप कलश गणेश पूजन पूर्वकं ब्रह्मा विष्णु प्रजापति, चतुर्वेद पूजन पूर्वकं ',
        kind: 'base',
      },
      { text: karmaClauses, kind: 'karma' },
      { text: ' सिद्ध्यर्थं विशेषतः (', kind: 'base' },
      { text: kripaText, kind: 'karma' },
      { text: ') देवता कृपाप्रसाद प्राप्त्यर्थं श्रीदेवब्राह्मण श्रीसूर्यनारायण सन्निधौ (', kind: 'base' },
      { text: brihatYagnaText, kind: 'karma' },
      { text: ') यज्ञ कर्मणि प्रतिज्ञा संकल्प ', kind: 'base' },
      { text: input.karishyeForm, kind: 'yajamana' },
      { text: ' ।', kind: 'base' },
      {
        text: '\n\nॐ यज्जाग्रतो दूरमुदैति दैवं तदु सुप्तस्य तथैवैति । दूरङ्गमं ज्योतिषां ज्योतिरेकं तन्मे मनः शिवसङ्कल्पमस्तु ॥',
        kind: 'base',
      }
    );
  }

  const fullText = segments.map((s) => s.text).join('');

  return {
    fullText,
    segments,
    fields,
    deshaClause,
    addedSummary: {
      rivers,
      temples,
      deities,
      others,
      totalAddedCount: rivers.length + temples.length + deities.length + others.length,
    },
  };
}

function applySegmentRule(
  segments: SankalpaSegment[],
  pattern: RegExp,
  replacer: (...groups: string[]) => SankalpaSegment[]
): SankalpaSegment[] {
  const out: SankalpaSegment[] = [];
  for (const seg of segments) {
    if (seg.kind !== 'base') {
      out.push(seg);
      continue;
    }
    const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
    const rx = new RegExp(pattern.source, flags);
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rx.exec(seg.text)) !== null) {
      if (match.index > lastIndex) {
        out.push({ text: seg.text.slice(lastIndex, match.index), kind: 'base' });
      }
      out.push(...replacer(...match));
      lastIndex = match.index + match[0].length;
      if (match[0].length === 0) rx.lastIndex++;
    }
    if (lastIndex < seg.text.length) {
      out.push({ text: seg.text.slice(lastIndex), kind: 'base' });
    }
  }
  return out;
}

export function resolveLiveSankalpaBlockSegments(
  text: string,
  panchang: PanchangDetail,
  profile?: Partial<SankalpaInput>,
  location?: LocationConfig
): SankalpaSegment[] {
  const hasSankalpaToken =
    text.includes('अमुक') ||
    text.includes('यथानामसंवत्सरे') ||
    text.includes('अद्येत्यादि') ||
    text.includes('इत्यादि देशकालौ') ||
    text.includes('इत्यादिदेशकालादीन्') ||
    text.includes('रित्यादि देशकालौ');

  if (!hasSankalpaToken) {
    return [{ text, kind: 'base' }];
  }

  const fields = extractPanchangSankalpaFields(panchang, profile?.tithiJoinMode || 'auto');
  const bsDateLabel = toDevanagariDigits(panchang.bsDateStr || '');
  const mangalRashi = extractBaseRashiName(panchang.mangalSign);
  const budhaRashi = extractBaseRashiName(panchang.budhaSign);
  const shukraRashi = extractBaseRashiName(panchang.shukraSign);
  const shaniRashi = extractBaseRashiName(panchang.shaniSign);

  const province = (profile?.provinceNe || location?.provinceNe || '')
    .replace(/\s*प्रदेशे?$/, '')
    .trim();
  const district = (profile?.mandalaNe || location?.districtNe || '')
    .replace(/(मण्डले?|जनपदे?)$/, '')
    .trim();
  const palika = (profile?.gramaNe || '').trim();
  const place = (profile?.kshetraNe || location?.nameNe || '')
    .replace(/\(.*?\)/g, '')
    .trim();
  const rivers = normalizeAddedItems(profile?.nearbyRivers);

  const gotra = (profile?.gotra || '').trim();
  const pravara = (profile?.pravara || '').trim();
  const veda = (profile?.veda || '').trim();
  const yajamanaName = (profile?.yajamanaName || '').trim();
  const isFemale = profile?.titleSuffix === 'देव्याहं';
  const shortSuffix = mapTitleSuffixShort(profile?.titleSuffix || 'शर्मणोहं');

  let segments: SankalpaSegment[] = [{ text, kind: 'base' }];

  // 1. Live Panchang / Tithi / Miti replacements (most specific first)
  segments = applySegmentRule(
    segments,
    /\(अमुक\)\s*नाम्नि\s*संवत्सरे/g,
    () => [
      { text: `${fields.samvatsara}`, kind: 'panchang' },
      { text: ' नाम्नि संवत्सरे (', kind: 'base' },
      { text: bsDateLabel, kind: 'panchang' },
      { text: ')', kind: 'base' },
    ]
  );

  segments = applySegmentRule(
    segments,
    /(?:\(अमुक\)\s*संवत्सरे|यथानामसंवत्सरे)/g,
    (full) => [
      { text: `${fields.samvatsara}`, kind: 'panchang' },
      {
        text: full.includes('यथानाम') ? ' नाम्नि संवत्सरे (' : ' संवत्सरे (',
        kind: 'base',
      },
      { text: bsDateLabel, kind: 'panchang' },
      { text: ')', kind: 'base' },
    ]
  );

  segments = applySegmentRule(
    segments,
    /(?:\(अमुकायने\)|\(अमुक\)\s*अयने|अमुकायने)/g,
    () => [{ text: fields.ayanaLoc, kind: 'panchang' }]
  );

  segments = applySegmentRule(segments, /\(अमुक\)\s*ऋतौ/g, () => [
    { text: fields.ritu, kind: 'panchang' },
    { text: ' ऋतौ', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /(?:\(अमुक\)\s*मासे|अमुकमासे)/g, (full) => [
    { text: fields.chandraMasa, kind: 'panchang' },
    { text: full.startsWith('(') ? ' मासे' : 'मासे', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /(?:\(अमुक\)\s*पक्षे|अमुकपक्षे)/g, () => [
    { text: fields.pakshaLoc, kind: 'panchang' },
  ]);

  segments = applySegmentRule(segments, /(?:\(अमुक\)\s*तिथौ|अमुकतिथौ)/g, () => [
    { text: fields.tithiPhrase, kind: 'panchang' },
    { text: ' तिथौ', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /\(अमुक\)\s*वासरे/g, () => [
    { text: `${fields.varaStem}वासरे`, kind: 'panchang' },
  ]);

  segments = applySegmentRule(segments, /अमुकवासरान्वितायाम्/g, () => [
    { text: `${fields.varaStem}वासरान्वितायाम्`, kind: 'panchang' },
  ]);

  segments = applySegmentRule(segments, /(?:\(अमुक\)\s*नक्षत्रे|अमुकनक्षत्रे)/g, (full) => [
    { text: fields.nakshatra, kind: 'panchang' },
    { text: full.startsWith('(') ? ' नक्षत्रे' : 'नक्षत्रे', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /\(अमुक\)\s*योगे/g, () => [
    { text: fields.yoga, kind: 'panchang' },
    { text: ' योगे', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /शुभे\s+योगे\s+शुभकरणे/g, () => [
    { text: fields.yoga, kind: 'panchang' },
    { text: ' योगे ', kind: 'base' },
    { text: fields.karana, kind: 'panchang' },
    { text: ' करणे', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /\(अमुक\)\s*करणे/g, () => [
    { text: fields.karana, kind: 'panchang' },
    { text: ' करणे', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /\(अमुक\)\s*राशिस्थिते\s*श्रीसूर्ये/g, () => [
    { text: fields.sunRashi, kind: 'panchang' },
    { text: ' राशिस्थिते श्रीसूर्ये', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /अमुकराशिस्थिते\s*सूर्ये/g, () => [
    { text: fields.sunRashi, kind: 'panchang' },
    { text: 'राशिस्थिते सूर्ये', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /\(अमुक\)\s*राशिस्थिते\s*देवगुरौ/g, () => [
    { text: fields.guruRashi, kind: 'panchang' },
    { text: ' राशिस्थिते देवगुरौ', kind: 'base' },
  ]);

  segments = applySegmentRule(segments, /\(अमुक\)\s*राशिस्थिते\s*चन्द्रमसि/g, () => [
    { text: fields.moonRashi, kind: 'panchang' },
    { text: ' राशिस्थिते चन्द्रमसि', kind: 'base' },
  ]);

  segments = applySegmentRule(
    segments,
    /अमुकामुकराशिस्थितेषु\s+चन्द्रभौमबुधगुरुशुक्रशनिषु/g,
    () => [
      {
        text: `${fields.moonRashi}–${mangalRashi}–${budhaRashi}–${fields.guruRashi}–${shukraRashi}–${shaniRashi}`,
        kind: 'panchang',
      },
      { text: ' राशिस्थितेषु चन्द्रभौमबुधगुरुशुक्रशनिषु', kind: 'base' },
    ]
  );

  // Abbreviated Desha-Kala phrases (e.g. Agnisthapana / Saptah Mandap)
  segments = applySegmentRule(
    segments,
    /(?:अद्येत्यादि\s+देशकालौ\s+संकीर्त्य|विष्णुरित्यादि\s+देशकालौ\s+स्मृत्वा|इत्यादि\s*देशकालौ\s*स्मृत्वा|इत्यादि\s*देशकालादीन्\s*सङ्कीर्त्य)/g,
    (full) => {
      const verb = full.includes('स्मृत्वा')
        ? 'स्मृत्वा'
        : full.includes('संकीर्त्य')
          ? 'संकीर्त्य'
          : 'सङ्कीर्त्य';
      const prefix = full.includes('विष्णुरित्यादि') ? 'विष्णुरित्यादि ' : '';
      return [
        { text: `${prefix}अद्य `, kind: 'base' },
        {
          text: `${bsDateLabel}, ${fields.samvatsara} संवत्सरे ${fields.ayanaLoc} ${fields.ritu} ऋतौ ${fields.chandraMasa} ${fields.pakshaLoc} ${fields.tithiPhrase} तिथौ ${fields.varaStem}वासरे ${fields.nakshatra} नक्षत्रे`,
          kind: 'panchang',
        },
        { text: ` देशकालौ ${verb}`, kind: 'base' },
      ];
    }
  );

  segments = applySegmentRule(
    segments,
    /अद्येत्यादि(?:\.\.\.)?(?!\s*पूर्वसङ्कल्प)/g,
    () => [
      { text: 'अद्य ', kind: 'base' },
      {
        text: `${bsDateLabel}, ${fields.samvatsara} संवत्सरे, ${fields.chandraMasa} ${fields.pakshaLoc} ${fields.tithiPhrase} तिथौ, ${fields.varaStem}वासरे, ${fields.nakshatra} नक्षत्रे`,
        kind: 'panchang',
      },
    ]
  );

  // 2. Desha / Location placeholders (only replace when real data is available)
  if (province) {
    segments = applySegmentRule(segments, /\(अमुक\)\s*प्रदेशे/g, () => [
      { text: province, kind: 'desha' },
      { text: ' प्रदेशे', kind: 'base' },
    ]);
  }
  if (district) {
    segments = applySegmentRule(segments, /\(अमुक\)\s*जनपदे/g, () => [
      { text: district, kind: 'desha' },
      { text: ' जनपदे', kind: 'base' },
    ]);
  }
  if (palika) {
    segments = applySegmentRule(
      segments,
      /\(अमुक\)\s*ग्रामपालिकायां\/नगरपालिकायां/g,
      () => [
        { text: palika, kind: 'desha' },
        { text: ' ग्रामपालिकायां/नगरपालिकायां', kind: 'base' },
      ]
    );
  }
  if (place) {
    segments = applySegmentRule(segments, /\(अमुक\)\s*नगरे\/ग्रामे/g, () => [
      { text: place, kind: 'desha' },
      { text: ' नगरे/ग्रामे', kind: 'base' },
    ]);
  }
  if (place || district) {
    const placeFull = normalizeAddedItems([place, palika, district]).join(', ');
    segments = applySegmentRule(segments, /\(अमुक\)\s*स्थाने/g, () => [
      { text: placeFull, kind: 'desha' },
      { text: ' स्थाने', kind: 'base' },
    ]);
  }
  if (rivers.length > 0) {
    segments = applySegmentRule(segments, /\(अमुक\)\s*नदीतटे\/सन्निधौ/g, () => [
      { text: rivers.join(', '), kind: 'addedRiver' },
      { text: ' नदीतटे/सन्निधौ', kind: 'base' },
    ]);
  }

  // 3. Yajamana Gotra / Pravara / Veda / Name placeholders (when user fills profile)
  if (gotra) {
    segments = applySegmentRule(segments, /\(अमुक\)\s*गोत्रः[\s/]*गोत्रा/g, () => [
      { text: `${gotra} ${isFemale ? 'गोत्रा' : 'गोत्रः'}`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:\(अमुक\)\s*|अमुक)गोत्रोत्पन्नः/g, () => [
      { text: `${gotra} गोत्रोत्पन्नः`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:\(अमुक\)\s*|अमुक)गोत्रः/g, () => [
      { text: `${gotra} गोत्रः`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /अद्येहामुकगोत्रस्यामुकशर्मणो/g, () => [
      { text: 'अद्येह ', kind: 'base' },
      { text: `${gotra} गोत्रस्य `, kind: 'yajamana' },
      {
        text: yajamanaName ? `${yajamanaName} शर्मणो` : 'अमुकशर्मणो',
        kind: yajamanaName ? 'yajamana' : 'unfilled',
      },
    ]);
    segments = applySegmentRule(segments, /अमुकगोत्रोऽहममुकशर्मा/g, () => [
      { text: `${gotra} गोत्रोऽहम् `, kind: 'yajamana' },
      {
        text: yajamanaName ? `${yajamanaName} शर्मा` : 'अमुकशर्मा',
        kind: yajamanaName ? 'yajamana' : 'unfilled',
      },
    ]);
    segments = applySegmentRule(segments, /अमुकगोत्रस्यामुकशर्मणो/g, () => [
      { text: `${gotra} गोत्रस्य `, kind: 'yajamana' },
      {
        text: yajamanaName ? `${yajamanaName} शर्मणो` : 'अमुकशर्मणो',
        kind: yajamanaName ? 'yajamana' : 'unfilled',
      },
    ]);
    segments = applySegmentRule(segments, /अमुकगोत्रस्यामुकशर्मणः/g, () => [
      { text: `${gotra} गोत्रस्य `, kind: 'yajamana' },
      {
        text: yajamanaName ? `${yajamanaName} शर्मणः` : 'अमुकशर्मणः',
        kind: yajamanaName ? 'yajamana' : 'unfilled',
      },
    ]);
    segments = applySegmentRule(segments, /अमुकगोत्रो(?!ऽ)/g, () => [
      { text: `${gotra}गोत्रो`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:\(अमुक\)\s*|अमुक)गोत्रस्य/g, () => [
      { text: `${gotra} गोत्रस्य`, kind: 'yajamana' },
    ]);
  }

  if (pravara) {
    segments = applySegmentRule(segments, /\(अमुक\)\s*प्रवरः[\s/]*प्रवरा/g, () => [
      { text: `${pravara} ${isFemale ? 'प्रवरा' : 'प्रवरः'}`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:\(अमुक\)\s*|अमुक)प्रवरः/g, () => [
      { text: `${pravara} प्रवरः`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:\(अमुक\)\s*|अमुक)प्रवरस्य/g, () => [
      { text: `${pravara} प्रवरस्य`, kind: 'yajamana' },
    ]);
  }

  if (veda) {
    segments = applySegmentRule(
      segments,
      /(?:\(अमुकवेद\.\.\.\s*शाखा\)|अमुकवेदस्य\s*शाखाध्यायी)/g,
      () => [{ text: veda, kind: 'yajamana' }]
    );
  }

  if (yajamanaName) {
    segments = applySegmentRule(
      segments,
      /(?:\(अमुक\s*नामा\/नाम्नी\)|\(अमुक\)\s*नामा\/नाम्नी)/g,
      () => [{ text: `${yajamanaName} ${isFemale ? 'नाम्नी' : 'नामा'}`, kind: 'yajamana' }]
    );
    segments = applySegmentRule(segments, /\(अमुक\)\s*नामाहं/g, () => [
      { text: `${yajamanaName} नामाहं`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(
      segments,
      /\(अमुक\)\s*शर्मा\/वर्मा\/गुप्तः\/नाम्नी/g,
      () => [{ text: `${yajamanaName} ${shortSuffix}`, kind: 'yajamana' }]
    );
    segments = applySegmentRule(
      segments,
      /(?:\(अमुक\)\s*|अमुक)शर्मा\s*\(वर्मा\/गुप्तो?\)\s*अहं/g,
      () => [{ text: `${yajamanaName} ${shortSuffix}`, kind: 'yajamana' }]
    );
    segments = applySegmentRule(segments, /ममामुकशर्मणः/g, () => [
      { text: 'मम ', kind: 'base' },
      { text: `${yajamanaName} शर्मणः`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:अमुकशर्माहं|अमुकशर्मा\s+अहं)/g, () => [
      { text: `${yajamanaName} ${shortSuffix}`, kind: 'yajamana' },
    ]);
    segments = applySegmentRule(segments, /(?:\(अमुक\)\s*|अमुक)शर्मणः/g, () => [
      { text: `${yajamanaName} शर्मणः`, kind: 'yajamana' },
    ]);
  }

  // 4. Mark any remaining custom blank placeholders as 'unfilled' so priests spot them too
  segments = applySegmentRule(
    segments,
    /(?:\(अमुक[^)]*\)|अमुक[अ-हा-ॿ]*)/g,
    (m) => [{ text: m, kind: 'unfilled' }]
  );

  return segments;
}

export function resolveLiveSankalpaBlockText(
  text: string,
  panchang: PanchangDetail,
  profile?: Partial<SankalpaInput>,
  location?: LocationConfig
): string {
  return resolveLiveSankalpaBlockSegments(text, panchang, profile, location)
    .map((s) => s.text)
    .join('');
}
