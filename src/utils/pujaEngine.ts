// Pure Vedic Puja & Agnisthapana / Panchagavya Nirmana, Rudri & Durga Saptashati Engine
import type { AgnisthapanaBlock, AgnisthapanaChapter } from '../data/agnisthapanaData';
export type { AgnisthapanaBlock, AgnisthapanaChapter };

export type PujaSubMenu =
  | 'agnisthapana'
  | 'rudri'
  | 'saptashati'
  | 'saptahMandap'
  | 'bhagavadGita'
  | 'navagrahaPuja'
  | 'janmotsavaVidhi'
  | 'shilanyasVidhi'
  | 'vastuShanti'
  | 'nagaPuja'
  | 'shantikadhyaya'
  | 'vivahPaddhati'
  | 'mandalChakra'
  | 'hinduVivahDarpan'
  | 'bhagavataMahapurana'
  | 'deviBhagavata'
  | 'hinduDharmaVigyana';

export type PanchagavyaUnit = 'masha' | 'ml' | 'spoon';

export interface PanchagavyaIngredient {
  id: 'gomutra' | 'gomaya' | 'dugdha' | 'dadhi' | 'ghrita' | 'kushodaka';
  sectionNumber: string;
  nameNe: string;
  sanskritName: string;
  cowColorNe: string;
  cowColorSanskrit: string;
  ratioParts: number;
  presidingDeityNe: string;
  deityBadgeColor: string;
  vedicRef: string;
  vedicMantra: string;
  pauranikMantra: string;
  closingDirective: string;
  secondaryVedicRef?: string;
  secondaryVedicMantra?: string;
}

export interface CalculatedPanchagavyaRow {
  ingredient: PanchagavyaIngredient;
  ratioParts: number;
  calculatedAmount: number;
  unitLabelNe: string;
}

export interface KarmapatraStep {
  id: string;
  headingNe: string;
  directiveNe?: string;
  mantras: string[];
  closingDirectiveNe?: string;
}

export const PANCHAGAVYA_SCRIPTURAL_VERSES = {
  parashara: 'गोमूत्रं गोमयं क्षीरं दधि सर्पिः कुशोदकम् । (पाराशर)',
  skandaColors: 'ताम्रारुणश्वेतकृष्णनीलानामाहरेद् गवाम् । (वीरमित्रोदय- स्कन्दपुराण)',
  nrisimhaOrder: 'अष्ट षोडश अर्कांशा दश अष्ट क्रमेण च । (नृसिंह)\n(मात्राको क्रम: ८, १६, १२, १०, ८)',
  yajnavalkyaQuantities:
    'गोमूत्रं माषकास्त्वष्टौ गोमयस्य तु षोडश ॥\nक्षीरस्य द्वादश प्रोक्ता दध्नस्तु दश कीर्तिताः ॥\nगोमूत्रवद् घृतस्येष्टस्तदर्धन्तु कुशोदकम् ॥\n(याज्ञवल्क्यस्मृति ३/३१४ मिताक्षराटीका) ।',
  skandaMixingRule:
    'गायत्र्या, गन्धद्वारां च आप्यायदधिक्रावणः, तेजोऽसिशुक्रमन्त्रैश्च पञ्चगव्यमकारयेत् ॥ (स्कन्द)',
  prashanaSelfInstruction: "दश पटक गायत्री जपेर 'ॐ' भन्दै पञ्चगव्य प्राशन गर्ने।",
  prashanaOtherMantra:
    'ॐ यत्त्वगस्थिगतं पापं देहे तिष्ठति मामके ।\nप्राशनात्पञ्चगव्यस्य दहत्वग्निरिवेन्धनम् ।।\nइत्यनेन प्राशयेत् ।',
  phalashrutiVerse:
    'यत्वगस्थिगतं पापं, देहे तिष्ठति मामके ।\nप्राशनात्पञ्चगव्यस्य दहत्यग्निरिवेन्धनम् ।।',
  phalashrutiSummaryNe:
    'यसरी तयार गरिएको पञ्चगव्यलाई ‘यत् त्वगस्थिगतं पापं०’ मन्त्रसहित तीन पटक पिएमा शरीरमा रहेका सबै पाप, ताप, रोग र वैरभाव नष्ट हुन्छन् ।',
  deityVerse:
    'गोमूत्रे वरूणो देवो हव्यवाहस्तु गोमये ।\nक्षीरे शशिधरो देवो वायुर्दध्नि समाश्रितः।।\nभानुः सर्पिषि संदिष्टो कुशे ब्रह्मादि देवता ।\nजले साक्षाद्धरिः संस्थः पवित्रं तेन नित्यशः।।\n॥ इति पञ्चगव्यनिर्माणम् ॥',
};

