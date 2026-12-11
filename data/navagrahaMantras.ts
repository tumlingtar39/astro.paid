export type GrahaMantraId =
  | 'sun'
  | 'moon'
  | 'mars'
  | 'mercury'
  | 'jupiter'
  | 'venus'
  | 'saturn'
  | 'rahu'
  | 'ketu';

export type JapaCountMode = 'mool' | 'kaliyuga';

export interface NavagrahaMantraSpec {
  id: GrahaMantraId;
  symbol: string;
  nameNe: string;
  nameEn: string;
  lordDayNe: string;
  bestTimeNe: string;
  directionNe: string;
  colorNe: string;
  gemstoneNe: string;
  danaNe: string;
  tantrikMantra: string;
  beejLaghupadMantra: string;
  vaidikMantra: string;
  pauranikMantra: string;
  japaCountMool: number;
  japaCountKaliyuga: number;
  altNoteNe?: string;
}

export interface JapaPlanCalculation {
  grahaId: GrahaMantraId;
  mode: JapaCountMode;
  targetJapa: number;
  totalMalas: number;
  havanCount: number;
  tarpanCount: number;
  marjanCount: number;
  brahminBhojanCount: number;
  days: number;
  dailyJapa: number;
  dailyMalas: number;
}

export const NAVAGRAHA_MANTRAS: NavagrahaMantraSpec[] = [
  {
    id: 'sun',
    symbol: '☀️',
    nameNe: 'सूर्य (रवि)',
    nameEn: 'Sun (Surya)',
    lordDayNe: 'आइतबार',
    bestTimeNe: 'प्रातः सूर्योदय बेला (बिहान)',
    directionNe: 'पूर्व दिशा',
    colorNe: 'रातो / तामा रङ',
    gemstoneNe: 'माणिक्य (Ruby)',
    danaNe: 'गहुँ, गुड (सक्खर), तामाको भाँडो, रातो वस्त्र, रातो फूल',
    tantrikMantra: 'ॐ घृणीं सूर्याय नमः॥',
    beejLaghupadMantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः॥',
    vaidikMantra:
      'ॐ आ कृष्णेन रजसा वर्तमानो निवेशयन्नमृतं मर्त्यं च। हिरण्ययेन सविता रथेना देवो याति भुवना विपश्यन्॥',
    pauranikMantra:
      'जपाकुसुम संकाशं काश्यपेयं महाद्युतिम्। तमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम्॥',
    japaCountMool: 7000,
    japaCountKaliyuga: 28000,
  },
  {
    id: 'moon',
    symbol: '🌕',
    nameNe: 'चन्द्रमा (सोम)',
    nameEn: 'Moon (Chandra)',
    lordDayNe: 'सोमबार',
    bestTimeNe: 'साँझ / प्रदोष वा प्रातःकाल',
    directionNe: 'वायव्य दिशा',
    colorNe: 'सेतो / दुधिलो',
    gemstoneNe: 'मोती (Pearl)',
    danaNe: 'चामल, दूध, दही, सेतो वस्त्र, चाँदी, शङ्ख',
    tantrikMantra: 'ॐ सों सोमाय नमः॥',
    beejLaghupadMantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः॥',
    vaidikMantra:
      'ॐ इमं देवा असपत्नं सुवध्वं महते क्षत्राय महते ज्यैष्ठ्याय महते जानराज्यायेन्द्रस्येन्द्रियाय। इमममुष्य पुत्रममुष्यै पुत्रमस्यै विश एष वोऽमी राजा सोमोऽस्माकं ब्राह्मणानां राजा॥',
    pauranikMantra:
      'दधिशङ्खतुषाराभं क्षीरोदार्णवसम्भवम्। नमामि शशिनं सोमं शम्भोर्मुकुटभूषणम्॥',
    japaCountMool: 11000,
    japaCountKaliyuga: 44000,
  },
  {
    id: 'mars',
    symbol: '🔴',
    nameNe: 'मङ्गल (भौम)',
    nameEn: 'Mars (Mangal)',
    lordDayNe: 'मङ्गलबार',
    bestTimeNe: 'प्रातः सूर्योदयपछि / मध्याह्न पूर्व',
    directionNe: 'दक्षिण दिशा',
    colorNe: 'गाढा रातो / सिन्दूरे',
    gemstoneNe: 'मुगा (Red Coral)',
    danaNe: 'मसुरो दाल, रातो वस्त्र, तामा, गुड, रातो चन्दन',
    tantrikMantra: 'ॐ अं अङ्गारकाय नमः॥',
    beejLaghupadMantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः॥',
    vaidikMantra:
      'ॐ अग्निर्मूर्धा दिवः ककुत्पतिः पृथिव्या अयम्। अपां रेतांसि जिन्वति॥',
    pauranikMantra:
      'धरणीगर्भसम्भूतं विद्युत्कान्तिसमप्रभम्। कुमारं शक्तिहस्तं तं मङ्गलं प्रणमाम्यहम्॥',
    japaCountMool: 10000,
    japaCountKaliyuga: 40000,
  },
  {
    id: 'mercury',
    symbol: '🟢',
    nameNe: 'बुध (सौम्य)',
    nameEn: 'Mercury (Budha)',
    lordDayNe: 'बुधबार',
    bestTimeNe: 'प्रातःकाल (सूर्योदयदेखि २ घण्टाभित्र)',
    directionNe: 'उत्तर दिशा',
    colorNe: 'हरियो',
    gemstoneNe: 'पन्ना (Emerald)',
    danaNe: 'हरियो मुङ दाल, हरियो वस्त्र, काँसको भाँडो, घिउ, तुलसी',
    tantrikMantra: 'ॐ बुं बुधाय नमः॥',
    beejLaghupadMantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः॥',
    vaidikMantra:
      'ॐ उद्बुध्यस्वाग्ने प्रति जागृहि त्वमिष्टापूर्ते सं सृजेथामयं च। अस्मिन्त्सधस्थे अध्युत्तरस्मिन् विश्वे देवा यजमानश्च सीदत॥',
    pauranikMantra:
      'प्रियङ्गुकलिकाश्यामं रूपेणाप्रतिमं बुधम्। सौम्यं सौम्यगुणोपेतं तं बुधं प्रणमाम्यहम्॥',
    japaCountMool: 9000,
    japaCountKaliyuga: 36000,
    altNoteNe: 'मतभेदमा कतिपय नेपाली पञ्चाङ्ग परम्परामा बुधको मूल जप १७,००० वा ९,००० मानिन्छ।',
  },
  {
    id: 'jupiter',
    symbol: '🪐',
    nameNe: 'बृहस्पति (गुरु)',
    nameEn: 'Jupiter (Guru)',
    lordDayNe: 'बिहीबार',
    bestTimeNe: 'प्रातः ब्रह्ममुहूर्त वा बिहान',
    directionNe: 'ईशान (उत्तर–पूर्व)',
    colorNe: 'पहेँलो / सुनौलो',
    gemstoneNe: 'पुष्पराज (Yellow Sapphire)',
    danaNe: 'चना दाल, बेसार, पहेँलो वस्त्र, सख्खर, धार्मिक पुस्तक, सुन',
    tantrikMantra: 'ॐ बृं बृहस्पतये नमः॥',
    beejLaghupadMantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः॥',
    vaidikMantra:
      'ॐ बृहस्पते अति यदर्यो अर्हाद् द्युमद्विभाति क्रतुमज्जनेषु। यद्दीदयच्छवस ऋतप्रजात तदस्मासु द्रविणं धेहि चित्रम्॥',
    pauranikMantra:
      'देवानाञ्च ऋषीणाञ्च गुरुं काञ्चनसन्निभम्। बुद्धिभूतं त्रिलोकेशं तं नमामि बृहस्पतिम्॥',
    japaCountMool: 19000,
    japaCountKaliyuga: 76000,
  },
  {
    id: 'venus',
    symbol: '⚪',
    nameNe: 'शुक्र (भार्गव)',
    nameEn: 'Venus (Shukra)',
    lordDayNe: 'शुक्रबार',
    bestTimeNe: 'प्रातः सूर्योदय बेला वा साँझ',
    directionNe: 'आग्नेय (दक्षिण–पूर्व)',
    colorNe: 'सेतो / चम्किलो',
    gemstoneNe: 'हीरा / ओपल (Diamond)',
    danaNe: 'सेतो चामल, चिनी, दही, घिउ, सेतो वस्त्र, सुगन्धित द्रव्य',
    tantrikMantra: 'ॐ शुं शुक्राय नमः॥',
    beejLaghupadMantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः॥',
    vaidikMantra:
      'ॐ अन्नात्परिस्त्रुतो रसं ब्रह्मणा व्यपिबत् क्षत्रं पयः सोमं प्रजापतिः। ऋतेन सत्यमिन्द्रियं विपानं शुक्रमन्धस इन्द्रस्येन्द्रियमिदं पयोऽमृतं मधु॥',
    pauranikMantra:
      'हिमकुन्दमृणालाभं दैत्यानां परमं गुरुम्। सर्वशास्त्रप्रवक्तारं भार्गवं प्रणमाम्यहम्॥',
    japaCountMool: 16000,
    japaCountKaliyuga: 64000,
  },
  {
    id: 'saturn',
    symbol: '⚫',
    nameNe: 'शनि (मन्द)',
    nameEn: 'Saturn (Shani)',
    lordDayNe: 'शनिबार',
    bestTimeNe: 'साँझ (सूर्यास्तपछि) वा प्रातःकाल',
    directionNe: 'पश्चिम दिशा',
    colorNe: 'कालो / गाढा निलो',
    gemstoneNe: 'नीलम (Blue Sapphire)',
    danaNe: 'कालो तिल, मास, तोरीको तेल, फलाम, कालो वस्त्र, छाता/जुत्ता',
    tantrikMantra: 'ॐ शं शनैश्चराय नमः॥',
    beejLaghupadMantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः॥',
    vaidikMantra:
      'ॐ शं नो देवीरभिष्टय आपो भवन्तु पीतये। शं योरभि स्रवन्तु नः॥',
    pauranikMantra:
      'नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम्। छायामार्तण्डसम्भूतं तं नमामि शनैश्चरम्॥',
    japaCountMool: 23000,
    japaCountKaliyuga: 92000,
  },
  {
    id: 'rahu',
    symbol: '☊',
    nameNe: 'राहु',
    nameEn: 'Rahu (North Node)',
    lordDayNe: 'शनिबार / बुधबार',
    bestTimeNe: 'रात्रि / सन्ध्याकाल (सूर्यास्तपछि)',
    directionNe: 'नैऋत्य (दक्षिण–पश्चिम)',
    colorNe: 'ध्वाँसे / गाढा खैरो',
    gemstoneNe: 'गोमेद (Hessonite)',
    danaNe: 'कालो मास, सप्तधान्य (सात थरी अन्न), कम्बल, नरिवल, कालो तिल',
    tantrikMantra: 'ॐ रां राहवे नमः॥',
    beejLaghupadMantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः॥',
    vaidikMantra:
      'ॐ कया नश्चित्र आ भुवदूती सदावृधः सखा। कया शचिष्ठया वृता॥',
    pauranikMantra:
      'अर्धकायं महावीर्यं चन्द्रादित्यविमर्दनम्। सिंहिकागर्भसम्भूतं तं राहुं प्रणमाम्यहम्॥',
    japaCountMool: 18000,
    japaCountKaliyuga: 72000,
  },
  {
    id: 'ketu',
    symbol: '☋',
    nameNe: 'केतु',
    nameEn: 'Ketu (South Node)',
    lordDayNe: 'मङ्गलबार / बिहीबार',
    bestTimeNe: 'रात्रि / ब्रह्ममुहूर्त',
    directionNe: 'वायव्य / ईशान',
    colorNe: 'धूम्र / चित्रविचित्र',
    gemstoneNe: 'लहसुनिया (Cat’s Eye)',
    danaNe: 'सप्तधान्य, तिल, कम्बल, गहत, फलाम वा शस्त्र, पहेँलो–खैरो वस्त्र',
    tantrikMantra: 'ॐ कें केतवे नमः॥',
    beejLaghupadMantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः॥',
    vaidikMantra:
      'ॐ केतुं कृण्वन्नकेतवे पेशो मर्या अपेशसे। समुषद्भिरजायथाः॥',
    pauranikMantra:
      'पलाशपुष्पसंकाशं तारकाग्रहमस्तकम्। रौद्रं रौद्रात्मकं घोरं तं केतुं प्रणमाम्यहम्॥',
    japaCountMool: 17000,
    japaCountKaliyuga: 68000,
  },
];

