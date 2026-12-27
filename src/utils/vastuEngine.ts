import type { Language, VastuAnalysisResult, VastuDirectionCode, VastuRoomType } from '../types';

export type VastuRoomCategory = 'core' | 'rooms' | 'water_utility';

export interface VastuRoomMeta {
  id: VastuRoomType;
  category: VastuRoomCategory;
  labelNe: string;
  labelEn: string;
  descNe: string;
  descEn: string;
}

export interface VastuDirectionMeta {
  code: VastuDirectionCode;
  shortNe: string;
  fullNe: string;
  fullEn: string;
  elementNe: string;
  elementEn: string;
  deityNe: string;
}

export const VASTU_COMPASS_GRID: VastuDirectionMeta[] = [
  { code: 'NW', shortNe: 'वायव्य', fullNe: 'वायव्य (उत्तर-पश्चिम)', fullEn: 'North-West (Vayavya)', elementNe: 'वायु तत्व (Air)', elementEn: 'Air Element', deityNe: 'वायु देव' },
  { code: 'N', shortNe: 'उत्तर', fullNe: 'उत्तर (North)', fullEn: 'North (Kubera)', elementNe: 'जल तत्व (Water)', elementEn: 'Water Element', deityNe: 'कुबेर' },
  { code: 'NE', shortNe: 'ईशान', fullNe: 'ईशान (उत्तर-पूर्व)', fullEn: 'North-East (Ishanya)', elementNe: 'जल / आकाश तत्व (Water & Ether)', elementEn: 'Water & Ether', deityNe: 'ईश (शिव)' },
  { code: 'W', shortNe: 'पश्चिम', fullNe: 'पश्चिम (West)', fullEn: 'West (Varuna)', elementNe: 'वायु / धातु तत्व (Air/Space)', elementEn: 'Air & Space', deityNe: 'वरुण देव' },
  { code: 'Center', shortNe: 'ब्रह्मस्थान', fullNe: 'ब्रह्मस्थान (मध्य भाग)', fullEn: 'Center (Brahmasthan)', elementNe: 'आकाश तत्व (Ether / Open Hub)', elementEn: 'Ether Element', deityNe: 'ब्रह्मा' },
  { code: 'E', shortNe: 'पूर्व', fullNe: 'पूर्व (East)', fullEn: 'East (Surya/Indra)', elementNe: 'सूर्य / अग्नि तत्व (Light & Fire)', elementEn: 'Light & Fire', deityNe: 'इन्द्र / सूर्य' },
  { code: 'SW', shortNe: 'नैऋत्य', fullNe: 'नैऋत्य (दक्षिण-पश्चिम)', fullEn: 'South-West (Nairitya)', elementNe: 'पृथ्वी तत्व (Earth)', elementEn: 'Earth Element', deityNe: 'निरृति / पितृ' },
  { code: 'S', shortNe: 'दक्षिण', fullNe: 'दक्षिण (South)', fullEn: 'South (Yama)', elementNe: 'पृथ्वी / तेज तत्व (Earth & Heat)', elementEn: 'Earth & Heat', deityNe: 'यम देव' },
  { code: 'SE', shortNe: 'आग्नेय', fullNe: 'आग्नेय (दक्षिण-पूर्व)', fullEn: 'South-East (Agneya)', elementNe: 'अग्नि तत्व (Fire)', elementEn: 'Fire Element', deityNe: 'अग्नि देव' },
];

export const VASTU_DIRECTIONS_MAP: Record<VastuDirectionCode, VastuDirectionMeta> =
  VASTU_COMPASS_GRID.reduce((acc, item) => {
    acc[item.code] = item;
    return acc;
  }, {} as Record<VastuDirectionCode, VastuDirectionMeta>);

export const VASTU_CATEGORIES: { id: 'all' | VastuRoomCategory; labelNe: string; labelEn: string }[] = [
  { id: 'all', labelNe: 'सबै स्थान', labelEn: 'All Spaces' },
  { id: 'core', labelNe: 'प्रमुख स्थान', labelEn: 'Core Spaces' },
  { id: 'rooms', labelNe: 'अन्य कोठाहरू', labelEn: 'Rooms & Study' },
  { id: 'water_utility', labelNe: 'ट्याङ्की, शौचालय र सिँढी', labelEn: 'Tanks, Toilet & Stairs' },
];

export const VASTU_ROOMS: VastuRoomMeta[] = [
  // Core spaces
  { id: 'entrance', category: 'core', labelNe: 'मुख्य ढोका (Main Gate)', labelEn: 'Main Entrance', descNe: 'घरको मुख्य प्रवेशद्वार', descEn: 'Primary entry point' },
  { id: 'pooja', category: 'core', labelNe: 'पूजा कोठा (Pooja Room)', labelEn: 'Pooja / Prayer Room', descNe: 'ईश्वरीय एवं आध्यात्मिक केन्द्र', descEn: 'Sacred altar space' },
  { id: 'kitchen', category: 'core', labelNe: 'भान्छा घर (Kitchen)', labelEn: 'Kitchen', descNe: 'अग्नि तत्व र पाकशाला', descEn: 'Fire & nourishment zone' },
  { id: 'bedroom', category: 'core', labelNe: 'मुख्य सुत्ने कोठा', labelEn: 'Master Bedroom', descNe: 'घरमूलीको शयन कक्ष', descEn: 'Primary bedroom' },
  { id: 'living', category: 'core', labelNe: 'बैठक कोठा (Living Hall)', labelEn: 'Living / Drawing Hall', descNe: 'परिवार र स्वागत कक्ष', descEn: 'Family lounge & hall' },
  { id: 'locker', category: 'core', labelNe: 'सन्दुक / ढुकुटी (Locker)', labelEn: 'Cash / Locker', descNe: 'कुबेर एवं धन सञ्चय स्थान', descEn: 'Wealth & safe storage' },

  // Additional Rooms
  { id: 'study', category: 'rooms', labelNe: 'अध्ययन कक्ष (Study Room)', labelEn: 'Study / Library Room', descNe: 'पढाइ, एकाग्रता र कार्यकक्ष', descEn: 'Reading & home office' },
  { id: 'guest_room', category: 'rooms', labelNe: 'अतिथि कक्ष (Guest Room)', labelEn: 'Guest Room', descNe: 'पाहुना बस्ने कोठा', descEn: 'Guest bedroom' },
  { id: 'kids_room', category: 'rooms', labelNe: 'बाल कक्ष (Kids Room)', labelEn: 'Children Room', descNe: 'छोराछोरीको सुत्ने कोठा', descEn: 'Children bedroom' },
  { id: 'dining', category: 'rooms', labelNe: 'भोजन कक्ष (Dining Room)', labelEn: 'Dining Room', descNe: 'खाना खाने स्थान', descEn: 'Family dining zone' },
  { id: 'store', category: 'rooms', labelNe: 'भण्डार / स्टोर कोठा', labelEn: 'Store Room', descNe: 'अन्न र भारी सामान भण्डार', descEn: 'Storage & pantry' },
  { id: 'balcony', category: 'rooms', labelNe: 'बरण्डा / बाल्कोनी', labelEn: 'Balcony / Veranda', descNe: 'खुला हावा र घाम आउने भाग', descEn: 'Open veranda & light' },

  // Water Tanks, Toilet, Stairs & Utilities
  { id: 'toilet', category: 'water_utility', labelNe: 'शौचालय / बाथरूम (Toilet)', labelEn: 'Toilet / Bathroom', descNe: 'मलमूत्र विसर्जन र स्नान', descEn: 'WC & bathing area' },
  { id: 'septic_tank', category: 'water_utility', labelNe: 'सेप्टिक ट्याङ्की (Septic Tank)', labelEn: 'Septic Tank / Drainage', descNe: 'ढल र फोहोर पानी ट्याङ्की', descEn: 'Sewage & waste pit' },
  { id: 'underground_tank', category: 'water_utility', labelNe: 'भूमिगत पानी ट्याङ्की / इनार', labelEn: 'Underground Water Tank / Well', descNe: 'जमीनमुनिको ट्याङ्की / बोरिङ', descEn: 'Sump, borewell or well' },
  { id: 'overhead_tank', category: 'water_utility', labelNe: 'छतको पानी ट्याङ्की (Overhead)', labelEn: 'Overhead Water Tank', descNe: 'छतमाथि राखिने पानी ट्याङ्की', descEn: 'Roof water storage' },
  { id: 'staircase', category: 'water_utility', labelNe: 'सिँढी / भर्याङ (Staircase)', labelEn: 'Staircase', descNe: 'तला उक्लने भर्याङ', descEn: 'Internal/external stairs' },
  { id: 'parking', category: 'water_utility', labelNe: 'ग्यारेज / पार्किङ (Parking)', labelEn: 'Garage / Parking', descNe: 'गाडी/मोटरसाइकल राख्ने ठाउँ', descEn: 'Vehicle porch & garage' },
  { id: 'garden', category: 'water_utility', labelNe: 'बगैँचा / तुलसी मठ', labelEn: 'Garden / Tulsi Yard', descNe: 'आँगन र हरियाली स्थान', descEn: 'Courtyard & plants' },
];