export const PANCHAGAVYA_INGREDIENTS: PanchagavyaIngredient[] = [
  {
    id: 'gomutra',
    sectionNumber: '२.१',
    nameNe: 'गोमूत्र',
    sanskritName: 'गोमूत्रम्',
    cowColorNe: 'तामाको वर्ण भएको गाईको',
    cowColorSanskrit: 'ताम्रवर्ण गवाम्',
    ratioParts: 8,
    presidingDeityNe: 'वरुण देव (गोमूत्रे वरुणो देवो)',
    deityBadgeColor: 'amber',
    vedicRef: 'शु.३/३५, २२/९, ३०/२ (गायत्री मन्त्र)',
    vedicMantra:
      'ॐ तत्सवितुर्व्वरेण्ण्यम्भर्ग्गो देवस्य धीमहि।\nधियो यो नः प्रचोदयात् ॥ (शु.३/३५, २२/९, ३०/२)',
    pauranikMantra:
      'ॐ गोमूत्रं सर्वपापघ्नं पवित्रं रोगनाशनम् ।\nसर्वतीर्थनिभं पुण्यं सर्वकर्मसु पावनम् ।।',
    closingDirective: 'इति मन्त्रेण गोमूत्रं क्षिपेत् ।',
  },
  {
    id: 'gomaya',
    sectionNumber: '२.२',
    nameNe: 'गोबर (गोमय)',
    sanskritName: 'गोमयम्',
    cowColorNe: 'रातो गाईको',
    cowColorSanskrit: 'अरुणवर्ण गवाम्',
    ratioParts: 16,
    presidingDeityNe: 'हव्यवाह / अग्नि देव (हव्यवाहस्तु गोमये)',
    deityBadgeColor: 'rose',
    vedicRef: 'गन्धद्वारां मन्त्र',
    vedicMantra:
      'ॐ गन्धद्वारान्दुराधर्षानित्यपुष्टाङ्करीषिणीम् ।\nईश्वरीं सर्वभूतानां तामिहोपह्वये श्रियम् ॥',
    pauranikMantra:
      'ॐ गोशकृद्गंधवद्यच्च शुद्धिकृत्सर्वदोषह्रत् ।\nपुष्टिकृत्तुष्टिकृन्नित्यं परमं मंगलं स्मृतं ।।',
    closingDirective: 'इति मन्त्रेण गोमयं क्षिपेत्।',
  },
  {
    id: 'dugdha',
    sectionNumber: '२.३',
    nameNe: 'दूध (क्षीर)',
    sanskritName: 'क्षीरम् / दुग्धम्',
    cowColorNe: 'सेतो गाईको',
    cowColorSanskrit: 'श्वेतवर्ण गवाम्',
    ratioParts: 12,
    presidingDeityNe: 'शशिधर / चन्द्र देव (क्षीरे शशिधरो देवो)',
    deityBadgeColor: 'sky',
    vedicRef: 'शु.१२/११२',
    vedicMantra:
      'ॐ आप्प्यायस्व समेतु ते विश्श्वतः सोम वृष्ण्ण्यम्।\nभवा वाजस्य सङ्गथे ॥ (शु.१२/११२)',
    pauranikMantra:
      'ॐ कामधेनुसमुद्भूतं वत्सोच्छिष्टं शुभं शुचि।\nसर्वदेवप्रियं दुग्धं यस्माद्दध्याज्यसंभवः ।।',
    closingDirective: 'इति मन्त्रेण दुग्धं क्षिपेत् ।',
  },
  {
    id: 'dadhi',
    sectionNumber: '२.४',
    nameNe: 'दही (दधि)',
    sanskritName: 'दधि',
    cowColorNe: 'कालो गाईको',
    cowColorSanskrit: 'कृष्णवर्ण गवाम्',
    ratioParts: 10,
    presidingDeityNe: 'वायु देव (वायुर्दध्नि समाश्रितः)',
    deityBadgeColor: 'indigo',
    vedicRef: 'शु.२३/३२',
    vedicMantra:
      'ॐ दधिक्राव्ण्णोऽअकारिषञ्जिष्ण्णोरश्श्वस्य बाजिनः।\nसुरभि नो मुखा करत्र णऽआयूषि तारिषत् ॥ (शु.२३/३२)',
    pauranikMantra:
      'चंद्रमंडलसंकाशं पयः फेननिभं शुचि ।\nक्षीरतक्रसमायोगसंभूतं यद्दधि स्मृतम् ।।',
    closingDirective: 'इति मन्त्रेण दधि क्षिपेत् ।',
  },
  {
    id: 'ghrita',
    sectionNumber: '२.५',
    nameNe: 'घ्यु (आज्य / सर्पि)',
    sanskritName: 'घृतम् / सर्पिः',
    cowColorNe: 'नीलो गाईको',
    cowColorSanskrit: 'नीलवर्ण गवाम्',
    ratioParts: 8,
    presidingDeityNe: 'भानु / सूर्य देव (भानुः सर्पिषि संदिष्टो)',
    deityBadgeColor: 'orange',
    vedicRef: 'शु.१/३१',
    vedicMantra:
      'ॐ तेजोसि शुक्क्रमस्यमृतमसि धाम नामासि प्रियन्देवाना-\nमनाधृष्ट्टन्देवयजनमसि ॥ (शु.१/३१)',
    pauranikMantra:
      'ॐ आज्यं तेजः समुद्दिष्टं आज्यं पापहरंपरम्\nआज्यं सुराणामहारमाज्ये यज्ञाःप्रतिष्ठिताः ।।',
    closingDirective: 'इति मन्त्रेण अग्निं ध्यायन् घृतं क्षिपेत् ।',
  },
  {
    id: 'kushodaka',
    sectionNumber: '३.१',
    nameNe: 'कुशोदक र दूर्वाङ्कुर',
    sanskritName: 'कुशोदकं दूर्वाङ्कराणि च',
    cowColorNe: 'कुश जल र दूबो',
    cowColorSanskrit: 'दर्भजल तथा दूर्वा',
    ratioParts: 4,
    presidingDeityNe: 'कुशमा ब्रह्मादि देवता र जलमा साक्षाद् हरि',
    deityBadgeColor: 'emerald',
    vedicRef: 'शु.१/१० (कुश ग्रहण) र शु.१३/२० (दूर्वा)',
    vedicMantra:
      'ॐ देवस्य त्त्वा सवितुः प्रसवेऽश्श्विनोर्बाहुब्भ्याम्पूष्ण्णो हस्ताब्भ्याम् ।\nअग्ग्नये जुष्टङ्ग हृणाम्यग्नीषोमाभ्याञ्जुष्टङ्ग्रहणामि ॥ (शु.१/१०)',
    pauranikMantra:
      'ॐ विरिंचिना सहोत्पन्न परमेष्ठीनिसर्गज।\nनुद सर्वाणि पापानि दर्भ स्वस्तिकरो भव ।।',
    closingDirective: 'इति मन्त्रेण कुशोदकं प्रक्षिपेत् ।',
    secondaryVedicRef: 'शु.१३/२० (दूर्वाङ्कुर)',
    secondaryVedicMantra:
      'ॐ काण्डात्क्वाण्डायरोहन्ती परुषः परुषस्प्परि।\nएवा नो दूर्धे प्रतनु सहस्रेण शतेन च ॥ (शु.१३/२०)\nइति मन्त्रेण दूर्वाङ्कराणि प्रक्षिपेत् ।',
  },
];

export const PANCHAGAVYA_DEITIES_TABLE = [
  { component: 'गोमूत्र', verseFragment: 'गोमूत्रे वरूणो देवो', deity: 'श्री वरुण देव' },
  { component: 'गोबर (गोमय)', verseFragment: 'हव्यवाहस्तु गोमये', deity: 'हव्यवाह (श्री अग्नि देव)' },
  { component: 'दूध (क्षीर)', verseFragment: 'क्षीरे शशिधरो देवो', deity: 'शशिधर (श्री चन्द्र देव)' },
  { component: 'दही (दधि)', verseFragment: 'वायुर्दध्नि समाश्रितः', deity: 'श्री वायु देव' },
  { component: 'घ्यु (सर्पि)', verseFragment: 'भानुः सर्पिषि संदिष्टो', deity: 'भानु (श्री सूर्य देव)' },
  { component: 'कुश', verseFragment: 'कुशे ब्रह्मादि देवता', deity: 'श्री ब्रह्मादि देवता' },
  { component: 'जल', verseFragment: 'जले साक्षाद्धरिः संस्थः', deity: 'साक्षात् श्री हरि (विष्णु)' },
];