export interface NavagrahaMandalaCell {
  grahaId: GrahaMantraId;
  row: 0 | 1 | 2;
  col: 0 | 1 | 2;
  directionNe: string;
  directionShortNe: string;
  directionEn: string;
  sanskritLocNe: string;
  yantraShapeNe: string;
  accentBgClass: string;
}

// Classical East-facing (पूर्वोन्मुख बेदी) 3x3 Navagraha Mandala Chart
// Top = पूर्व (पू. शुक्र), Left = उत्तर (उ. वृहस्पति), Right = दक्षिण (द. मंगल), Bottom = पश्चिम (प. शनि), Center = सूर्य
export const NAVAGRAHA_MANDALA_LAYOUT: NavagrahaMandalaCell[] = [
  {
    grahaId: 'mercury',
    row: 0,
    col: 0,
    directionNe: 'ईशान (उत्तर–पूर्व)',
    directionShortNe: 'ईशान',
    directionEn: 'NE',
    sanskritLocNe: 'ईशाने बुधः',
    yantraShapeNe: 'बाणाकार • हरियो',
    accentBgClass: 'border-emerald-500/70 bg-emerald-950/40',
  },
  {
    grahaId: 'venus',
    row: 0,
    col: 1,
    directionNe: 'पूर्व (पू.)',
    directionShortNe: 'पू.',
    directionEn: 'East',
    sanskritLocNe: 'पूर्वे शुक्रः',
    yantraShapeNe: 'षट्कोण • सेतो',
    accentBgClass: 'border-sky-300/70 bg-sky-950/40',
  },
  {
    grahaId: 'moon',
    row: 0,
    col: 2,
    directionNe: 'आग्नेय (दक्षिण–पूर्व)',
    directionShortNe: 'आग्नेय',
    directionEn: 'SE',
    sanskritLocNe: 'आग्नेये शशी (चन्द्रमा)',
    yantraShapeNe: 'अर्धचन्द्र • सेतो',
    accentBgClass: 'border-slate-300/70 bg-slate-800/50',
  },
  {
    grahaId: 'jupiter',
    row: 1,
    col: 0,
    directionNe: 'उत्तर (उ.)',
    directionShortNe: 'उ.',
    directionEn: 'North',
    sanskritLocNe: 'उत्तरे वृहस्पतिः',
    yantraShapeNe: 'आयताकार • पहेँलो',
    accentBgClass: 'border-yellow-500/70 bg-yellow-950/40',
  },
  {
    grahaId: 'sun',
    row: 1,
    col: 1,
    directionNe: 'मध्य (केन्द्र)',
    directionShortNe: 'मध्य',
    directionEn: 'Center',
    sanskritLocNe: 'मध्ये सूर्यः',
    yantraShapeNe: 'रश्मियुक्त वर्तुल • रातो',
    accentBgClass: 'border-orange-400/80 bg-gradient-to-br from-orange-950/70 via-amber-900/50 to-red-950/70',
  },
  {
    grahaId: 'mars',
    row: 1,
    col: 2,
    directionNe: 'दक्षिण (द.)',
    directionShortNe: 'द.',
    directionEn: 'South',
    sanskritLocNe: 'दक्षिणे मङ्गलः',
    yantraShapeNe: 'त्रिकोण • रातो',
    accentBgClass: 'border-rose-500/70 bg-rose-950/40',
  },
  {
    grahaId: 'ketu',
    row: 2,
    col: 0,
    directionNe: 'वायव्य (उत्तर–पश्चिम)',
    directionShortNe: 'वायव्य',
    directionEn: 'NW',
    sanskritLocNe: 'वायव्ये केतुः',
    yantraShapeNe: 'ध्वजाकार • कालो',
    accentBgClass: 'border-slate-500/70 bg-slate-900/50',
  },
  {
    grahaId: 'saturn',
    row: 2,
    col: 1,
    directionNe: 'पश्चिम (प.)',
    directionShortNe: 'प.',
    directionEn: 'West',
    sanskritLocNe: 'पश्चिमे शनिः',
    yantraShapeNe: 'धनुषाकार • कालो',
    accentBgClass: 'border-indigo-400/70 bg-indigo-950/40',
  },
  {
    grahaId: 'rahu',
    row: 2,
    col: 2,
    directionNe: 'नैऋत्य (दक्षिण–पश्चिम)',
    directionShortNe: 'नैऋत्य',
    directionEn: 'SW',
    sanskritLocNe: 'नैऋत्ये राहुः',
    yantraShapeNe: 'शूर्पाकार • कालो',
    accentBgClass: 'border-zinc-500/70 bg-zinc-900/60',
  },
];