interface VastuRuleSpec {
  best: VastuDirectionCode[];
  neutral: VastuDirectionCode[];
  bad: VastuDirectionCode[];
  principleNe: string;
  principleEn: string;
  favorableTipsNe: string[];
  favorableTipsEn: string[];
  remediesNe: string[];
  remediesEn: string[];
  doshaHighlightsNe?: Partial<Record<VastuDirectionCode, { dosha: string; reason: string; extraRemedy: string }>>;
  doshaHighlightsEn?: Partial<Record<VastuDirectionCode, { dosha: string; reason: string; extraRemedy: string }>>;
}

const VASTU_RULES: Record<string, VastuRuleSpec> = {
  entrance: {
    best: ['E', 'N', 'NE'],
    neutral: ['NW', 'W'],
    bad: ['S', 'SW', 'SE', 'Center'],
    principleNe: 'मुख्य द्वारबाट घरमा प्राणशक्ति र लक्ष्मीको प्रवेश हुन्छ। पूर्व, उत्तर वा ईशान मुहार सर्वोत्तम मानिन्छ।',
    principleEn: 'The main entrance channels cosmic Prana and prosperity; North, East, or North-East faces are ideal.',
    favorableTipsNe: [
      'मुख्य ढोका बाहिर वा भित्र सधैं उज्यालो र स्वच्छ राख्नुहोस् र तामा वा काठको स्वस्तिक/तोरण लगाउनुहोस्।',
      'ढोका खोल्दा भित्रतर्फ सहजै खुल्ने र कुनै आवाज नआउने गरी राख्नुहोस्।',
    ],
    favorableTipsEn: [
      'Keep the entrance brightly lit and clutter-free with an auspicious Swastik or Toran.',
      'Ensure the main door swings inward smoothly without creaking.',
    ],
    remediesNe: [
      'मुख्य ढोकाको माथि पञ्चधातु वा तामाको वास्तु यन्त्र, स्वस्तिक चिन्ह र पञ्चमुखी हनुमान जीको चित्र स्थापना गर्नुहोस्।',
      'प्रवेशद्वारको सँघारमा हल्का पहेँलो/गहुँगोरो रङ वा तामाको पाता जडान गरी ऊर्जा शुद्ध राख्नुहोस्।',
      'साँझमा मुख्य ढोका छेउ शुद्ध तोरी वा तिलको तेलको दियो बाल्नुहोस्।',
    ],
    remediesEn: [
      'Install a copper Vastu Yantra or Swastik above the entrance frame and display Panchamukhi Hanuman.',
      'Use warm cream/yellow tones or a thin copper threshold strip to stabilize incoming energy.',
      'Light an oil lamp near the entrance every dusk.',
    ],
    doshaHighlightsNe: {
      SW: {
        dosha: 'नैऋत्य द्वार दोष',
        reason: 'नैऋत्य दिशामा मुख्य ढोका हुँदा आर्थिक अस्थिरता र अनावश्यक खर्च बढ्ने सम्भावना हुन्छ।',
        extraRemedy: 'ढोका बाहिर पहेँलो रङको स्वस्तिक र सँघारमुनि लिड वा तामाको पट्टी राख्नुहोस्।',
      },
      S: {
        dosha: 'दक्षिण द्वार दोष',
        reason: 'दक्षिण दिशा यमको क्षेत्र भएकाले अशुभ पदमा ढोका पर्दा संघर्ष र स्वास्थ्य बाधा आउन सक्छ।',
        extraRemedy: 'ढोकामाथि चाँदी वा तामाको २ नाग/स्वस्तिक र भित्र रातो/मरून रङको म्याट प्रयोग गर्नुहोस्।',
      },
    },
  },

  pooja: {
    best: ['NE', 'E', 'N'],
    neutral: ['Center'],
    bad: ['S', 'SW', 'SE', 'NW', 'W'],
    principleNe: 'ईशान कोण देवस्थान र जल-आकाश तत्वको केन्द्र हो। यहाँ पूजा गर्दा मानसिक शान्ति र सात्विक बुद्धि प्राप्त हुन्छ।',
    principleEn: 'North-East (Ishanya) is the seat of divine grace and pure Sattvic energy.',
    favorableTipsNe: [
      'पूजा गर्दा आफ्नो मुख पूर्व वा उत्तर फर्किने गरी र मूर्ति/तस्बिरको मुख पश्चिम वा दक्षिण नपर्ने गरी (पूर्व/उत्तरमुख) राख्नुहोस्।',
      'पूजा कोठामा हल्का पहेँलो, सेतो वा क्रिम रङ प्रयोग गर्नुहोस्।',
    ],
    favorableTipsEn: [
      'Face East or North while praying; keep idols elevated on a wooden or marble altar.',
      'Use serene white, cream, or pale yellow walls in the prayer space.',
    ],
    remediesNe: [
      'यदि पूजा कोठा दक्षिण वा नैऋत्यमा परेको छ भने पूजा चौकीको तल तामाको श्री वास्तु पिरामिड राख्नुहोस् र पूर्व/उत्तर फर्काएर आसन बनाउनुहोस्।',
      'पूजा स्थान र शौचालय वा भान्छा एउटै भित्तामा नजोड्नुहोस्; बीचमा काठको पार्टिसन वा पर्दा राख्नुहोस्।',
      'नित्य बिहान शुद्ध गाईको घ्यूको दियो, शंखनाद र गंगाजल छर्कनाले स्थान दोष निवारण हुन्छ।',
    ],
    remediesEn: [
      'Place a copper Vastu pyramid beneath the altar and face East or North during prayer.',
      'Never share a wall directly with a toilet; add a wooden partition if adjacent.',
      'Light a cow-ghee lamp daily and sprinkle clean Ganga water to purify vibrations.',
    ],
  },

  kitchen: {
    best: ['SE', 'NW'],
    neutral: ['E', 'S'],
    bad: ['NE', 'SW', 'N', 'Center', 'W'],
    principleNe: 'आग्नेय कोण (SE) अग्नि तत्वको मूल स्थान हो। यहाँ भान्छा हुँदा परिवारमा आरोग्यता र अन्नपूर्ण कृपा रहन्छ।',
    principleEn: 'South-East (Agneya) belongs to the Fire element, ensuring vitality and abundance.',
    favorableTipsNe: [
      'खाना पकाउँदा पकाउने व्यक्तिको मुख पूर्वतर्फ फर्किने गरी ग्यास चुल्हो राख्नुहोस्।',
      'पानीको सिङ्क र ग्यास चुल्हो बीच कम्तीमा २-३ फिटको दूरी वा काठ/मार्बल डिभाइडर राख्नुहोस्।',
    ],
    favorableTipsEn: [
      'Face East while cooking and maintain clear separation between the stove (Fire) and sink (Water).',
      'Use warm ivory, soft orange, or terracotta accents.',
    ],
    remediesNe: [
      'भान्छा ईशान वा उत्तरमा भएमा ग्यास चुल्होको तल पहेँलो जैसलमेर ढुङ्गा (Yellow Stone) वा हरियो मार्बल स्ल्याब राख्नुहोस्।',
      'भान्छा घरको आग्नेय (दक्षिण-पूर्व) कुनामा रातो बल्ब वा मङ्गल यन्त्र राख्नुहोस्।',
      'खाना पकाउँदा मुख पूर्वतर्फ फर्किने व्यवस्था मिलाउनुहोस् र सिङ्क-चुल्हो बीच सानो मनिप्लान्ट वा काठको विभाजन राख्नुहोस्।',
    ],
    remediesEn: [
      'Place a yellow Jaisalmer stone slab or green granite pad under the stove if located in NE or North.',
      'Keep a small warm/red light in the SE corner of the kitchen.',
      'Place a small divider between sink and burner to avoid Fire-Water clash.',
    ],
    doshaHighlightsNe: {
      NE: {
        dosha: 'अग्नि-जल महाविरोधाभास (ईशान भान्छा दोष)',
        reason: 'जल तत्वको ईशान कोणमा अग्निको वास हुँदा मानसिक तनाव, टाउको दुखाइ र आर्थिक हानि निम्तिन सक्छ।',
        extraRemedy: 'चुल्होमुनि पहेँलो पत्थर राख्ने र आग्नेय कुनामा नित्य रातो बत्ती बाल्ने उपाय अनिवार्य गर्नुहोस्।',
      },
      SW: {
        dosha: 'नैऋत्य भान्छा दोष',
        reason: 'पृथ्वी तत्वको नैऋत्य कोणमा भान्छा हुँदा पारिवारिक कलह र स्वास्थ्य समस्या आउन सक्छ।',
        extraRemedy: 'पहेँलो जैसलमेर पत्थरमा चुल्हो राख्नुहोस् र भान्छामा हल्का पहेँलो रङ लगाउनुहोस्।',
      },
    },
  },

  bedroom: {
    best: ['SW', 'S', 'W'],
    neutral: ['NW'],
    bad: ['NE', 'SE', 'Center', 'E', 'N'],
    principleNe: 'नैऋत्य (SW) पृथ्वी तत्वको स्थिर दिशा हो, जसले घरमूलीलाई नेतृत्व, गहिरो निद्रा र पारिवारिक स्थायित्व प्रदान गर्दछ।',
    principleEn: 'South-West provides Earth-element stability, authority, and restful sleep for heads of the household.',
    favorableTipsNe: [
      'सुत्दाखेरि टाउको (शिर) दक्षिण वा पूर्व दिशातर्फ र खुट्टा उत्तर वा पश्चिमतर्फ राख्नुहोस्।',
      'बेडको ठीक अगाडि सिसा (Mirror) नराख्नुहोस्; भए सुत्ने बेला छोप्नुहोस्।',
    ],
    favorableTipsEn: [
      'Always sleep with your head towards South or East (never North).',
      'Avoid mirrors directly facing the bed while sleeping.',
    ],
    remediesNe: [
      'यदि मुख्य सुत्ने कोठा ईशान वा आग्नेयमा परेको छ भने काठको पलङ्ग प्रयोग गर्नुहोस् र टाउको सधैं दक्षिण वा पूर्व राख्नुहोस्।',
      'कोठाको नैऋत्य कुना (SW) मा भारी दराज वा सेरामिक/पत्थरको शो-पिस राख्नुहोस् जसले पृथ्वी तत्व बलियो बनाउँछ।',
      'दाम्पत्य सुख र शान्तिका लागि कोठामा हल्का गुलाबी, क्रिम वा माटो रङ प्रयोग गर्नुहोस्।',
    ],
    remediesEn: [
      'Use a solid wooden bed and keep your head towards South or East regardless of room location.',
      'Place heavy wardrobes along the South-West wall of the room to anchor Earth energy.',
      'Paint walls in soothing cream, beige, or pastel tones.',
    ],
  },

  guest_room: {
    best: ['NW', 'W'],
    neutral: ['E', 'N'],
    bad: ['SW', 'NE', 'Center', 'SE', 'S'],
    principleNe: 'वायव्य कोण (NW) वायु तत्वको प्रतीक हो। अतिथि कक्ष वायव्यमा हुँदा पाहुनासँग सुमधुर आतिथ्य र समयमै प्रस्थानको सन्तुलन रहन्छ।',
    principleEn: 'North-West (Vayavya) represents movement and hospitality — ideal for welcoming guests harmoniously.',
    favorableTipsNe: [
      'अतिथि कक्षमा पलङ्ग दक्षिण वा पश्चिम भित्तासँग जोडेर राख्नुहोस्।',
      'कोठा उज्यालो, हावादार र हल्का सेतो, चाँदी वा नीलो रङको बनाउनुहोस्।',
    ],
    favorableTipsEn: [
      'Place the guest bed against the South or West wall and maintain crisp cross-ventilation.',
      'Use light white, silver-grey, or soft blue shades.',
    ],
    remediesNe: [
      'यदि अतिथि कोठा नैऋत्य (SW) मा परेको छ भने घरमूलीको अधिकार र निजत्व प्रभावित हुन सक्छ — त्यहाँ हल्का पर्दा र वायु तत्वको रङ (सेतो/आकाशी) प्रयोग गर्नुहोस्।',
      'अतिथि कक्षमा राति सुत्ने बेला सिरान दक्षिण वा पूर्व पार्ने व्यवस्था मिलाउनुहोस् र कोठामा ताजा फूल वा कपूर राख्नुहोस्।',
    ],
    remediesEn: [
      'If the guest room is in South-West, use light white/sky-blue decor so guests do not dominate household energy.',
      'Orient guest beds with heads towards South or East and keep fresh air circulating.',
    ],
  },

  study: {
    best: ['NE', 'E', 'N', 'W'],
    neutral: ['NW'],
    bad: ['S', 'SW', 'SE', 'Center'],
    principleNe: 'ईशान, पूर्व र उत्तर दिशा बुध (बुद्धि) र बृहस्पति (ज्ञान) को क्षेत्र भएकाले अध्ययन कक्ष यहाँ हुँदा एकाग्रता र स्मरणशक्ति तीव्र हुन्छ।',
    principleEn: 'North, East, and North-East enhance Mercury and Jupiter energies for razor-sharp focus and academic excellence.',
    favorableTipsNe: [
      'पढ्ने टेबुल यसरी राख्नुहोस् कि विद्यार्थीको मुख पूर्व वा उत्तर दिशातर्फ फर्कियोस्।',
      'किताबको र्‍याक दक्षिण वा पश्चिम भित्तामा राख्नुहोस् र टेबुलमाथि बिम (Beam) नपरोस्।',
    ],
    favorableTipsEn: [
      'Position the study desk so you face East or North while studying.',
      'Place heavy bookshelves on the South or West walls and avoid sitting directly under an overhead beam.',
    ],
    remediesNe: [
      'अध्ययन टेबुल दक्षिण वा नैऋत्यमा परेमा पढ्दाखेरि कुर्सी घुमाएर पूर्व वा उत्तर मुख फर्काउनुहोस्।',
      'टेबुलको ईशान कुनामा सरस्वतीको चित्र, क्रिस्टल पिरमिड वा हरियो बिरुवा (Lucky Bamboo) राख्नुहोस्।',
      'कोठामा हल्का हरियो (पस्ता ग्रीन), क्रिम वा हल्का पहेँलो रङ प्रयोग गर्दा एकाग्रता बढ्छ।',
    ],
    remediesEn: [
      'Rotate the study chair so you face East or North even if the room is in South or SW.',
      'Place a Saraswati symbol, clear quartz pyramid, or small green plant on the NE corner of the desk.',
      'Use pale green, cream, or soft yellow wall colors to stimulate intellect.',
    ],
  },

  kids_room: {
    best: ['W', 'NW', 'N', 'E'],
    neutral: ['NE'],
    bad: ['SW', 'S', 'SE', 'Center'],
    principleNe: 'पश्चिम (वरुण) र वायव्य बालकहरूको विकास, रचनात्मकता र पठनपाठनका लागि शुभ मानिन्छ।',
    principleEn: 'West and North-West nurture creativity, growth, and restful routines for children.',
    favorableTipsNe: [
      'बच्चाको सुत्ने सिरान पूर्व वा दक्षिण राख्नुहोस् र अध्ययन टेबुल पूर्वमुखी बनाउनुहोस्।',
      'कोठामा उज्यालो र रमाइलो हरियो, आकाशी वा क्रिम रङ प्रयोग गर्नुहोस्।',
    ],
    favorableTipsEn: [
      'Keep the headboard East or South and study desk facing East.',
      'Use cheerful pastel green, sky blue, or cream tones.',
    ],
    remediesNe: [
      'बच्चाको कोठा नैऋत्य वा आग्नेयमा भएमा रातो/गहिरो कालो रङ नलगाई हल्का हरियो वा क्रिम रङ प्रयोग गर्नुहोस्।',
      'कोठाको उत्तर-पूर्व कुनामा ग्लोब वा ज्ञानवर्द्धक चित्र राख्नुहोस् र इलेक्ट्रोनिक ग्याजेट कम राख्नुहोस्।',
    ],
    remediesEn: [
      'Avoid harsh red or dark black colors; repaint with soothing pastel green or ivory.',
      'Keep electronics away from the headboard and place an educational globe in the NE corner.',
    ],
  },

  living: {
    best: ['NE', 'N', 'E', 'NW'],
    neutral: ['W'],
    bad: ['SW', 'S', 'SE', 'Center'],
    principleNe: 'बैठक कोठा ईशान, उत्तर वा पूर्वमा हुँदा सामाजिक सम्बन्ध, सकारात्मक संवाद र पारिवारिक एकता बढ्छ।',
    principleEn: 'A North, East, or North-East living hall attracts warmth, social harmony, and uplifting conversations.',
    favorableTipsNe: [
      'भारी सोफा दक्षिण वा पश्चिम भित्तामा राख्नुहोस् र घरमूली बस्दा पूर्व वा उत्तर मुख फर्किने गरी बस्नुहोस्।',
      'टिभी वा इलेक्ट्रोनिक्स आग्नेय कुनामा राख्नु शुभ हुन्छ।',
    ],
    favorableTipsEn: [
      'Place heavy sofas along South or West walls so the host faces North or East.',
      'Position television and entertainment units in the South-East corner.',
    ],
    remediesNe: [
      'बैठक कोठा दक्षिण वा नैऋत्यमा परेमा उत्तर-पूर्वी भित्तामा ७ वटा दौडिरहेका सेता घोडा वा उज्यालो सूर्योदयको चित्र लगाउनुहोस्।',
      'कोठाको बीच भाग खाली राख्नुहोस् र सफा क्रिस्टल वा पहेँलो फूलदान सजाउनुहोस्।',
    ],
    remediesEn: [
      'Hang a bright sunrise or soothing landscape painting on the North/East wall.',
      'Keep the center of the living area open and uncluttered.',
    ],
  },

  dining: {
    best: ['W', 'E', 'N'],
    neutral: ['NW', 'S'],
    bad: ['SW', 'NE', 'SE', 'Center'],
    principleNe: 'पश्चिम वा पूर्व दिशाको भोजन कक्षले स्वस्थ पाचन र परिवारमा सद्भाव बढाउँछ।',
    principleEn: 'West or East dining areas foster healthy digestion and joyful family nourishment.',
    favorableTipsNe: [
      'भोजन टेबुल वर्गाकार वा आयताकार (Square/Rectangle) राख्नुहोस् र खाना खाँदा पूर्व वा उत्तर मुख फर्काउनुहोस्।',
      'भोजन टेबुलको उत्तर वा पूर्व भित्तामा सिसा (Mirror) राख्दा समृद्धि झल्किन्छ।',
    ],
    favorableTipsEn: [
      'Use a square or rectangular wooden dining table and face East or North while eating.',
      'Avoid placing the dining room directly in front of the main toilet.',
    ],
    remediesNe: [
      'यदि भोजन कक्ष अशुभ दिशामा भएमा टेबुलमा हल्का सुन्तला/क्रिम रङको टेबुल-क्लोथ र ताजा फलफूलको कचौरा राख्नुहोस्।',
      'भोजन कक्षमा शौचालयको ढोका नदेखिने गरी पर्दा वा पार्टिसन प्रयोग गर्नुहोस्।',
    ],
    remediesEn: [
      'Keep a bowl of fresh fruit on the dining table and use warm cream/peach table linens.',
      'Use a screen or door closure if a bathroom door faces the dining area.',
    ],
  },

  toilet: {
    best: ['NW', 'W', 'S'],
    neutral: ['SE'],
    bad: ['NE', 'N', 'E', 'SW', 'Center'],
    principleNe: 'वायव्य (NW) वा पश्चिम विसर्जन एवं निकासको क्षेत्र भएकाले शौचालय यहाँ राख्नु सुरक्षित हुन्छ। ईशान (NE) र ब्रह्मस्थानमा कहिल्यै नबनाउनुहोस्।',
    principleEn: 'North-West or West suits waste disposal; strictly avoid North-East and Brahmasthan.',
    favorableTipsNe: [
      'कमोड (WC) को दिशा उत्तर-दक्षिण अक्षमा राख्नुहोस् (बस्दा मुख उत्तर वा दक्षिण होस्)।',
      'शौचालयको ढोका सधैं बन्द राख्नुहोस् र राम्रो भेन्टिलेसन/एक्जस्ट फ्यान राख्नुहोस्।',
    ],
    favorableTipsEn: [
      'Align the WC seat along the North-South axis and keep the toilet door shut when unused.',
      'Ensure strong exhaust ventilation and natural light.',
    ],
    remediesNe: [
      'शौचालयमा सिसाको कचौरामा खडा समुद्री नुन (Rock Salt) राख्नुहोस् र प्रत्येक हप्ता परिवर्तन गर्नुहोस्।',
      'ढोका बाहिर वा भित्र माथि तामाको वास्तु स्ट्रिप (Copper/Brass Strip) वा पिरमिड जडान गर्नुहोस्।',
      'ईशान वा नैऋत्यमा शौचालय परेमा भित्तामा हल्का सेतो/क्रिम रङ लगाउनुहोस् र हरियो कोठा-बिरुवा राख्नुहोस्।',
    ],
    remediesEn: [
      'Keep a glass bowl of unrefined sea/rock salt inside and replace it weekly to absorb negativity.',
      'Install a copper or brass Vastu tape/strip along the bathroom doorframe.',
      'Paint walls crisp white/cream and keep an air-purifying indoor plant.',
    ],
    doshaHighlightsNe: {
      NE: {
        dosha: 'ईशान शौचालय महादोष',
        reason: 'पवित्र देवस्थान ईशानमा शौचालय हुँदा मानसिक अशान्ति, निर्णय क्षमतामा कमी र स्वास्थ्य/सन्तान बाधा आउन सक्छ।',
        extraRemedy: 'यो शौचालय प्रयोग कम गर्नुहोस्, तामा/पहेँलो टेपले चारैतिर सीमाबद्ध गर्नुहोस् र नुनको कचौरा अनिवार्य राख्नुहोस्।',
      },
      SW: {
        dosha: 'नैऋत्य शौचालय दोष',
        reason: 'स्थायित्वको कुना नैऋत्यमा शौचालय हुँदा बचत नटिक्ने र घरमूलीको स्वास्थ्य प्रभावित हुने सम्भावना हुन्छ।',
        extraRemedy: 'पित्तल वा पहेँलो रङको पट्टी (Brass/Yellow Tape) शौचालय वरिपरि भुइँमा लगाउनुहोस्।',
      },
    },
  },

  bathroom: {
    best: ['NW', 'W', 'S'],
    neutral: ['SE'],
    bad: ['NE', 'N', 'E', 'SW', 'Center'],
    principleNe: 'वायव्य वा पश्चिम दिशामा शौचालय/स्नानघर राख्नु वास्तु सम्मत हुन्छ।',
    principleEn: 'North-West or West is suitable for toilets and bathrooms.',
    favorableTipsNe: [
      'स्नानघर र शौचालय सम्भव भएसम्म अलग राख्नुहोस् र निकास उत्तर वा पूर्वतर्फ दिनुहोस्।',
    ],
    favorableTipsEn: [
      'Keep the bathing area dry, ventilated, and drained towards North or East.',
    ],
    remediesNe: [
      'बाथरूममा सिसाको कचौरामा खडा नुन (Rock Salt) राख्नुहोस् र प्रत्येक हप्ता फेर्नुहोस्।',
      'ढोका सधैं बन्द राख्नुहोस् र एक्जस्ट फ्यान चालु राख्नुहोस्।',
    ],
    remediesEn: [
      'Keep a glass bowl of rock salt inside and replace it weekly.',
      'Always keep the door closed and maintain proper ventilation.',
    ],
  },

  septic_tank: {
    best: ['NW', 'W'],
    neutral: ['N', 'S'],
    bad: ['NE', 'SW', 'SE', 'E', 'Center'],
    principleNe: 'सेप्टिक ट्याङ्की वा ढल निकासका लागि वायव्य कोण (NW — उत्तर र उत्तर-पश्चिम बीचको भाग) वा पश्चिम सर्वोत्तम मानिन्छ।',
    principleEn: 'The ideal zone for a septic tank is North-West (between North and West) or West.',
    favorableTipsNe: [
      'ट्याङ्की भवनको भित्तासँग नजोडी कम्तीमा १-२ फिट अलग जमीनमा बनाउनुहोस्।',
      'निकास पाइप उत्तर वा पश्चिमतर्फ बग्ने गरी राख्नुहोस् र समयमै सरसफाइ गर्नुहोस्।',
    ],
    favorableTipsEn: [
      'Keep the septic tank slightly detached from the main plinth wall and ensure smooth outflow.',
    ],
    remediesNe: [
      'यदि सेप्टिक ट्याङ्की ईशान (NE), आग्नेय (SE) वा नैऋत्य (SW) मा बनेको छ भने ट्याङ्कीको ढक्कन वरिपरि पहेँलो/तामा वा स्टीलको वास्तु पट्टी राख्नुहोस्।',
      'ट्याङ्कीमाथि सिसा वा भारी पूजा स्थान नबनाउनुहोस् र नजिकै तुलसी वा हरियो बिरुवा रोप्नुहोस् (ईशानमा भए ट्याङ्की सार्ने विकल्प उत्तम)।',
      'ट्याङ्कीको चार कुनामा वास्तु ऊर्जा सन्तुलन पिरामिड/धातु किला विशेषज्ञ सल्लाहअनुसार राख्नुहोस्।',
    ],
    remediesEn: [
      'Encircle the septic tank manhole boundary with an appropriate metallic Vastu strip (copper/brass/steel based on zone).',
      'Avoid placing sleeping beds or altars directly above the septic tank zone.',
    ],
    doshaHighlightsNe: {
      NE: {
        dosha: 'ईशान सेप्टिक ट्याङ्की महादोष',
        reason: 'जल र आध्यात्मिक ऊर्जाको मुहान ईशानमा फोहोर ट्याङ्की हुँदा गम्भीर आर्थिक क्षति र स्वास्थ्य समस्या आउन सक्छ।',
        extraRemedy: 'सम्भव भए ट्याङ्की खाली गरी वायव्यमा सार्नुहोस्; तत्कालका लागि सेतो/पहेँलो ढुङ्गा र तामा-एल्युमिनियम पट्टीद्वारा ऊर्जा शील गर्नुहोस्।',
      },
      SW: {
        dosha: 'नैऋत्य सेप्टिक ट्याङ्की दोष',
        reason: 'पृथ्वीको भारी कुनामा खाल्डो वा फोहोर ट्याङ्की हुँदा पितृदोष, अस्थिरता र व्यापारिक हानि हुन सक्छ।',
        extraRemedy: 'ट्याङ्की वरिपरि पित्तल (Brass) वा पहेँलो टेप लगाउनुहोस् र ट्याङ्कीमाथि पहेँलो रङ प्रयोग गर्नुहोस्।',
      },
    },
  },

  underground_tank: {
    best: ['NE', 'N', 'E'],
    neutral: ['NW'],
    bad: ['SW', 'SE', 'S', 'W', 'Center'],
    principleNe: 'भूमिगत पानी ट्याङ्की (Underground Tank), इनार वा बोरिङ जल तत्वको दिशा ईशान (NE), उत्तर वा पूर्वमा हुनु अत्यन्त फलदायी र धनदायक हुन्छ।',
    principleEn: 'Underground water sumps, wells, and borewells flourish in North-East, North, or East (Water zones).',
    favorableTipsNe: [
      'भूमिगत ट्याङ्की ईशान कुनाको ठीक मध्यविन्दु (Diagonal Line) थोरै छलेर ईशानको उत्तर वा पूर्व भागमा राख्नु सर्वोत्तम हुन्छ।',
      'ट्याङ्की सधैं सफा राख्नुहोस् र पानी चुहिन नदिनुहोस्।',
    ],
    favorableTipsEn: [
      'Position the underground sump slightly off the exact corner diagonal in the North-East, North, or East sector.',
      'Ensure zero leakage and clean water circulation.',
    ],
    remediesNe: [
      'यदि भूमिगत ट्याङ्की नैऋत्य (SW) वा आग्नेय (SE) मा परेको छ भने ट्याङ्कीमाथि भारी बिरुवा वा पहेँलो पत्थर राख्नुहोस् र ईशान कुनामा सानो पानीको फोहोर वा घडा/कछुवा राख्नुहोस्।',
      'दक्षिण वा आग्नेय ट्याङ्कीमा रातो रङको बार्डर वा तामाको तारद्वारा ऊर्जा सन्तुलन गर्नुहोस्।',
      'सम्भव भए दैनिक पूजा वा पिउने पानीको मुहान ईशान तर्फबाट छुट्टै राख्नुहोस्।',
    ],
    remediesEn: [
      'If located in South-West or South-East, place an earth/fire balancing element and keep a small clean water urn or fountain in the North-East.',
      'Paint the lid/border in warm earthy tones (for SW) or pale green/copper strip (for SE).',
    ],
    doshaHighlightsNe: {
      SW: {
        dosha: 'नैऋत्य भूमिगत खाल्डो / पानी दोष',
        reason: 'पृथ्वीको उच्च स्थान नैऋत्यमा पानीको खाल्डो हुँदा ऋण, रोग र पारिवारिक तनाव बढ्न सक्छ।',
        extraRemedy: 'ईशान दिशामा पानीको अर्को सानो स्रोत (वा मटका) राख्नुहोस् र नैऋत्य ट्याङ्की वरिपरि पहेँलो/खैरो पट्टी राख्नुहोस्।',
      },
      SE: {
        dosha: 'आग्नेय जल ट्याङ्की दोष',
        reason: 'अग्नि कुनामा भूमिगत पानी हुँदा धन आगमनमा अवरोध र स्त्री स्वास्थ्यमा समस्या आउन सक्छ।',
        extraRemedy: 'ट्याङ्की र भान्छा बीच हरियो/तामाको विभाजन पट्टी राख्नुहोस्।',
      },
    },
  },

  overhead_tank: {
    best: ['SW', 'W', 'S'],
    neutral: ['NW'],
    bad: ['NE', 'N', 'E', 'SE', 'Center'],
    principleNe: 'छतमाथि राखिने पानी ट्याङ्की (Overhead Tank) भारी हुने भएकाले पृथ्वी तत्वको नैऋत्य (SW), पश्चिम वा दक्षिण छतमा राख्नु सर्वोत्तम हुन्छ।',
    principleEn: 'Heavy overhead water tanks should rest on South-West, West, or South roofs to anchor Earth stability.',
    favorableTipsNe: [
      'ट्याङ्की सिधै छतमा नराखी १.५–२ फिट अग्लो सिमेन्टको स्ट्यान्ड बनाएर राख्नुहोस्।',
      'ट्याङ्कीको रङ कालो वा निलोको सट्टा हल्का पहेँलो, सेतो वा खैरो राख्नु अझ शुभ हुन्छ (SW मा पहेँलो/खैरो)।',
    ],
    favorableTipsEn: [
      'Elevate the overhead tank on a 1.5–2 ft concrete platform above the roof slab.',
      'Prefer cream, beige, or white tanks over black tanks.',
    ],
    remediesNe: [
      'यदि छतको पानी ट्याङ्की ईशान (NE) वा ब्रह्मस्थान (Center) मा राखिएको छ भने यसले वास्तुपुरुषको शिरमा भारी बोझ पार्दछ — सम्भव भए पक्का स्ट्यान्ड सारेर नैऋत्य वा पश्चिम लैजानुहोस्।',
      'तत्काल सार्न नसकिने अवस्थामा ट्याङ्कीको तल्लो भागमा तामाको पिरमिड र ईशान कोण हल्का राख्नुहोस्; नैऋत्य छतमा ट्याङ्कीभन्दा अग्लो संरचना (जस्तै स्टोर/पिलर) बनाउनुहोस्।',
      'पानीको ट्याङ्कीबाट कहिल्यै पानी चुहिने (Leakage) नदिनुहोस्।',
    ],
    remediesEn: [
      'An overhead tank in the NE or Center puts excess weight on the Vastu Purusha head; relocate to SW/West if feasible.',
      'Ensure the South-West roof stays higher than the North-East, and fix any dripping taps or tank leaks immediately.',
    ],
  },

  staircase: {
    best: ['SW', 'S', 'W'],
    neutral: ['SE', 'NW'],
    bad: ['NE', 'Center', 'N', 'E'],
    principleNe: 'सिँढी (भर्याङ) घरको भारी संरचना भएकाले नैऋत्य, दक्षिण वा पश्चिममा बनाउनु र चढ्दा घडीको सुई घुम्ने दिशा (Clockwise) र खुट्किला संख्या विषम (Odd: १५, १७, १९, २१...) राख्नु शुभ हुन्छ।',
    principleEn: 'Staircases carry structural weight and suit South-West, South, or West with clockwise turns and odd step counts.',
    favorableTipsNe: [
      'माथि चढ्दा दायाँतर्फ घुम्ने (Clockwise) सिँढी बनाउनुहोस् र कुल खुट्किला ३ ले भाग गर्दा २ बाँकी रहने विषम संख्या (११, १७, २३ आदि) राख्नुहोस्।',
      'सिँढीमुनि पूजा कोठा, भान्छा वा सेफ कहिल्यै नराख्नुहोस्।',
    ],
    favorableTipsEn: [
      'Ascend turning clockwise with odd number of steps (e.g., 15, 17, 19, 21).',
      'Never build a kitchen or altar underneath the staircase.',
    ],
    remediesNe: [
      'ईशान वा ब्रह्मस्थानमा सिँढी परेमा सिँढीको सुरु र अन्त्यको खुट्किला मुनि तामाको वास्तु पिरमिड वा स्वस्तिक जडान गर्नुहोस्।',
      'यदि सिँढी उल्टो (Anti-clockwise) घुम्ने छ भने भित्तामा हल्का ऐना वा क्रिस्टल रङको प्रयोग गरी प्रकाश बढाउनुहोस्।',
      'सिँढीमुनिको खाली ठाउँ अँध्यारो वा फोहोर नराखी उज्यालो र सफा स्टोरका रूपमा मात्र प्रयोग गर्नुहोस्।',
    ],
    remediesEn: [
      'If located in NE or Center, place copper Vastu pyramids under the first and last steps.',
      'Keep the area under the stairs bright and clean; never leave clutter or shoes piled there.',
    ],
    doshaHighlightsNe: {
      Center: {
        dosha: 'ब्रह्मस्थान सिँढी दोष',
        reason: 'घरको ठीक बीच (ब्रह्मस्थान) मा सिँढी हुँदा ऊर्जा प्रवाह अवरुद्ध भई स्वास्थ्य र पारिवारिक तनाव आउन सक्छ।',
        extraRemedy: 'सिँढीमा हल्का सेतो/क्रिम रङ लगाउनुहोस् र उज्यालो राख्नुहोस्; भारी सामान सिँढीमुनि नराख्नुहोस्।',
      },
      NE: {
        dosha: 'ईशान सिँढी दोष',
        reason: 'हल्का र खुला राख्नुपर्ने ईशान कोणमा भारी सिँढी हुँदा मानसिक बोझ र प्रगति अवरोध हुन सक्छ।',
        extraRemedy: 'ईशान भित्तामा सफा उज्यालो बत्ती र सिँढीको फेदमा तामाको स्वस्तिक राख्नुहोस्।',
      },
    },
  },

  locker: {
    best: ['N', 'NE', 'E'],
    neutral: ['SW', 'NW', 'Center'],
    bad: ['S', 'SE'],
    principleNe: 'सन्दुक वा ढुकुटी (Cash Locker) उत्तर दिशातर्फ मुख खुल्ने गरी राख्दा कुबेरको कृपाले धन सञ्चय र बचत वृद्धि हुन्छ।',
    principleEn: 'Positioning cash lockers opening towards North (Kubera zone) protects and multiplies wealth.',
    favorableTipsNe: [
      'दराज नैऋत्य भित्तामा अड्याएर त्यसको ढोका उत्तरतर्फ खुल्ने गरी राख्नु पनि अत्यन्त श्रेष्ठ मानिन्छ।',
      'ढुकुटीभित्र रातो वा पहेँलो कपडामा श्रीयन्त्र, कुबेर यन्त्र र चाँदीको सिक्का राख्नुहोस्।',
    ],
    favorableTipsEn: [
      'Placing the safe against the SW wall opening towards North is ideal for stability and inflow.',
      'Keep a Shree Yantra or Kuber Yantra inside on clean red or yellow cloth.',
    ],
    remediesNe: [
      'यदि ढुकुटी दक्षिण वा आग्नेयमा छ भने दराजको ढोका उत्तर वा पूर्व फर्कने गरी घुमाउनुहोस्।',
      'ढुकुटी भित्रपट्टि उत्तर वा पूर्व भित्ता प्रतिबिम्बित हुने सानो सिसा (Mirror) राख्नुहोस् र कुबेर यन्त्र स्थापना गर्नुहोस्।',
    ],
    remediesEn: [
      'Rotate the locker so its door opens towards North or East.',
      'Place a small mirror inside facing the cash to symbolically double wealth.',
    ],
  },

  store: {
    best: ['SW', 'W', 'NW', 'S'],
    neutral: ['SE'],
    bad: ['NE', 'E', 'N', 'Center'],
    principleNe: 'भण्डार वा स्टोर कोठामा भारी र अतिरिक्त सामान रहने भएकाले नैऋत्य, पश्चिम वा वायव्य दिशा उपयुक्त हुन्छ।',
    principleEn: 'Heavy storage belongs in South-West, West, or North-West (never in the light NE/Center zones).',
    favorableTipsNe: [
      'अन्न र रासन भण्डार वायव्य वा पश्चिममा र भारी सामान नैऋत्यमा राख्नु शुभ हुन्छ।',
    ],
    favorableTipsEn: [
      'Store grains in North-West/West and heavy household items in South-West.',
    ],
    remediesNe: [
      'स्टोर कोठा ईशान वा उत्तरमा परेमा त्यहाँ पुराना, फुटेका वा काम नलाग्ने सामान र फोहोर कहिल्यै नजम्मा गर्नुहोस्।',
      'कोठामा उज्यालो बत्ती र हल्का सेतो/पहेँलो रङ राखी स्वच्छ राख्नुहोस्।',
    ],
    remediesEn: [
      'If your store room is in NE or North, declutter immediately and never keep broken or unused junk there.',
      'Maintain bright lighting and white/yellow tones.',
    ],
  },

  parking: {
    best: ['NW', 'SE', 'E'],
    neutral: ['N', 'W'],
    bad: ['SW', 'NE', 'Center', 'S'],
    principleNe: 'सवारी साधन गतिशील तत्व (वायु) सँग सम्बन्धित भएकाले वायव्य (NW) र आग्नेय (SE) ग्यारेज/पार्किङका लागि श्रेष्ठ हुन्छन्।',
    principleEn: 'Vehicles represent movement (Air/Fire), making North-West and South-East ideal for garages and parking.',
    favorableTipsNe: [
      'गाडी वा बाइक पार्क गर्दा गाडीको अगाडिको भाग उत्तर वा पूर्व फर्काएर राख्नु शुभ हुन्छ।',
    ],
    favorableTipsEn: [
      'Park vehicles facing North or East inside a North-West or South-East garage.',
    ],
    remediesNe: [
      'यदि पार्किङ ईशान वा नैऋत्यमा छ भने छत हलुका (टिन वा पारदर्शी शेड) राख्नुहोस् र रङ हल्का सेतो/खैरो प्रयोग गर्नुहोस्।',
      'ग्यारेज सधैं सफा राख्नुहोस् र तेल/मोबिल पोखिन नदिनुहोस्।',
    ],
    remediesEn: [
      'Use a lightweight roof in NE parking and keep the garage clean and oil-free.',
    ],
  },

  balcony: {
    best: ['N', 'E', 'NE'],
    neutral: ['NW'],
    bad: ['SW', 'S', 'SE', 'W', 'Center'],
    principleNe: 'पूर्व, उत्तर र ईशानमा बाल्कोनी वा खुला बरण्डा हुँदा बिहानी सूर्यको किरण र स्वच्छ हावा घरभित्र सहजै प्रवेश गर्छ।',
    principleEn: 'East, North, and North-East balconies welcome morning sunlight and positive cosmic Prana.',
    favorableTipsNe: [
      'बाल्कोनीमा तुलसी, मनिप्लान्ट र हल्का फूलका गमला राख्नुहोस्; भारी ढुङ्गा/समान नराख्नुहोस्।',
    ],
    favorableTipsEn: [
      'Decorate with lightweight flowering plants or Tulsi; avoid heavy clutter.',
    ],
    remediesNe: [
      'दक्षिण वा नैऋत्यमा बाल्कोनी भएमा त्यहाँ चकमन्न पारदर्शी खुलापन धेरै नराखी भारी गमला, चिक वा मोटो पर्दा प्रयोग गर्नुहोस्।',
    ],
    remediesEn: [
      'If a balcony faces South or SW, place heavier planters and bamboo blinds to balance afternoon heat.',
    ],
  },

  garden: {
    best: ['NE', 'N', 'E'],
    neutral: ['NW', 'W'],
    bad: ['SW', 'S', 'SE', 'Center'],
    principleNe: 'घरको उत्तर, पूर्व वा ईशान आँगनमा तुलसी मठ, दुबो र होचा सुगन्धित फूल बगैँचा हुनु अत्यन्त शुभ मानिन्छ।',
    principleEn: 'Gardens, lawns, and Tulsi altars flourish in the North, East, and North-East yards.',
    favorableTipsNe: [
      'ईशान र पूर्वमा ठूला रुख नलगाई तुलसी, गुलाब, चमेली जस्ता होचा बिरुवा लगाउनुहोस्; ठूला रुख दक्षिण वा पश्चिममा रोप्नुहोस्।',
    ],
    favorableTipsEn: [
      'Keep NE and East gardens low with Tulsi and herbs; plant tall trees in the South or West.',
    ],
    remediesNe: [
      'बगैँचामा काँडेदार बिरुवा (क्याक्टस आदि) नरोप्नुहोस्; सुख्खा पात नियमित सफा गर्नुहोस्।',
      'दक्षिण वा नैऋत्यमा सानो हरियो बगैँचा भए त्यहाँ अग्ला बिरुवा वा बाँस रोपेर सन्तुलन मिलाउनुहोस्।',
    ],
    remediesEn: [
      'Avoid thorny cactus plants in home yards and keep dried leaves cleared.',
      'Grow taller green shrubs if the garden lies in the South or South-West.',
    ],
  },
};