export const KARMAPATRA_PAVITRIKARANA_STEPS: KarmapatraStep[] = [
  {
    id: 'karmapatra_nirmana',
    headingNe: 'कर्म पात्र निर्माण',
    mantras: [
      'ॐ यद्देवा देवहेडनं देवासश्चकृमा व्वयम् ।\nअग्निर्मा तस्मादेनसो विश्वान्मुञ्चत्वँहसः ॥',
      'ॐ यदि दिवा यदि नक्तमेनाँसि चकृमा व्वयम् ।\nवायुर्मा तस्मादेनसो विश्वान्मुञ्चत्वँहसः ॥',
      'ॐ यदि जाग्रद्यदि स्वप्नऽएनाँसि चकृमा व्वयम् ।\nसूर्यो मा तस्मादेनसो विश्वान्मुञ्चत्वँहसः ॥',
    ],
  },
  {
    id: 'pavitram',
    headingNe: 'ततः पवित्रम् (पवित्र/कुश राख्ने)',
    directiveNe: 'अब कुशको पवित्र राख्ने।',
    mantras: [
      'ॐ पवित्रेस्त्थो वैष्ण्णव्यौ सवितुर्वः प्रसवऽउत्त्पुनाम्यच्छिद्रेण पवित्रेण सूर्य्यस्य रश्म्मिभिः ।\nतस्य ते पवित्रपते पवित्रपूतस्य यत्कामः पुने तच्छकेयम् ।।',
    ],
  },
  {
    id: 'jalam',
    headingNe: 'जलम् (जल राख्ने)',
    directiveNe: 'जल मिसाउने।',
    mantras: [
      'ॐ शन्नो देवीरभिष्टयऽआपो भवन्तु पीतये।\nशंयोरभिस्रवन्तु नः ।।',
    ],
  },
  {
    id: 'chandanam',
    headingNe: 'चन्दनम् (चन्दन राख्ने)',
    directiveNe: 'चन्दन राख्ने।',
    mantras: [
      'ॐ गन्धद्वारान्दुराधर्षानित्यपुष्टाङ्करीषिणीम् ।\nईश्वरीं सर्वभूतानां तामिहोपह्वये श्रियम् ॥',
    ],
  },
  {
    id: 'akshatan',
    headingNe: 'अक्षतान् (अक्षता राख्ने)',
    directiveNe: 'अक्षता (चामल) राख्ने।',
    mantras: [
      'ॐ अक्क्षन्नमीमदन्त ह्यव प्रियाऽअधूषत।\nअस्तोषत स्वभानवो विप्रा नविष्ट्या मती योजान्विन्द्र ते हरी ॥',
    ],
  },
  {
    id: 'yavan',
    headingNe: 'यवान् (जौ राख्ने)',
    directiveNe: 'जौ राख्ने।',
    mantras: [
      'ॐ यवोऽसि यवयास्मद्द्वेषो यवयारातीः ।\nदिवे त्वान्तरिक्षाय त्वा पृथिव्यै त्वा शुन्धन्ताँल्लोकाः पितृषदनाः पितृषदनमसि ॥',
    ],
  },
  {
    id: 'tilan',
    headingNe: 'तिलान् (तिल राख्ने)',
    directiveNe: 'तिल राख्ने।',
    mantras: [
      'ॐ तिलोऽसि सोमदेवत्यो गोसवो देवनिर्मितः ।\nप्रत्नमद्भिः पृक्तः स्वधया पितॄँल्लोकान् प्रीणाहि नः स्वाहा ॥',
    ],
  },
  {
    id: 'pushpani',
    headingNe: 'पुष्पाणि (फूल राख्ने)',
    directiveNe: 'फूलहरू राख्ने।',
    mantras: [
      'ॐ श्रीश्चते लक्ष्मीश्च पत्न्यावहोरात्रे पार्श्वे नक्षत्राणि रूपमश्विनौ व्यात्तम् ।\nइष्णन्निषाणामुम्मऽइषाण सर्वलोकम्मऽइषाण ॥',
    ],
  },
  {
    id: 'karmapatrodaka',
    headingNe: 'ततः कुशत्रयसहितं कर्मपात्रोदकमादाय (कुश सहित जल उठाउने)',
    directiveNe: 'त्यसपछि तीनवटा कुश (कुशत्रय) सहित कर्मपात्रमा भएको जल उठाउने।',
    mantras: [],
  },
  {
    id: 'pavitrikaranam',
    headingNe: 'पवित्रीकरणम् (शुद्धीकरण)',
    directiveNe: 'कर्मपात्रको जलले पूजाका सामग्री र स्वयंलाई सिञ्चन गरी शुद्धीकरण गर्ने।',
    mantras: [
      'ॐ अपवित्रः पवित्रो वा सर्वावस्थाङ्गतोऽपि वा ।\nयः स्मरेत् पुण्डरीकाक्षं स बाह्याभ्यन्तरः शुचिः ॥',
      'ॐ पुण्डरीकाक्षः पुनातु ।\nॐ पुण्डरीकाक्षः पुनातु ।\nॐ पुण्डरीकाक्षः पुनातु ॥',
    ],
    closingDirectiveNe: 'यसरी पूजा सामग्री र आफूलाई जलले सेचन गर्नुहोस्। पवित्री लगाउनुहोस्।',
  },
  {
    id: 'bhutapasaranam',
    headingNe: 'भूतापसारणम्',
    mantras: [],
  },
];

export interface SwastiVachanaBlock {
  id: string;
  subHeadingNe?: string;
  directiveNe?: string;
  mantras: string[];
  closingDirectiveNe?: string;
}

export const SWASTI_VACHANA_TITLE = 'स्वस्ति वाचन';
export const SWASTI_VACHANA_INTRO =
  'हातमा फूलअक्षता दूवो ईत्यादि लिएर स्वस्ति गर्ने क्रममा उच्चारण गरिने मन्त्रहरु ।';