export const GENERAL_MAHAMANTRAS = [
  {
    id: 'gayatri',
    titleNe: 'गायत्री महामन्त्र (Gayatri Mahamantra)',
    mantra: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    japaNe: 'नित्य १०८ (एक माला) वा २४,००० अनुष्ठान',
    benefitNe: 'बुद्धि, तेज, विद्या, आत्मबल र सद्बुद्धि वृद्धिका लागि सर्वोत्तम वैदिक महामन्त्र।',
  },
  {
    id: 'mahamrityunjaya',
    titleNe: 'महामृत्युञ्जय मन्त्र (Maha Mrityunjaya)',
    mantra: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
    japaNe: 'नित्य १०८ जप / विशेष शान्तिका लागि सवा लाख (१,२५,०००) जप',
    benefitNe: 'आरोग्य लाभ, अकाल भय निवारण, दीर्घायु र मानसिक शान्तिका लागि।',
  },
  {
    id: 'navagraha_shanti',
    titleNe: 'नवग्रह शान्ति स्तोत्र मन्त्र (Navagraha Shanti)',
    mantra:
      'ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च। गुरुश्च शुक्रः शनि राहु केतवः सर्वे ग्रहाः शान्तिकरा भवन्तु॥',
    japaNe: 'नित्य ३, ११ वा १०८ पाठ',
    benefitNe: 'सबै नौ ग्रहहरूको अनिष्ट शमन र शुभ फल प्राप्तिका लागि दैनिक स्तुति।',
  },
];