export function analyzeVastuPlacement(
  roomType: VastuRoomType,
  direction: VastuDirectionCode,
  lang: Language = 'ne'
): VastuAnalysisResult {
  const isNe = lang === 'ne';
  const normalizedRoom = roomType === 'bathroom' ? 'toilet' : roomType;
  const rule = VASTU_RULES[normalizedRoom] || VASTU_RULES[roomType] || VASTU_RULES.entrance;
  const dirMeta = VASTU_DIRECTIONS_MAP[direction] || VASTU_DIRECTIONS_MAP.NE;

  const isBest = rule.best.includes(direction);
  const isBad = rule.bad.includes(direction);

  let status: 'favorable' | 'neutral' | 'unfavorable' = 'neutral';
  let title = isNe
    ? `सन्तुलित वास्तु स्थिति (${dirMeta.shortNe})`
    : `Balanced Vastu Placement (${dirMeta.fullEn})`;
  let description = isNe
    ? `${dirMeta.fullNe} दिशामा यो स्थान मध्यम फलदायी मानिन्छ। ${rule.principleNe}`
    : `${dirMeta.fullEn} gives moderate harmony for this space. ${rule.principleEn}`;
  let doshaName: string | undefined;

  if (isBest) {
    status = 'favorable';
    title = isNe
      ? `अति शुभ एवं वास्तु सम्मत (${dirMeta.shortNe})`
      : `Highly Auspicious Alignment (${dirMeta.fullEn})`;
    description = isNe
      ? `${dirMeta.fullNe} दिशामा यो स्थान सर्वोत्तम र शास्त्रसम्मत मानिन्छ। ${rule.principleNe}`
      : `${dirMeta.fullEn} is an ideal Vastu zone for this space. ${rule.principleEn}`;
  } else if (isBad) {
    status = 'unfavorable';
    const specificHighlight = isNe
      ? rule.doshaHighlightsNe?.[direction]
      : rule.doshaHighlightsEn?.[direction];
    doshaName = specificHighlight?.dosha || (isNe ? `${dirMeta.shortNe} वास्तु दोष` : `${dirMeta.fullEn} Dosha`);
    title = isNe
      ? `${doshaName} — सावधानी र निवारण आवश्यक`
      : `${doshaName} — Energy Imbalance`;
    description = isNe
      ? specificHighlight?.reason ||
        `${dirMeta.fullNe} दिशामा यो स्थान पर्दा पञ्चतत्व असन्तुलन हुन सक्छ। ${rule.principleNe}`
      : specificHighlight?.reason ||
        `Placing this space in ${dirMeta.fullEn} creates elemental imbalance. ${rule.principleEn}`;
  }

  const idealDirections = rule.best.map((code) =>
    isNe ? VASTU_DIRECTIONS_MAP[code]?.shortNe || code : VASTU_DIRECTIONS_MAP[code]?.fullEn || code
  );

  const specificExtraRemedy = isNe
    ? rule.doshaHighlightsNe?.[direction]?.extraRemedy
    : rule.doshaHighlightsEn?.[direction]?.extraRemedy;

  const baseRemedies = isNe ? rule.remediesNe : rule.remediesEn;
  const remedies = isBest
    ? (isNe ? rule.favorableTipsNe : rule.favorableTipsEn)
    : specificExtraRemedy
    ? [specificExtraRemedy, ...baseRemedies]
    : baseRemedies;

  return {
    status,
    title,
    description,
    doshaName,
    remedies,
    enhancementTips: isNe ? rule.favorableTipsNe : rule.favorableTipsEn,
    element: isNe ? dirMeta.elementNe : dirMeta.elementEn,
    idealDirections,
    idealDirectionCodes: rule.best,
    neutralDirectionCodes: rule.neutral,
    badDirectionCodes: rule.bad,
    vastuPrinciple: isNe ? rule.principleNe : rule.principleEn,
  };
}