export const SWASTI_VACHANA_BLOCKS: SwastiVachanaBlock[] = [
  {
    id: 'swasti_sukta',
    mantras: [
      'ॐ श्री गणेशाय नमः ॥',
      'आ नो भद्राः क्रतवो यन्तु विश्वतोऽदब्धासो अपरीतास उद्भिदः ।\nदेवा नो यथा सदमिद् वृधे असन्नप्रायुवो रक्षितारो दिवेदिवे ॥',
      'देवानां भद्रा सुमतिरृजूयतां देवानां रातिरभि नो नि वर्तताम् ।\nदेवानां सख्यमुप सेदिमा वयं देवा न आयुः प्रतिरन्तु जीवसे ॥',
      'तान्पूर्वया निविदा हूमहे वयं भगं मित्रमदितिं दक्षमस्रिधम् ।\nअर्यमणं वरुणं सोममश्विना सरस्वती नः सुभगा मयस्करत् ॥',
      'तन्नो वातो मयोभुवातु भेषजं तन्माता पृथिवी तत्पिता द्यौः ।\nतद्ग्रावाणः सोमसुतो मयोभुवस्तदश्विना शृणुतं धिष्ण्या युवम् ॥',
      'तमीशानं जगतस्तस्थुषस्पतिं धियंजिन्वमवसे हूमहे वयम् ।\nपूषा नो यथा वेदसामसद्वृधे रक्षिता पायुरदब्धः स्वस्तये ॥',
      'स्वस्ति न इन्द्रो वृद्धश्रवाः स्वस्ति नः पूषा विश्ववेदाः ।\nस्वस्ति नस्तार्क्ष्यो अरिष्टनेमिः स्वस्ति नो बृहस्पतिर्दधातु ॥',
      'पृषदश्वा मरुतः पृश्निमातरः शुभंयावानो विदथेषु जग्मयः ।\nअग्निजिह्वा मनवः सूरचक्षसो विश्वे नो देवा अवसा गमन्निह ॥',
      'भद्रं कर्णेभिः शृणुयाम देवा भद्रं पश्येमाक्षभिर्यजत्राः ।\nस्थिरैरङ्गैस्तुष्टुवांसस्तनूभिर्व्यशेम देवहितं यदायुः ॥',
      'शतमिन्नु शरदो अन्ति देवा यत्रा नश्चक्रा जरसं तनूनाम् ।\nपुत्रासो यत्र पितरो भवन्ति मा नो मध्या रीरिषतायुर्गन्तोः ॥',
      'अदितिर्द्यौरदितिरन्तरिक्षमदितिर्माता स पिता स पुत्रः ।\nविश्वे देवा अदितिः पञ्च जना अदितिर्जातमदितिर्जनित्वम् ॥\n(शुक्ल यजुर्वेद २५ । १४-२३)',
      'द्यौः शान्तिरन्तरिक्षँ शान्तिः पृथिवी शान्तिरापः शान्तिरोषधयः शान्तिः ।\nवनस्पतयः शान्तिर्विश्वेदेवाः शान्तिर्ब्रह्म शान्तिः सर्वँ शान्तिः शान्तिरेव शान्तिः सा मा शान्तिरेधि ॥\n(शुक्ल यजुर्वेद ३६ । १७)',
      'यतोयतः समीहसे ततो नोऽभयङ्कुरु ।\nशन्नः कुरुप्रजाभ्योऽभयन्नः पशुभ्यः ॥ सुशान्तिर्भवतु ॥\n(शुक्ल यजुर्वेद ३६ । २२)',
      'ॐ गणानां त्वा गणपतिँ हवामहे प्रियाणां त्वा प्रियपतिँ हवामहे निधीनां त्वा निधिपतिँ हवामहे वसो मम ।\nआहमजानिगर्भधमात्वमजासिगर्भधम् ॥',
      'ॐ अम्बेऽम्बिकेऽम्बालिके न मा नयति कश्चन ।\nससस्त्यश्वकः सुभद्रिकाङ्काम्पिलवासिनीम् ॥',
    ],
  },
  {
    id: 'namaskar_mantra',
    subHeadingNe: 'नमस्कार मन्त्र',
    mantras: [
      'श्रीमन्महागणाधिपतये नमः । लक्ष्मीनारायणाभ्यां नमः ।\nउमामहेश्वराभ्यां नमः । वाणीहिरण्यगर्भाभ्यां नमः ।\nशचीपुरन्दराभ्यां नमः । मातृपितृचरणकमलेभ्यो नमः ।\nइष्टदेवताभ्यो नमः । कुलदेवताभ्यो नमः ।\nग्रामदेवताभ्यो नमः । वास्तुदेवताभ्यो नमः ।\nस्थानदेवताभ्यो नमः । सर्वेभ्यो देवेभ्यो नमः । सर्वेभ्यो ब्राह्मणेभ्यो नमः ।\nॐ सिद्धिबुद्धिसहिताय श्रीमन्महागणाधिपतये नमः ।',
    ],
  },
  {
    id: 'ganesh_stuti',
    subHeadingNe: 'गणेश स्तुति',
    mantras: [
      'सुमुखश्चैकदन्तश्च कपिलो गजकर्णकः ।\nलम्बोदरश्च विकटो विघ्ननाशो विनायकः ॥',
      'धूम्रकेतुर्गणाध्यक्षो भालचन्द्रो गजाननः ।\nद्वादशैतानि नामानि यः पठेच्छृणुयादपि ॥',
      'विद्यारम्भे विवाहे च प्रवेशे निर्गमे तथा ।\nसंग्रामे संकटे चैव विघ्नस्तस्य न जायते ॥',
      'शुक्लांबरधरं देवं शशिवर्णं चतुर्भुजम् ।\nप्रसन्नवदनं ध्यायेत् सर्वविघ्नोपशांतये ॥',
      'अभीप्सितार्थसिद्धयर्थं पूजितो यः सुरासुरैः ।\nसर्वविघ्नहरस्तस्मै गणाधिपतये नमः ॥',
    ],
  },
  {
    id: 'mangal_shloka',
    subHeadingNe: 'मंगल श्लोक',
    mantras: [
      'सर्व मंगलमांगल्ये शिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यंबके गौरि नारायणि नमोस्तुऽते ॥',
      'सर्वदा सर्वकार्येषु नास्ति तेषाममंगलम् ।\nयेषां हृदिस्थो भगवान् मंगलायतनं हरिः ॥',
      'तदेव लग्नं सुदिनं तदेव ताराबलं चंद्रबलं तदेव ।\nविद्याबलं दैवबलं तदेव लक्ष्मीपते तेंऽघ्रियुगं स्मरामि ॥',
      'लाभस्तेषां जयस्तेषां कुतस्तेषां पराजयः ।\nयेषामिंदीवरश्यामो हृदयस्थो जनार्दनः ॥',
      'यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥',
      'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥',
      'स्मृतेः सकलकल्याणं भाजनं यत्र जायते ।\nपुरुषं तमजं नित्यं व्रजामि शरणं हरिम् ॥',
      'सर्वेष्वारब्धकार्येषु त्रयस्त्रिभुवनेश्वराः ।\nदेवा दिशंतु नः सिद्धिं ब्रह्मेशानजनार्दनाः ॥',
      'विश्वेशं माधवं ढुण्डिं दण्डपाणिं च भैरवम् ।\nवन्दे काशीं गुहां गङ्गां भवानीं मणिकर्णिकाम् ॥',
      'वक्रतुण्ड महाकाय कोटिसूर्यसमप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥',
    ],
    closingDirectiveNe: 'हातमा लिएको फूलअक्षता ईत्यादि गणेशमा अर्पण गर्ने ।',
  },
];

export interface PunyahavachanaStep {
  id: string;
  headingNe: string;
  shravanaLine: string;
  prativachanaLine: string;
  mantra: string;
}

export const PUNYAHAVACHANA_TITLE = 'पुण्याहवाचन विधि';
export const PUNYAHAVACHANA_INTRO =
  'गन्ध, फूल, अक्षता, ताम्बूल, सुपारी, द्रव्य र वस्त्र आदिले तीन, चार वा पाँच जना पत्नी जीवित रहेका ब्राह्मणको पूजा गर्नुहोस्। त्यसपछि हातमा फल आदि लिएर सङ्कल्प गर्नुहोस्।';
export const PUNYAHAVACHANA_CLOSING = '॥ इति पुण्याहवाचनम् ॥';