export function calculateJapaPlan(
  grahaId: GrahaMantraId,
  mode: JapaCountMode = 'mool',
  days: number = 11
): JapaPlanCalculation {
  const spec = NAVAGRAHA_MANTRAS.find((g) => g.id === grahaId) || NAVAGRAHA_MANTRAS[0];
  const safeDays = Math.max(1, Math.min(365, Math.floor(days) || 1));
  const targetJapa = mode === 'kaliyuga' ? spec.japaCountKaliyuga : spec.japaCountMool;
  const totalMalas = Math.ceil(targetJapa / 108);
  const havanCount = Math.round(targetJapa * 0.1);
  const tarpanCount = Math.round(targetJapa * 0.01);
  const marjanCount = Math.max(1, Math.round(targetJapa * 0.001));
  const brahminBhojanCount = Math.max(1, Math.round(targetJapa * 0.0001));
  const dailyJapa = Math.ceil(targetJapa / safeDays);
  const dailyMalas = Math.ceil(dailyJapa / 108);

  return {
    grahaId: spec.id,
    mode,
    targetJapa,
    totalMalas,
    havanCount,
    tarpanCount,
    marjanCount,
    brahminBhojanCount,
    days: safeDays,
    dailyJapa,
    dailyMalas,
  };
}

export function getNavagrahaMantraByNameNe(nameNe: string): NavagrahaMantraSpec {
  const clean = (nameNe || '').trim();
  if (clean.includes('चन्द्र')) return NAVAGRAHA_MANTRAS[1];
  if (clean.includes('मङ्गल') || clean.includes('मंगल')) return NAVAGRAHA_MANTRAS[2];
  if (clean.includes('बुध')) return NAVAGRAHA_MANTRAS[3];
  if (clean.includes('बृहस्पति') || clean.includes('गुरु')) return NAVAGRAHA_MANTRAS[4];
  if (clean.includes('शुक्र')) return NAVAGRAHA_MANTRAS[5];
  if (clean.includes('शनि')) return NAVAGRAHA_MANTRAS[6];
  if (clean.includes('राहु')) return NAVAGRAHA_MANTRAS[7];
  if (clean.includes('केतु')) return NAVAGRAHA_MANTRAS[8];
  return NAVAGRAHA_MANTRAS[0];
}