export const PUNYAHAVACHANA_STEPS: PunyahavachanaStep[] = [
  {
    id: 'punyaham',
    headingNe: '१. पुण्याहं वाचनम्',
    shravanaLine:
      'ॐ तत्सत् ॐ विष्णुरित्यादि देशकालौ स्मृत्वा अद्येहामुकगोत्रस्यामुकशर्मणो (क्षत्रिययजमानस्य अमुकवर्मणः, वैश्यस्य अमुकगुप्तस्य इति वक्तव्यम्) मम गृहेऽमुककर्मणि भो ब्राह्मणाः ॐ पुण्याहं भवन्तो ब्रुवन्तु इति त्रिः श्रावयेत् ।',
    prativachanaLine: 'ब्राह्मणाश्च ॐ पुण्याहम् इति त्रिः प्रतिवचनं ब्रूयुः ।',
    mantra:
      'ॐ पुनन्तु मा देवजनाः पुनन्तु मनसा धियः ।\nपुनन्तु विश्वा भूतानि जातवेदः पुनीहि मा ॥',
  },
  {
    id: 'svasti',
    headingNe: '२. स्वस्ति वाचनम्',
    shravanaLine:
      'पुनः पूर्ववत् ॐ अद्येहेत्याद्युच्चार्य भो ब्राह्मणाः ॐ स्वस्ति भवन्तो ब्रुवन्तु इति त्रिः श्रावयेत् ।',
    prativachanaLine: 'ॐ स्वस्ति इति त्रिः प्रतिवचनम् ।',
    mantra:
      'ॐ स्वस्ति न इन्द्रो वृद्धश्रवाः स्वस्ति नः पूषा विश्ववेदाः ।\nस्वस्ति नस्तार्क्ष्यो अरिष्टनेमिः स्वस्ति नो बृहस्पतिर्दधातु ॥',
  },
  {
    id: 'riddhi',
    headingNe: '३. ऋद्धि वाचनम्',
    shravanaLine:
      'पुनः पूर्ववत् ॐ अद्येहेत्याद्युच्चार्य भो ब्राह्मणाः ॐ ऋद्धिं भवन्तो ब्रुवन्तु इति त्रिः ।',
    prativachanaLine: 'ॐ ऋद्धिः इति त्रिः प्रतिवचनम् ।',
    mantra:
      'ॐ सत्रस्य ऋद्धिरस्यगन्म ज्योतिरमृता अभूम ।\nदिवं पृथिव्या अध्यारुहामा विदाम देवान् स्वर्ज्योतिः ॥',
  },
  {
    id: 'vriddhi',
    headingNe: '४. वृद्धि वाचनम्',
    shravanaLine:
      'पुनः पूर्ववत् ॐ अद्येहेत्याद्युच्चार्य भो ब्राह्मणाः ॐ वृद्धिं भवन्तो ब्रुवन्तु इति त्रिः ।',
    prativachanaLine: 'ॐ वृद्धिः इति त्रिः प्रतिवचनम् ।',
    mantra:
      'ॐ ज्यैष्ठ्यञ्च मा आधिपत्यञ्च मे मन्युश्च मे भामश्च मेऽमश्च मेऽम्भश्च मे जेमा च मे महिमा च मे वरिमा च मे प्रथिमा च मे वर्षिमा च मे द्राघिमा च मे वृद्धञ्च मे वृद्धिश्च मे यज्ञेन कल्पन्ताम् ॥',
  },
  {
    id: 'kalyana',
    headingNe: '५. कल्याण वाचनम्',
    shravanaLine:
      'पुनः पूर्ववत् ॐ अद्येहेत्याद्युच्चार्य भो ब्राह्मणाः ॐ कल्याणं भवन्तो ब्रुवन्तु इति त्रिः ।',
    prativachanaLine: 'ॐ कल्याणम् इति त्रिः प्रतिवचनम् ।',
    mantra:
      'ॐ यथेमां वाचं कल्याणीमावदानि जनेभ्यः ।\nब्रह्मराजन्याभ्यां शूद्राय चार्याय च स्वाय चारणाय च ।\nप्रियो देवानां दक्षिणायै दातुरिह भूयासमयम्मे कामः समृद्धयतामुपमादो नमतु ॥',
  },
  {
    id: 'shri',
    headingNe: '६. श्री वाचनम्',
    shravanaLine:
      'पुनः पूर्ववत् अद्येहेत्याद्युच्चार्य भो ब्राह्मणाः ॐ श्रियं भवन्तो ब्रुवन्तु इति त्रिः ।',
    prativachanaLine: 'ॐ श्रीः इति त्रिः प्रतिवचनम् ।',
    mantra:
      'ॐ मनसः काममाकृतिं वाचः सत्यमशीय ।\nपशूनां रूपमन्नस्य रसो यशः श्रीः श्रयताम् ॥',
  },
];

export const PRATIJNA_SANKALPA_TITLE = 'प्रतिज्ञासङ्कल्पः';
export const PRATIJNA_SANKALPA_TEXT =
  'हरिः ॐ तत्सत् ३ ॐ विष्णुः ३ अद्येह श्रीमद्भगवतो महापुराणपुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य सकलजगतः सृष्टिकारिणो ब्रह्मणो द्वितीये परार्धे श्रीश्वेतवाराहकल्पे (प्रह्लादाधिपत्ये) मनौ सप्तमे वैवस्वतमन्वन्तरे सत्यत्रेता-द्वापरान्ते अष्टाविंशतितमे कलियुगे बौद्धावतारे तस्य प्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे भरतखण्डे आर्यावर्ते, हिमवत्खण्डे सगरमाथा-गौरीशङ्कराद्यधिष्ठित-हिमालयस्य दक्षिणपार्श्वे नेपालदेशे विराजमानस्य भगवतः पशुपतेः, भगवत्या गुह्यकाल्याश्च-(अमुक) दिग्भागे (अमुक) प्रदेशे, (अमुक) जनपदे, (अमुक) ग्रामपालिकायां/नगरपालिकायां (अमुक) नगरे/ग्रामे (अमुक) नदीतटे/सन्निधौ इह पुण्यभूमौ षष्टिसंवत्सराणां मध्ये (अमुक) नाम्नि संवत्सरे श्रीसूर्ये (अमुकायने) (अमुक) ऋतौ (अमुक) मासे (अमुक) पक्षे (अमुक) तिथौ (अमुक) वासरे (अमुक) नक्षत्रे (अमुक) योगे (अमुक) करणे (अमुक) राशिस्थिते श्रीसूर्ये (अमुक) राशिस्थिते देवगुरौ (अमुक) राशिस्थिते चन्द्रमसि अन्येषु शेषेषु ग्रहेषु यथाराशिस्थितेषु सत्सु एवं ग्रहगणगुणविशेषविशिष्टायां शुभपुण्यतिथौ (अमुक) गोत्रः/गोत्रा, (अमुक) प्रवरः/प्रवरा (अमुकवेद... शाखा) अनुयायी/अनुयायिनी (अमुक नामा/नाम्नी) अहं सपत्नीकः/सभर्तृका सपरिवारः/सपरिवारा अहं मम इह जन्मनि जन्मान्तरे वा समर्जित-कायिक-वाचिक-मानसिकादि-समस्त-प्रत्यवाय-परिहारपूर्वक-मायुरारोग्यैश्वर्योत्तरोत्तर-हर्षविजयोदय-पूर्वक-दारिद्र्य-दुःख-दुर्भिक्ष-दौर्मनस्य-दौर्भाग्योपसर्ग-महामारी-त्रासोल्कापात-निर्घात-भूकम्पादि-सूचित-सकल-दोषोपशान्त्यर्थं तथा प्रतिकूलस्थानस्थित-सूर्यादि-नवग्रहाणां प्रातिकूल्योपशमनपूर्वक-मानुकुल्य-सिद्धये दुःस्वप्न-सुस्वप्नतावाप्ति-पूर्वक-बालग्रह-दशान्तर्दशा-गोचर-दशादि-सकलदोषोपशमनार्थं तथा बाह्याभ्यन्तर-ज्वरातिसारापस्मार-श्वासकासादि-समस्तरोग-निवृत्तिपूर्वक दीर्घायुरारोग्यैश्वर्याद्यभिवृद्धयर्थं तथाध्यात्मिकाधिदैविकाधिभौतिकाभिध-तापत्रयोपशमनपूर्वक-धर्मार्थ-काम-मोक्षाख्य-चतुर्विध-पुरुषार्थ-फलप्राप्तये विशेषतः (अमुक) देवताप्रीतये तत्प्रसादाद् (अमुक) देवतायाम् अविच्छिन्न-भक्तिफलावाप्तये तथा तदनुकम्पया सर्वपापक्षय-पूर्वक-सर्वारिष्ट-निरसनार्थं श्रुतिस्मृति-पुराणोक्त-फलप्राप्तये च यथोपचारैः श्री (अमुक) देवता-पूजनं विविधपाठपारायणञ्च ब्राह्मणद्वारा कारयिष्ये/करिष्ये । तदङ्गत्वेन करिष्यमाणकर्मणि निर्विघ्नतासिद्ध्यर्थं दीपकलशगणेशादीनां पूजनं ब्राह्मणवरणं पुण्याहवाचनञ्च करिष्ये ।';