// ============================================================================
// ASHTA YOGINI MANTRAS & DASHA SHANTI VIDHI (अष्ट योगिनी मन्त्र र दशा जप विधान)
// ============================================================================

export type YoginiId =
  | 'mangala'
  | 'pingala'
  | 'dhanya'
  | 'bhramari'
  | 'bhadrika'
  | 'ulka'
  | 'siddha'
  | 'sankata'
  | 'vikata';

export interface YoginiMantraSpec {
  id: YoginiId;
  order: number;
  shortCodeNe: string;
  symbol: string;
  nameNe: string;
  nameEn: string;
  rulerNe: string;
  rulerEn: string;
  years: number;
  natureNe: 'अति शुभ' | 'शुभ' | 'मध्यम / संवेदनशील' | 'अशुभ / कष्टनिवारक' | 'विशेष तान्त्रिक';
  isAuspicious: boolean;
  deityNe: string;
  dayNe: string;
  directionNe: string;
  beejMantra: string;
  tantrikSadhanaMantra: string;
  dhyanaShloka: string;
  japaCountMool: number;
  japaCountKaliyuga: number;
  danaRemedyNe: string;
  phalSummaryNe: string;
}

export interface YoginiJapaPlanCalculation {
  yoginiId: YoginiId;
  mode: JapaCountMode;
  targetJapa: number;
  totalMalas: number;
  havanCount: number;
  tarpanCount: number;
  marjanCount: number;
  days: number;
  dailyJapa: number;
  dailyMalas: number;
}

export const YOGINI_MANTRAS: YoginiMantraSpec[] = [
  {
    id: 'mangala',
    order: 1,
    shortCodeNe: 'मं.',
    symbol: '🌙',
    nameNe: 'मङ्गला योगिनी',
    nameEn: 'Mangala Yogini',
    rulerNe: 'चन्द्रमा',
    rulerEn: 'Moon',
    years: 1,
    natureNe: 'अति शुभ',
    isAuspicious: true,
    deityNe: 'श्री मङ्गलागौरी / ललिता देवी',
    dayNe: 'सोमबार / मङ्गलबार',
    directionNe: 'ईशान / पूर्व',
    beejMantra: 'ॐ ह्रीं मंगले मंगलायै स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ नमो भगवति मङ्गले मङ्गलं देहि मे स्वाहा॥',
    dhyanaShloka:
      'मङ्गला मङ्गलं दद्यात् सर्वकार्येषु सर्वदा। चन्द्ररूपा महाभागा सौम्या शान्तिप्रदायिनी॥',
    japaCountMool: 1000,
    japaCountKaliyuga: 4000,
    danaRemedyNe: 'सेतो चामल, दूध, सेतो वस्त्र, मिश्री र सोमवार भगवान शिव/माता पार्वतीको पूजा।',
    phalSummaryNe: 'मनोरथ सिद्धि, सुख–शान्ति, धर्मकर्म, शुभ समाचार र पारिवारिक माङ्गलिक कार्य।',
  },
  {
    id: 'pingala',
    order: 2,
    shortCodeNe: 'पिं.',
    symbol: '☀️',
    nameNe: 'पिङ्गला योगिनी',
    nameEn: 'Pingala Yogini',
    rulerNe: 'सूर्य',
    rulerEn: 'Sun',
    years: 2,
    natureNe: 'मध्यम / संवेदनशील',
    isAuspicious: false,
    deityNe: 'श्री पिङ्गला देवी / सूर्यशक्ति',
    dayNe: 'आइतबार',
    directionNe: 'पूर्व दिशा',
    beejMantra: 'ॐ ग्लौं पिंगले वैरिकारिणि प्रसीद फट् स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ ह्रीं पिङ्गले ह्रीं नमः॥',
    dhyanaShloka:
      'पिङ्गला पिङ्गलाक्षी च सूर्यरूपा प्रतापिनी। तेजस्विनी महादेवी सर्वदुःखविनाशिनी॥',
    japaCountMool: 2000,
    japaCountKaliyuga: 8000,
    danaRemedyNe: 'गहुँ, गुड (सख्खर), तामाको भाँडो, रातो फूल र आइतबार सूर्योदयमा अर्घ्य।',
    phalSummaryNe: 'शत्रु/वैरी बाधा, पित्त/तातो रोग, क्रोध वा स्थान परिवर्तनबाट शान्ति र आत्मतेज प्राप्ति।',
  },
  {
    id: 'dhanya',
    order: 3,
    shortCodeNe: 'धा.',
    symbol: '🌾',
    nameNe: 'धान्या योगिनी',
    nameEn: 'Dhanya Yogini',
    rulerNe: 'बृहस्पति (गुरु)',
    rulerEn: 'Jupiter',
    years: 3,
    natureNe: 'अति शुभ',
    isAuspicious: true,
    deityNe: 'श्री धान्यलक्ष्मी / महालक्ष्मी',
    dayNe: 'बिहीबार',
    directionNe: 'ईशान (उत्तर–पूर्व)',
    beejMantra: 'ॐ श्रींधनदे धान्यै स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ ह्रीं धान्ये श्रीं नमः॥',
    dhyanaShloka:
      'धान्या धान्यप्रदा नित्यं गुरुरूपा धनदायिनी। सर्वैश्वर्यकरी देवी प्रसीद परमेश्वरी॥',
    japaCountMool: 3000,
    japaCountKaliyuga: 12000,
    danaRemedyNe: 'पहेँलो वस्त्र, चना दाल, बेसार, सख्खर, र बिहीबार गुरु तथा श्रीलक्ष्मीनारायण पूजन।',
    phalSummaryNe: 'धन–धान्य, सन्तान सुख, व्यापार–व्यवसाय वृद्धि, विद्या र उच्च पद प्रतिष्ठा।',
  },
  {
    id: 'bhramari',
    order: 4,
    shortCodeNe: 'भ्रा.',
    symbol: '🔥',
    nameNe: 'भ्रामरी योगिनी',
    nameEn: 'Bhramari Yogini',
    rulerNe: 'मङ्गल',
    rulerEn: 'Mars',
    years: 4,
    natureNe: 'अशुभ / कष्टनिवारक',
    isAuspicious: false,
    deityNe: 'श्री भ्रामरी देवी (माँ दुर्गा)',
    dayNe: 'मङ्गलबार',
    directionNe: 'दक्षिण दिशा',
    beejMantra: 'ॐ भ्रामरि जगतामधीश्वरि भ्रामरि क्लीं स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ क्लीं भ्रामर्यै नमः॥',
    dhyanaShloka:
      'भ्रामरी भ्रमनाशाय महाबलपराक्रमा। भौमरूपा जगन्माता रक्ष रक्ष सुरेश्वरी॥',
    japaCountMool: 4000,
    japaCountKaliyuga: 16000,
    danaRemedyNe: 'मसुरो दाल, रातो वस्त्र, रातो चन्दन, गुड, र मङ्गलबार देवी दुर्गा एवं हनुमान आराधना।',
    phalSummaryNe: 'अनावश्यक भ्रम, यात्रा कष्ट र मन चञ्चलता निवारण; शत्रु बाधा र ऋणबाट मुक्ति।',
  },
  {
    id: 'bhadrika',
    order: 5,
    shortCodeNe: 'भ.',
    symbol: '🌿',
    nameNe: 'भद्रिका योगिनी',
    nameEn: 'Bhadrika Yogini',
    rulerNe: 'बुध',
    rulerEn: 'Mercury',
    years: 5,
    natureNe: 'शुभ',
    isAuspicious: true,
    deityNe: 'श्री भद्रकाली / विद्यादायिनी',
    dayNe: 'बुधबार',
    directionNe: 'उत्तर दिशा',
    beejMantra: 'ॐ भद्रिके भद्रं देहि अभद्रं नाशय स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ ऐं ह्रीं भद्रिकायै नमः॥',
    dhyanaShloka:
      'भद्रिका भद्रदा नित्यं बुधरूपा शुभावहा। विद्याबुद्धिप्रदा देवी कल्याणं कुरु मे सदा॥',
    japaCountMool: 5000,
    japaCountKaliyuga: 20000,
    danaRemedyNe: 'हरियो मुङ दाल, हरियो वस्त्र, घिउ, तुलसी र बुधबार श्रीगणेश तथा विष्णु पूजन।',
    phalSummaryNe: 'कल्याण, अभद्र नाश, वाणीसिद्धि, बौद्धिक कार्य, मित्र–लाभ एवं कार्यक्षेत्रमा उन्नति।',
  },
  {
    id: 'ulka',
    order: 6,
    shortCodeNe: 'उ.',
    symbol: '🪐',
    nameNe: 'उल्का योगिनी',
    nameEn: 'Ulka Yogini',
    rulerNe: 'शनि',
    rulerEn: 'Saturn',
    years: 6,
    natureNe: 'अशुभ / कष्टनिवारक',
    isAuspicious: false,
    deityNe: 'श्री उल्कामुखी / महाकाली',
    dayNe: 'शनिबार',
    directionNe: 'पश्चिम दिशा',
    beejMantra: 'ॐ उल्के मम रोगं नाशय जृम्भय स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ ह्रीं हुं उल्कायै नमः॥',
    dhyanaShloka:
      'उल्का शान्तिकरी नित्यं शनिरूपा भयङ्करी। अनिष्टनाशिनी देवी प्रसन्ना भव सर्वदा॥',
    japaCountMool: 6000,
    japaCountKaliyuga: 24000,
    danaRemedyNe: 'कालो तिल, मास, तोरीको तेल, फलाम, कालो वस्त्र र शनिबार पीपलमा दीप प्रज्वलन।',
    phalSummaryNe: 'रोग–बाधा, आकस्मिक हानि, कष्ट र कलहको शमन; धैर्य र संघर्षपछि सफलता।',
  },
  {
    id: 'siddha',
    order: 7,
    shortCodeNe: 'सि.',
    symbol: '✨',
    nameNe: 'सिद्धा योगिनी',
    nameEn: 'Siddha Yogini',
    rulerNe: 'शुक्र',
    rulerEn: 'Venus',
    years: 7,
    natureNe: 'अति शुभ',
    isAuspicious: true,
    deityNe: 'श्री सिद्धेश्वरी / महात्रिपुरसुन्दरी',
    dayNe: 'शुक्रबार',
    directionNe: 'आग्नेय (दक्षिण–पूर्व)',
    beejMantra: 'ॐ ह्रीं सिद्धे मे सर्वमानसं साधय स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ श्रीं ह्रीं सिद्धायै नमः॥',
    dhyanaShloka:
      'सिद्धा सिद्धिप्रदा नित्यं शुक्रमन्त्रस्वरूपिणी। सौभाग्यसम्पदं दद्यात् सर्वसिद्धिप्रदायिनी॥',
    japaCountMool: 7000,
    japaCountKaliyuga: 28000,
    danaRemedyNe: 'सेतो चामल, चिनी, दही, घिउ, सेतो वस्त्र र शुक्रबार श्रीसूक्त वा कनकधारा स्तोत्र पाठ।',
    phalSummaryNe: 'सर्वमानस/मनोरथ सिद्धि, वैभव, वाहन–भवन सुख, कला–प्रतिभा र सौभाग्य वृद्धि।',
  },
  {
    id: 'sankata',
    order: 8,
    shortCodeNe: 'सं.',
    symbol: '🔱',
    nameNe: 'सङ्कटा योगिनी',
    nameEn: 'Sankata Yogini',
    rulerNe: 'राहु',
    rulerEn: 'Rahu',
    years: 8,
    natureNe: 'अशुभ / कष्टनिवारक',
    isAuspicious: false,
    deityNe: 'श्री सङ्कटनाशिनी चामुण्डा / छिन्नमस्ता',
    dayNe: 'शनिबार / बुधबार',
    directionNe: 'नैऋत्य (दक्षिण–पश्चिम)',
    beejMantra: 'ॐ ह्रीं संकटे मम रोगं नाशय स्वाहा ।',
    tantrikSadhanaMantra: 'ॐ ह्रीं फट् सङ्कटायै नमः॥',
    dhyanaShloka:
      'सङ्कटा सङ्कटं हन्ति राहुरूपा भयापहा। शरणागतदीनार्तपरित्राणपरायणे नमः॥',
    japaCountMool: 8000,
    japaCountKaliyuga: 32000,
    danaRemedyNe: 'सप्तधान्य, कालो मास, कम्बल, नरिवल, तिल र श्रीदुर्गा सप्तशती वा महामृत्युञ्जय पाठ।',
    phalSummaryNe: 'ठूला सङ्कट, रोग–शोक, अज्ञात भय र आकस्मिक बाधा निवारण; अटल रक्षा कवच।',
  },
  {
    id: 'vikata',
    order: 9,
    shortCodeNe: 'वि.',
    symbol: '⚔️',
    nameNe: 'विकटा योगिनी',
    nameEn: 'Vikata Yogini',
    rulerNe: 'केतु / महाशक्ति',
    rulerEn: 'Ketu / Shakti',
    years: 0,
    natureNe: 'विशेष तान्त्रिक',
    isAuspicious: false,
    deityNe: 'श्री विकटा देवी / वीरपालिका शक्ति',
    dayNe: 'मङ्गलबार / शनिबार',
    directionNe: 'वायव्य / ईशान',
    beejMantra: 'ॐ नमो भगवति विकटे वीरपालिके प्रसीद, प्रसीद ।',
    tantrikSadhanaMantra: 'ॐ ह्रीं विकटे महाशक्ति प्रसीद प्रसीद स्वाहा॥',
    dhyanaShloka:
      'विकटा वीरवरदा रक्ष रक्ष महाबले। सर्वविघ्नहरा नित्यं भक्तानामभयङ्करी॥',
    japaCountMool: 9000,
    japaCountKaliyuga: 36000,
    danaRemedyNe: 'सप्तधान्य, कालो तिल, कम्बल, रातो–पहेँलो फूल र चण्डी/देवी कवच पाठ।',
    phalSummaryNe: 'नवम विशेष तान्त्रिक योगिनी — अरिष्ट निवारण, वीरत्व, शत्रु र गुप्त बाधाबाट रक्षा।',
  },
];