export const PRATIJNA_SANKALPA_CLOSING = '॥ इति प्रतिज्ञासङ्कल्पविधिः ॥';

export function getPanchagavyaUnitLabel(unit: PanchagavyaUnit): string {
  switch (unit) {
    case 'masha':
      return 'माष';
    case 'ml':
      return 'मि.लि. / ग्राम';
    case 'spoon':
      return 'चम्चा (अनुमानित)';
    default:
      return 'माष';
  }
}

export function calculatePanchagavyaQuantities(
  unit: PanchagavyaUnit = 'masha',
  multiplier: number = 1
): CalculatedPanchagavyaRow[] {
  const safeMultiplier = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
  // Unit factor relative to classical ratio:
  // masha: 1x (exact 8, 16, 12, 10, 8, 4)
  // ml: 1 masha ≈ 1 ml/g (exact 8, 16, 12, 10, 8, 4 scaled smoothly)
  // spoon: 0.25x (2, 4, 3, 2.5, 2, 1 tsp for small home puja)
  const unitScale = unit === 'spoon' ? 0.25 : 1;
  const unitLabelNe = getPanchagavyaUnitLabel(unit);

  return PANCHAGAVYA_INGREDIENTS.map((ingredient) => {
    const rawVal = ingredient.ratioParts * unitScale * safeMultiplier;
    const calculatedAmount = Math.round(rawVal * 100) / 100;
    return {
      ingredient,
      ratioParts: ingredient.ratioParts,
      calculatedAmount,
      unitLabelNe,
    };
  });
}

const chapterCache: Partial<Record<PujaSubMenu, AgnisthapanaChapter[]>> = {};
const inflightChapterLoads: Partial<Record<PujaSubMenu, Promise<AgnisthapanaChapter[]>>> = {};

export function getCachedPujaChapters(key: PujaSubMenu): AgnisthapanaChapter[] | undefined {
  return chapterCache[key];
}

export function getAllCachedPujaChapters(): Partial<Record<PujaSubMenu, AgnisthapanaChapter[]>> {
  return { ...chapterCache };
}

async function loadCachedChapters(
  key: PujaSubMenu,
  loader: () => Promise<AgnisthapanaChapter[]>,
  retries = 2
): Promise<AgnisthapanaChapter[]> {
  if (chapterCache[key]) return chapterCache[key]!;
  if (inflightChapterLoads[key]) return inflightChapterLoads[key]!;

  const promise = (async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const chapters = await loader();
        chapterCache[key] = chapters;
        return chapters;
      } catch (err) {
        lastError = err;
        const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
        if (!isOffline && attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
          continue;
        }
        break;
      }
    }
    throw lastError;
  })().finally(() => {
    delete inflightChapterLoads[key];
  });

  inflightChapterLoads[key] = promise;
  return promise;
}

export async function loadAgnisthapanaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('agnisthapana', async () => {
    const mod = await import('../data/agnisthapanaData');
    return mod.AGNISTHAPANA_CHAPTERS;
  });
}

export async function loadRudriChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('rudri', async () => {
    const mod = await import('../data/rudriData');
    return mod.RUDRI_CHAPTERS;
  });
}

export async function loadDurgaSaptashatiChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('saptashati', async () => {
    const mod = await import('../data/durgaSaptashatiData');
    return mod.DURGA_SAPTASHATI_CHAPTERS;
  });
}

export async function loadSaptahMandapChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('saptahMandap', async () => {
    const mod = await import('../data/saptahMandapData');
    return mod.SAPTAH_MANDAP_CHAPTERS;
  });
}

export async function loadBhagavadGitaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('bhagavadGita', async () => {
    const mod = await import('../data/bhagavadGitaData');
    return mod.BHAGAVAD_GITA_CHAPTERS;
  });
}

export async function loadNavagrahaPujaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('navagrahaPuja', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.NAVAGRAHA_PUJA_CHAPTERS;
  });
}

export async function loadJanmotsavaVidhiChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('janmotsavaVidhi', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.JANMOTSAVA_VIDHI_CHAPTERS;
  });
}

export async function loadShilanyasVidhiChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('shilanyasVidhi', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.SHILANYAS_VIDHI_CHAPTERS;
  });
}

export async function loadVastuShantiChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('vastuShanti', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.VASTU_SHANTI_CHAPTERS;
  });
}

export async function loadNagaPujaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('nagaPuja', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.NAGA_PUJA_CHAPTERS;
  });
}

export async function loadShantikadhyayaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('shantikadhyaya', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.SHANTIKADHYAYA_CHAPTERS;
  });
}

export async function loadVivahPaddhatiChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('vivahPaddhati', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.VIVAH_PADDHATI_CHAPTERS;
  });
}

export async function loadMandalChakraChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('mandalChakra', async () => {
    const mod = await import('../data/mandalChakraData');
    return mod.MANDAL_CHAKRA_CHAPTERS;
  });
}

export async function loadHinduVivahDarpanChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('hinduVivahDarpan', async () => {
    const mod = await import('../data/karmaVidhiData');
    return mod.HINDU_VIVAH_DARPAN_CHAPTERS;
  });
}

export type BhagavataSkandhaKey =
  | 'mahatmya'
  | 'skandha-1'
  | 'skandha-2'
  | 'skandha-3'
  | 'skandha-4'
  | 'skandha-5'
  | 'skandha-6'
  | 'skandha-7'
  | 'skandha-8'
  | 'skandha-9'
  | 'skandha-10a'
  | 'skandha-10b'
  | 'skandha-11'
  | 'skandha-12'
  | 'parayana-arati';

const bhagavataSkandhaCache: Partial<Record<BhagavataSkandhaKey, AgnisthapanaChapter[]>> = {};
const inflightBhagavataLoads: Partial<Record<BhagavataSkandhaKey, Promise<AgnisthapanaChapter[]>>> = {};