export function calculateYoginiJapaPlan(
  yoginiId: YoginiId,
  mode: JapaCountMode = 'mool',
  days: number = 11
): YoginiJapaPlanCalculation {
  const spec = YOGINI_MANTRAS.find((y) => y.id === yoginiId) || YOGINI_MANTRAS[0];
  const safeDays = Math.max(1, Math.min(365, Math.floor(days) || 1));
  const targetJapa = mode === 'kaliyuga' ? spec.japaCountKaliyuga : spec.japaCountMool;
  const totalMalas = Math.ceil(targetJapa / 108);
  const havanCount = Math.round(targetJapa * 0.1);
  const tarpanCount = Math.round(targetJapa * 0.01);
  const marjanCount = Math.max(1, Math.round(targetJapa * 0.001));
  const dailyJapa = Math.ceil(targetJapa / safeDays);
  const dailyMalas = Math.ceil(dailyJapa / 108);

  return {
    yoginiId: spec.id,
    mode,
    targetJapa,
    totalMalas,
    havanCount,
    tarpanCount,
    marjanCount,
    days: safeDays,
    dailyJapa,
    dailyMalas,
  };
}

export function getYoginiMantraByNameNe(nameNe: string): YoginiMantraSpec {
  const clean = (nameNe || '').trim();
  if (clean.includes('पिङ्ग') || clean.includes('पिंग')) return YOGINI_MANTRAS[1];
  if (clean.includes('धान्य')) return YOGINI_MANTRAS[2];
  if (clean.includes('भ्रामर')) return YOGINI_MANTRAS[3];
  if (clean.includes('भद्रिक')) return YOGINI_MANTRAS[4];
  if (clean.includes('उल्क')) return YOGINI_MANTRAS[5];
  if (clean.includes('सिद्ध')) return YOGINI_MANTRAS[6];
  if (clean.includes('सङ्कट') || clean.includes('संकट')) return YOGINI_MANTRAS[7];
  if (clean.includes('विकट')) return YOGINI_MANTRAS[8];
  return YOGINI_MANTRAS[0];
}