export function getCachedBhagavataSkandha(key: BhagavataSkandhaKey): AgnisthapanaChapter[] | undefined {
  return bhagavataSkandhaCache[key];
}

export function getAllCachedBhagavataSkandhas(): Partial<Record<BhagavataSkandhaKey, AgnisthapanaChapter[]>> {
  return { ...bhagavataSkandhaCache };
}

export async function loadBhagavataSkandhaChapters(
  skandhaKey: BhagavataSkandhaKey,
  retries = 2
): Promise<AgnisthapanaChapter[]> {
  if (bhagavataSkandhaCache[skandhaKey]) return bhagavataSkandhaCache[skandhaKey]!;
  if (inflightBhagavataLoads[skandhaKey]) return inflightBhagavataLoads[skandhaKey]!;

  const fetchSkandha = async (): Promise<AgnisthapanaChapter[]> => {
    switch (skandhaKey) {
      case 'mahatmya': {
        const mod = await import('../data/bhagavataMetaData');
        return [mod.BHAGAVATA_MAHATMYA_CHAPTER];
      }
      case 'parayana-arati': {
        const mod = await import('../data/bhagavataMetaData');
        return [mod.BHAGAVATA_PARAYANA_CHAPTER];
      }
      case 'skandha-1': {
        const mod = await import('../data/bhagavataPrathamSkandhaData');
        return mod.PRATHAM_SKANDHA_CHAPTERS;
      }
      case 'skandha-2': {
        const mod = await import('../data/bhagavataDwitiyaSkandhaData');
        return mod.DWITIYA_SKANDHA_CHAPTERS;
      }
      case 'skandha-3': {
        const mod = await import('../data/bhagavataTritiyaSkandhaData');
        return mod.TRITIYA_SKANDHA_CHAPTERS;
      }
      case 'skandha-4': {
        const mod = await import('../data/bhagavataChaturthaSkandhaData');
        return mod.CHATURTHA_SKANDHA_CHAPTERS;
      }
      case 'skandha-5': {
        const mod = await import('../data/bhagavataPanchamSkandhaData');
        return mod.PANCHAM_SKANDHA_CHAPTERS;
      }
      case 'skandha-6': {
        const mod = await import('../data/bhagavataShashthamSkandhaData');
        return mod.SHASHTHAM_SKANDHA_CHAPTERS;
      }
      case 'skandha-7': {
        const mod = await import('../data/bhagavataSaptamSkandhaData');
        return mod.SAPTAM_SKANDHA_CHAPTERS;
      }
      case 'skandha-8': {
        const mod = await import('../data/bhagavataAshtamSkandhaData');
        return mod.ASHTAMA_SKANDHA_CHAPTERS;
      }
      case 'skandha-9': {
        const mod = await import('../data/bhagavataNavamSkandhaData');
        return mod.NAVAMA_SKANDHA_CHAPTERS;
      }
      case 'skandha-10a': {
        const mod = await import('../data/bhagavataDashamPurvardhaData');
        return mod.DASHAMA_PURVARDHA_CHAPTERS;
      }
      case 'skandha-10b': {
        const mod = await import('../data/bhagavataDashamUttarardhaData');
        return mod.DASHAMA_UTTARARDHA_CHAPTERS;
      }
      case 'skandha-11': {
        const mod = await import('../data/bhagavataEkadashSkandhaData');
        return mod.EKADASHA_SKANDHA_CHAPTERS;
      }
      case 'skandha-12': {
        const mod = await import('../data/bhagavataDwadashSkandhaData');
        return mod.DWADASHA_SKANDHA_CHAPTERS;
      }
    }
  };

  const promise = (async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const chapters = await fetchSkandha();
        bhagavataSkandhaCache[skandhaKey] = chapters;
        return chapters;
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  })().finally(() => {
    delete inflightBhagavataLoads[skandhaKey];
  });

  inflightBhagavataLoads[skandhaKey] = promise;
  return promise;
}

export async function loadBhagavataMahapuranaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('bhagavataMahapurana', async () => {
    const [
      meta,
      s1,
      s2,
      s3,
      s4,
      s5,
      s6,
      s7,
      s8,
      s9,
      s10a,
      s10b,
      s11,
      s12,
    ] = await Promise.all([
      import('../data/bhagavataMetaData'),
      import('../data/bhagavataPrathamSkandhaData'),
      import('../data/bhagavataDwitiyaSkandhaData'),
      import('../data/bhagavataTritiyaSkandhaData'),
      import('../data/bhagavataChaturthaSkandhaData'),
      import('../data/bhagavataPanchamSkandhaData'),
      import('../data/bhagavataShashthamSkandhaData'),
      import('../data/bhagavataSaptamSkandhaData'),
      import('../data/bhagavataAshtamSkandhaData'),
      import('../data/bhagavataNavamSkandhaData'),
      import('../data/bhagavataDashamPurvardhaData'),
      import('../data/bhagavataDashamUttarardhaData'),
      import('../data/bhagavataEkadashSkandhaData'),
      import('../data/bhagavataDwadashSkandhaData'),
    ]);

    return [
      meta.BHAGAVATA_MAHATMYA_CHAPTER,
      ...s1.PRATHAM_SKANDHA_CHAPTERS,
      ...s2.DWITIYA_SKANDHA_CHAPTERS,
      ...s3.TRITIYA_SKANDHA_CHAPTERS,
      ...s4.CHATURTHA_SKANDHA_CHAPTERS,
      ...s5.PANCHAM_SKANDHA_CHAPTERS,
      ...s6.SHASHTHAM_SKANDHA_CHAPTERS,
      ...s7.SAPTAM_SKANDHA_CHAPTERS,
      ...s8.ASHTAMA_SKANDHA_CHAPTERS,
      ...s9.NAVAMA_SKANDHA_CHAPTERS,
      ...s10a.DASHAMA_PURVARDHA_CHAPTERS,
      ...s10b.DASHAMA_UTTARARDHA_CHAPTERS,
      ...s11.EKADASHA_SKANDHA_CHAPTERS,
      ...s12.DWADASHA_SKANDHA_CHAPTERS,
      meta.BHAGAVATA_PARAYANA_CHAPTER,
    ];
  });
}

export async function loadDeviBhagavataChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('deviBhagavata', async () => {
    const mod = await import('../data/deviBhagavataData');
    return mod.DEVI_BHAGAVATA_CHAPTERS;
  });
}

export async function loadHinduDharmaVigyanaChapters(): Promise<AgnisthapanaChapter[]> {
  return loadCachedChapters('hinduDharmaVigyana', async () => {
    const mod = await import('../data/hinduDharmaVigyanaData');
    return mod.HINDU_DHARMA_VIGYANA_CHAPTERS;
  });
}

export function loadPujaChapters(subMenu: PujaSubMenu): Promise<AgnisthapanaChapter[]> {
  switch (subMenu) {
    case 'rudri':
      return loadRudriChapters();
    case 'saptashati':
      return loadDurgaSaptashatiChapters();
    case 'saptahMandap':
      return loadSaptahMandapChapters();
    case 'bhagavadGita':
      return loadBhagavadGitaChapters();
    case 'navagrahaPuja':
      return loadNavagrahaPujaChapters();
    case 'janmotsavaVidhi':
      return loadJanmotsavaVidhiChapters();
    case 'shilanyasVidhi':
      return loadShilanyasVidhiChapters();
    case 'vastuShanti':
      return loadVastuShantiChapters();
    case 'nagaPuja':
      return loadNagaPujaChapters();
    case 'shantikadhyaya':
      return loadShantikadhyayaChapters();
    case 'vivahPaddhati':
      return loadVivahPaddhatiChapters();
    case 'mandalChakra':
      return loadMandalChakraChapters();
    case 'hinduVivahDarpan':
      return loadHinduVivahDarpanChapters();
    case 'bhagavataMahapurana':
      return loadBhagavataMahapuranaChapters();
    case 'deviBhagavata':
      return loadDeviBhagavataChapters();
    case 'hinduDharmaVigyana':
      return loadHinduDharmaVigyanaChapters();
    case 'agnisthapana':
    default:
      return loadAgnisthapanaChapters();
  }
}

export function formatAgnisthapanaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = [
    'अग्निस्थापना — सम्पूर्ण विधि',
    '',
    'पञ्चगव्य मात्रा प्रमाण (पाराशर, स्कन्दपुराण, नृसिंह, याज्ञवल्क्यस्मृति):',
    PANCHAGAVYA_SCRIPTURAL_VERSES.parashara,
    PANCHAGAVYA_SCRIPTURAL_VERSES.skandaColors,
    PANCHAGAVYA_SCRIPTURAL_VERSES.nrisimhaOrder,
    PANCHAGAVYA_SCRIPTURAL_VERSES.yajnavalkyaQuantities,
    'मात्रा सारांश (माष/पलमा): गोमूत्र: ८, गोबर: १६, दूध: १२, दही: १०, घिउ: ८, कुशोदक: ४',
  ];

  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }

  return lines.join('\n');
}

export function formatRudriText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['सरल रुद्राष्टाध्यायी — रूद्री पाठ'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatDurgaSaptashatiText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['श्रीदुर्गासप्तशती — सम्पूर्ण मूल पाठ (७०० मन्त्र, गीताप्रेस)'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatSaptahMandapText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['साङ्ग सप्ताहमण्डप पूजा विधि — सम्पूर्ण क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatBhagavadGitaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['श्रीमद्भगवद्गीता — माहात्म्य एवं सम्पूर्ण १८ अध्याय (मूल संस्कृत पाठ)'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatNavagrahaPujaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['संक्षिप्त नवग्रह पूजन विधि — सम्पूर्ण क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatJanmotsavaVidhiText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['जन्मोत्सव (वर्षवृद्धि) पूजा विधि — सम्पूर्ण क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatShilanyasVidhiText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['गृहारम्भ एवं शिलान्यास पद्धति — सम्पूर्ण क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatVastuShantiText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['वास्तुशान्ति पद्धति (गृहप्रवेश सहित) — सम्पूर्ण क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatNagaPujaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['नाग देवता पूजन विधि (कालसर्प दोष शान्ति) — सम्पूर्ण क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatShantikadhyayaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['शान्तिकाध्यायः (शिवधर्मपुराण) — सम्पूर्ण मूल पाठ'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatVivahPaddhatiText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['नेपाली विवाह पद्धतिः — सम्पूर्ण वैदिक क्रम'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatMandalChakraText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['मण्डल चक्र ज्ञान — सम्पूर्ण मण्डल, वास्तु, कुण्ड र यन्त्र विधि'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatHinduVivahDarpanText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['वैदिक विवाह दर्पणः — सम्पूर्ण विवाह विधि एवं मन्त्रार्थः'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatBhagavataMahapuranaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = ['श्रीमद्भागवत महापुराण — नेपाली अनुवाद एवं मूल श्लोकसार (माहात्म्य र १२ स्कन्ध)'];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatDeviBhagavataText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = [
    'श्रीमद्देवीभागवत महापुराण — कथासार, संस्कृत + नेपाली',
  ];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export function formatHinduDharmaVigyanaText(chapters: AgnisthapanaChapter[]): string {
  const lines: string[] = [
    '«क्यों?» — हिन्दू धर्मका मान्यता एवं जिज्ञासाहरूको विज्ञानसम्मत उत्तर (नेपाली अनुवाद एवं ५५ प्रश्नोत्तर सहित)',
  ];
  for (const chapter of chapters) {
    lines.push('', `=== ${chapter.title} ===`);
    for (const block of chapter.blocks) {
      lines.push(block.text);
    }
  }
  return lines.join('\n');
}

export async function buildFullAgnisthapanaText(): Promise<string> {
  return formatAgnisthapanaText(await loadAgnisthapanaChapters());
}

export async function buildFullPanchagavyaText(): Promise<string> {
  return buildFullAgnisthapanaText();
}

export async function buildFullRudriText(): Promise<string> {
  return formatRudriText(await loadRudriChapters());
}

export async function buildFullDurgaSaptashatiText(): Promise<string> {
  return formatDurgaSaptashatiText(await loadDurgaSaptashatiChapters());
}

export async function buildFullSaptahMandapText(): Promise<string> {
  return formatSaptahMandapText(await loadSaptahMandapChapters());
}

export async function buildFullBhagavadGitaText(): Promise<string> {
  return formatBhagavadGitaText(await loadBhagavadGitaChapters());
}

export async function buildFullNavagrahaPujaText(): Promise<string> {
  return formatNavagrahaPujaText(await loadNavagrahaPujaChapters());
}

export async function buildFullJanmotsavaVidhiText(): Promise<string> {
  return formatJanmotsavaVidhiText(await loadJanmotsavaVidhiChapters());
}

export async function buildFullShilanyasVidhiText(): Promise<string> {
  return formatShilanyasVidhiText(await loadShilanyasVidhiChapters());
}

export async function buildFullVastuShantiText(): Promise<string> {
  return formatVastuShantiText(await loadVastuShantiChapters());
}

export async function buildFullNagaPujaText(): Promise<string> {
  return formatNagaPujaText(await loadNagaPujaChapters());
}

export async function buildFullShantikadhyayaText(): Promise<string> {
  return formatShantikadhyayaText(await loadShantikadhyayaChapters());
}

export async function buildFullVivahPaddhatiText(): Promise<string> {
  return formatVivahPaddhatiText(await loadVivahPaddhatiChapters());
}

export async function buildFullMandalChakraText(): Promise<string> {
  return formatMandalChakraText(await loadMandalChakraChapters());
}

export async function buildFullHinduVivahDarpanText(): Promise<string> {
  return formatHinduVivahDarpanText(await loadHinduVivahDarpanChapters());
}

export async function buildFullBhagavataMahapuranaText(): Promise<string> {
  return formatBhagavataMahapuranaText(await loadBhagavataMahapuranaChapters());
}

export async function buildFullDeviBhagavataText(): Promise<string> {
  return formatDeviBhagavataText(await loadDeviBhagavataChapters());
}

export async function buildFullHinduDharmaVigyanaText(): Promise<string> {
  return formatHinduDharmaVigyanaText(await loadHinduDharmaVigyanaChapters());
}
