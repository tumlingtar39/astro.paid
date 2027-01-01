export interface GotrawaliEntry {
  id: string;
  gotra: string;
  gotraEn: string;
  aliases: string[];
  lineageGroup: 'saptarishi' | 'angiras' | 'bhrigu' | 'vishwamitra' | 'other';
  lineageLabelNe: string;
  lineageLabelEn: string;
  pravara: string;
  pravaraRishis: string[];
  pravaraCountNe: string; // e.g., 'त्रिप्रवर (त्र्यार्षेय)' | 'पञ्चप्रवर (पञ्चार्षेय)'
  moolRishi: string;
  veda: string;
  shakha: string;
  sutra: string;
  sagotraRuleNe: string;
  surnames: string[];
  surnamesEn: string[];
}

export const GOTRAWALI_DATA: GotrawaliEntry[] = [
  {
    id: 'kashyapa',
    gotra: 'कश्यप',
    gotraEn: 'Kashyapa',
    aliases: ['काश्यप', 'कस्यप', 'kashyap', 'kashyapa'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'सप्तर्षि (कश्यप वंश)',
    lineageLabelEn: 'Saptarishi (Kashyapa)',
    pravara: 'कश्यप, अवत्सार, नैध्रुव (त्रिप्रवर)',
    pravaraRishis: ['कश्यप', 'अवत्सार', 'नैध्रुव (वा असित/रेभ)'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कश्यप (मरीचि पुत्र)',
    veda: 'शुक्ल यजुर्वेद / सामवेद',
    shakha: 'माध्यन्दिनीय / कौथुमी',
    sutra: 'कात्यायन / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'कश्यप, अवत्सार र शाण्डिल्य शाखाहरूबीच सगोत्र तथा समानप्रवर विवाह निषेध मानिन्छ। निर्णयसिन्धुअनुसार गोत्र स्पष्ट नखुलेका वा छुटेका थरलाई परम्परागत रूपमा काश्यप गोत्रमा मिलाउने प्रचलन छ।',
    surnames: [
      'अधिकारी', 'अधिकारी (भँडारे)', 'अधिकारी (खिलचिने)', 'अधिकारी (कौवाली)',
      'घिमिरे', 'घिमिरे (बूढीपोला)', 'घिमिरे (चितापखाला)', 'घिमिरे (चितिखोले)',
      'घिमिरे (बुढियाल)', 'घिमिरे (रुमाले)', 'थापा (बगाले / गोदार)', 'रायमाझी',
      'पाण्डे (बगाले)', 'शाह / शाही', 'चन्द', 'रावल', 'बोगटी', 'बुढाथोकी',
      'भण्डारी', 'देवकोटा', 'पनेरु', 'लम्साल', 'कुँवर', 'चौलागाईं', 'बास्तोला',
      'सिलवाल', 'ओझा', 'गड्तौला', 'बडु', 'सञ्जेल', 'जोशी', 'झा', 'मिश्र',
      'गौली', 'गोदार', 'बानियाँ', 'मगर (कश्यप शाखा)', 'श्रेष्ठ (कश्यप शाखा)'
    ],
    surnamesEn: [
      'adhikari', 'bhandare', 'khilchine', 'kauwali', 'ghimire', 'budhipola', 'chitapakhala',
      'chitikhale', 'budhiyal', 'rumale', 'thapa', 'bagale', 'godar', 'rayamajhi', 'pandey',
      'pande', 'shah', 'shahi', 'chand', 'rawal', 'bogati', 'budhathoki', 'bhandari',
      'devkota', 'paneru', 'lamsal', 'kunwar', 'chaulagain', 'bastola', 'silwal', 'ojha',
      'gadtaula', 'badu', 'sanjel', 'joshi', 'jha', 'mishra', 'gauli', 'baniya', 'shrestha'
    ],
  },
  {
    id: 'bharadwaja',
    gotra: 'भारद्वाज',
    gotraEn: 'Bharadwaja',
    aliases: ['भरद्वाज', 'भारद्वज', 'bharadwaj', 'bhardwaj'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (भारद्वाज वंश)',
    lineageLabelEn: 'Angiras (Bharadwaja)',
    pravara: 'आङ्गिरस, बार्हस्पत्य, भारद्वाज (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'बार्हस्पत्य', 'भारद्वाज'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि भारद्वाज (बृहस्पति पुत्र)',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय (वाजसनेयी)',
    sutra: 'पारस्कर गृह्यसूत्र / कात्यायन श्रौतसूत्र',
    sagotraRuleNe: 'भारद्वाज गोत्रीहरूको आङ्गिरस–बार्हस्पत्य–भारद्वाज त्रिप्रवर हुने भएकाले अन्य भारद्वाज तथा गर्ग/गौतम प्रवरसँग सप्रवर विचार गरिन्छ।',
    surnames: [
      'पोखरेल (पानी पोखरेल)', 'सुवेदी (स्वेदी / च्वै)', 'पन्त (पन्थ)', 'वाग्ले', 'चौलागाईं',
      'निरौला', 'संग्रौला', 'दुलाल', 'देवकोटा', 'सिटौला', 'बास्कोटा', 'अधिकारी', 'ओझा',
      'कँडेल (उपाध्याय / खड्का)', 'काप्री', 'कैनी', 'खाँ (ठकुरी)', 'खाँड', 'खनी', 'गेताल',
      'महाराजजी थापा', 'चम्करिया', 'चम्पाल', 'चिमरिया', 'चौधरी', 'चौहान', 'जम्लागाईं',
      'जुम्ली', 'जोशी', 'ठगुन्न', 'पन्थी', 'सिलवाल', 'बस्नेत (खप्तडी)', 'बुढाथोकी',
      'बिष्ट', 'खड्का', 'लोहनी', 'राउत', 'पाण्डे (खप्तडी)', 'सापकोटा', 'तिमिल्सिना',
      'तिवारी', 'द्विवेदी', 'चौबे', 'शुक्ला', 'चन्द (कुमाउनी / प्यूठानी / ठकुरी)',
      'मल्ल', 'राणा', 'थापा (सुयाल)', 'शेर्पाली', 'ओली', 'प्याकुरेल'
    ],
    surnamesEn: [
      'pokharel', 'pokhrel', 'subedi', 'swedi', 'pant', 'panta', 'panth', 'wagle', 'chaulagain',
      'niraula', 'sangraula', 'sangroula', 'dulal', 'devkota', 'sitaula', 'baskota', 'adhikari',
      'ojha', 'kandel', 'kapri', 'kaini', 'khadka', 'khand', 'khani', 'getal', 'thapa',
      'chamkariya', 'champal', 'chimariya', 'chaudhary', 'chauhan', 'jamlagain', 'jumli',
      'joshi', 'thagunna', 'panthi', 'silwal', 'basnet', 'budhathoki', 'bista', 'bist',
      'lohani', 'raut', 'pandey', 'pande', 'sapkota', 'timilsina', 'tiwari', 'dwivedi',
      'chaube', 'shukla', 'chand', 'malla', 'rana', 'sherpali', 'oli', 'pyakurel'
    ],
  },
  {
    id: 'vashistha',
    gotra: 'वशिष्ठ',
    gotraEn: 'Vashistha',
    aliases: ['बशिष्ठ', 'वसिष्ठ', 'बसिष्ठ', 'vashistha', 'bashistha', 'vasistha'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'सप्तर्षि (वशिष्ठ वंश)',
    lineageLabelEn: 'Saptarishi (Vashistha)',
    pravara: 'वशिष्ठ, शक्ति, पराशर (त्रिप्रवर)',
    pravaraRishis: ['वशिष्ठ', 'शक्ति', 'पराशर'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'ब्रह्मर्षि वशिष्ठ',
    veda: 'ऋग्वेद / शुक्ल यजुर्वेद',
    shakha: 'शाकल / माध्यन्दिनीय',
    sutra: 'आश्वलायन / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'वशिष्ठ र पराशर गोत्रमा समान ऋषि प्रवर (वशिष्ठ, शक्ति, पराशर) रहने परम्परा भएकाले विवाहमा प्रवर मिलान हेरिन्छ।',
    surnames: [
      'खरेल', 'भट्टराई', 'सुयल (थापा / घर्ती)', 'राउत', 'मुडभरी / मडवरी', 'चालिसे',
      'थाङ्सिङे (भण्डारी)', 'पल्लाकोटी', 'पाठक', 'केशरी', 'कसेरा', 'कारञ्जित', 'खनियाँ',
      'गाम्नागे', 'घर्ती', 'चलाउने', 'पन्त', 'बिष्ट', 'माझी', 'सोती', 'गैरे',
      'खनाल', 'भण्डारी', 'सिंखडा', 'दवाडी', 'खराल', 'बानियाँ',
      'पाण्डे', 'मल्ल', 'सेन', 'सिंह', 'कुँवर', 'राणा'
    ],
    surnamesEn: [
      'kharel', 'bhattarai', 'suyal', 'thapa', 'raut', 'mudbhari', 'madawari', 'chalise',
      'thangsinge', 'pallakoti', 'pathak', 'keshari', 'kasera', 'karanjit', 'khaniya',
      'gamnage', 'gharti', 'chalaune', 'pant', 'bista', 'majhi', 'soti', 'gaire',
      'khanal', 'bhandari', 'simkhada', 'dawadi', 'kharal', 'baniya',
      'pandey', 'malla', 'sen', 'singh', 'kunwar', 'rana'
    ],
  },
  {
    id: 'atreya',
    gotra: 'आत्रेय',
    gotraEn: 'Atreya',
    aliases: ['अत्रि', 'आत्रे', 'atreya', 'atri'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'सप्तर्षि (अत्रि वंश)',
    lineageLabelEn: 'Saptarishi (Atri)',
    pravara: 'आत्रेय, अर्चनानस, श्यावाश्व (त्रिप्रवर)',
    pravaraRishis: ['आत्रेय (अत्रि)', 'अर्चनानस', 'श्यावाश्व'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि अत्रि',
    veda: 'ऋग्वेद / शुक्ल यजुर्वेद',
    shakha: 'शाकल / माध्यन्दिनीय',
    sutra: 'आश्वलायन / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'अत्रि र आत्रेय एउटै ऋषि परम्पराका गोत्र भएकाले आत्रेय–अत्रि बीच सगोत्र विवाह वर्जित हुन्छ।',
    surnames: [
      'पौडेल', 'अर्याल (काला)', 'सिग्देल', 'चापागाईं', 'खतिवडा', 'गौतम', 'दवाडी', 'दुवाडी',
      'दुलाल', 'गेलाल', 'गैली (पाठक)', 'वस्ती', 'पुडासैनी', 'अधिकारी', 'पहारी', 'गोतामे',
      'गोदार', 'ठाडाराई', 'डाँगी', 'घोताने गुरुङ', 'अवस्थी', 'कठायत', 'कवारी',
      'खड्का (कालिकोटी)', 'कुलकर्णी (महाराष्ट्री)', 'बगाले (गोरा)', 'डोटेल', 'थलारी',
      'थापा (कालिकोटी / खुलाल / पुवार / बगाले / विहारे)', 'पमार क्षेत्री', 'बम',
      'राक्से ठकुरी', 'भट्ट (पाशुपत)', 'मड़ाती ठकुरी', 'मल्ल ठकुरी (अछामी / पर्वते / समाल)',
      'हमाल (काले / गोरे)', 'सोमवंशी (अछामी ठकुरी)', 'समाल', 'सन्देल', 'मैदाली',
      'यादव', 'रानाभाट', 'शाह ठकुरी (रास्कोटी समाल)', 'खत्री (के.सी.)', 'ओझा',
      'चन्द', 'मिश्र', 'कलौनी', 'पाठक', 'पोखरेल', 'पाण्डे'
    ],
    surnamesEn: [
      'poudel', 'paudel', 'aryal', 'sigdel', 'chapagain', 'khatiwada', 'gautam', 'dawadi',
      'duwadi', 'dulal', 'gelal', 'gaili', 'wasti', 'basti', 'pudasaini', 'adhikari',
      'pahari', 'gotame', 'godar', 'thadarai', 'dangi', 'ghotane', 'gurung', 'awasthi',
      'kathayat', 'kawari', 'khadka', 'kalikoti', 'kulkarni', 'bagale', 'dotel', 'thalari',
      'thapa', 'pamar', 'bam', 'rakse', 'bhatta', 'madati', 'malla', 'samal', 'hamal',
      'somavanshi', 'sandel', 'maidali', 'yadav', 'ranabhat', 'shah', 'raskoti', 'khatri',
      'kc', 'ojha', 'chand', 'mishra', 'kalauni', 'pathak', 'pokharel', 'pandey'
    ],
  },
  {
    id: 'kaundinya',
    gotra: 'कौण्डिन्य',
    gotraEn: 'Kaundinya',
    aliases: ['कौडिन्य', 'कोडिन्य', 'कौडिन्न', 'kaundinya', 'kaudinya'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'वशिष्ठ वंश (कौण्डिन्य शाखा)',
    lineageLabelEn: 'Vashistha (Kaundinya)',
    pravara: 'वशिष्ठ, मैत्रावरुण, कौण्डिन्य (त्रिप्रवर)',
    pravaraRishis: ['वशिष्ठ', 'मैत्रावरुण', 'कौण्डिन्य'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कौण्डिन्य',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'कात्यायन / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'कौण्डिन्य गोत्रीहरूको आदिप्रवर वशिष्ठ र मध्यप्रवर मैत्रावरुण हुन्छ; सगोत्र विवाह निषेध छ।',
    surnames: [
      'आचार्य (लम्जेल / भवावगी / दीक्षित)', 'गाग्ले', 'प्याकुरेल', 'सत्याल', 'पन्थी',
      'बास्कोटा / बाँस्कोटा', 'गैरे', 'न्यौपाने', 'त्रिताल', 'पराजुली', 'मरासिनी',
      'सापकोटा', 'गजुरेल', 'खड्का (कमलकोटे / लकाई)', 'भण्डारी (काला)', 'पाठक',
      'बन्जाडे', 'बञ्जरा', 'रावल', 'लम्जाल', 'बस्नेत (श्रीपाली)', 'थापा (वाग्ले / बगाले / खुलाल)',
      'पनेरु', 'पाँडे / पाण्डे', 'राणा', 'शाह / शाही'
    ],
    surnamesEn: [
      'acharya', 'lamjel', 'dixit', 'gagle', 'pyakurel', 'satyal', 'panthi', 'baskota',
      'gaire', 'nyaupane', 'neupane', 'trital', 'parajuli', 'marasini', 'sapkota',
      'gajurel', 'khadka', 'kamalkote', 'lakai', 'bhandari', 'pathak', 'banjade',
      'banjara', 'rawal', 'lamjal', 'basnet', 'thapa', 'paneru', 'pande', 'pandey',
      'rana', 'shah', 'shahi'
    ],
  },
  {
    id: 'vishwamitra',
    gotra: 'विश्वामित्र',
    gotraEn: 'Vishwamitra',
    aliases: ['विस्वामित्र', 'कुशिक', 'vishwamitra', 'biswamitra'],
    lineageGroup: 'vishwamitra',
    lineageLabelNe: 'विश्वामित्र (कौशिक वंश)',
    lineageLabelEn: 'Vishwamitra Lineage',
    pravara: 'विश्वामित्र, देवरात, औदल (त्रिप्रवर)',
    pravaraRishis: ['विश्वामित्र', 'देवरात', 'औदल'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'ब्रह्मर्षि विश्वामित्र',
    veda: 'सामवेद / यजुर्वेद',
    shakha: 'कौथुमी / माध्यन्दिनीय',
    sutra: 'गोभिल / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'विश्वामित्र, कौशिक र घृतकौशिकको मूल प्रवरमा विश्वामित्र ऋषि पर्दछन्।',
    surnames: [
      'भट्ट (अनिल)', 'दुवाडी', 'निरवंशी राई', 'रयाल', 'लोहनी', 'पनेरु', 'सापकोटा',
      'प्रसाईं', 'अमात्य', 'जोशी', 'राजोपाध्याय', 'पाण्डे', 'मल्ल',
      'के.सी. (खत्री)', 'सेन', 'बोगटी', 'नेवार श्रेष्ठ'
    ],
    surnamesEn: [
      'bhatta', 'duwadi', 'nirwanshi', 'rai', 'rayal', 'lohani', 'paneru', 'sapkota',
      'prasai', 'amatya', 'joshi', 'rajopadhyaya', 'pandey', 'malla',
      'kc', 'khatri', 'sen', 'bogati', 'shrestha'
    ],
  },
  {
    id: 'gautam',
    gotra: 'गौतम',
    gotraEn: 'Gautama',
    aliases: ['गौतम', 'गौत्तम', 'gautam', 'gautama', 'gotam'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (गौतम वंश)',
    lineageLabelEn: 'Angiras (Gautama)',
    pravara: 'आङ्गिरस, आयस्य, गौतम (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'आयस्य', 'गौतम'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि गौतम',
    veda: 'सामवेद',
    shakha: 'कौथुमी',
    sutra: 'गोभिल / गौतम धर्मसूत्र',
    sagotraRuleNe: 'गौतम गोत्रको आङ्गिरस–आयस्य–गौतम त्रिप्रवर हुन्छ; सगोत्र विवाह वर्जित मानिन्छ।',
    surnames: [
      'गौतम', 'त्रिपाठी', 'दंगाल / दङ्गाल', 'गुणी', 'ढोडारी', 'इन्दौरिया (गौड)', 'चन',
      'नेगी', 'पाडे (पलेउ)', 'बम (ठकुरी)', 'विष्ट', 'भण्डारी', 'महत', 'महतो',
      'चन्द', 'मल्ल', 'तिवारी', 'जोशी', 'सिवाकोटी', 'सञ्ज्याल', 'पन्थी', 'पाठक',
      'झा', 'राणा', 'कुँवर', 'खत्री'
    ],
    surnamesEn: [
      'gautam', 'tripathi', 'dangal', 'guni', 'dhodari', 'indoriya', 'chan', 'negi',
      'pande', 'paleu', 'bam', 'bista', 'bhandari', 'mahat', 'mahato', 'chand', 'malla',
      'tiwari', 'joshi', 'siwakoti', 'sanjyal', 'panthi', 'pathak', 'jha', 'rana',
      'kunwar', 'khatri'
    ],
  },
  {
    id: 'garga',
    gotra: 'गर्ग',
    gotraEn: 'Garga',
    aliases: ['गार्ग्य', 'गार्ग', 'garga', 'garg', 'gargya'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (गर्ग वंश)',
    lineageLabelEn: 'Angiras (Garga)',
    pravara: 'आङ्गिरस, गार्ग्य, सैत्य (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'गार्ग्य', 'सैत्य (वा बार्हस्पत्य)'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि गर्ग',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'गर्ग र गार्ग्य एउटै ऋषि परम्परा हुन्; समान गोत्रमा विवाह हुँदैन।',
    surnames: [
      'रिजाल', 'रिसाल', 'गजुरेल', 'लामिछाने (भट्ट / थापा / गुरुङ)', 'भुर्तेल',
      'अचार्ज (भुर्तेल)', 'आचार्य', 'भेटवाल', 'बाँस्तोला / बास्तोला', 'पाल्पाली खड्का',
      'रोकाहा', 'रोका', 'जोशी (झिँजार)', 'झिझार', 'चुँडाल', 'चुकुडाल',
      'पाल (डोटेली)', 'पोखरेल (दङ्गाली)', 'मल्ल (रैकाज्यू)', 'लम्जेल', 'वैद्य (महाराष्ट्री)',
      'शाह (काँस्केली खाँड / रैकाज्य)', 'अग्रवाल', 'खेतान', 'गुप्ता (अग्रवाल)',
      'गोयल (अग्रवाल)', 'गोयन्का', 'चौधरी (अग्रवाल)', 'पोद्दार (अग्रवाल)', 'मित्तल',
      'मोदी', 'वंशल', 'भट्ट', 'पन्त', 'भण्डारी', 'थापा (पुँवर / लामिछाने)', 'बस्नेत',
      'पाण्डे', 'सिम्खडा', 'मिश्र'
    ],
    surnamesEn: [
      'rijal', 'risal', 'gajurel', 'lamichhane', 'bhurtel', 'acharya', 'bhetwal',
      'bastola', 'khadka', 'palpali', 'rokaha', 'roka', 'joshi', 'jhijar', 'chudal',
      'chukudal', 'pal', 'pokharel', 'dangali', 'malla', 'raikajyu', 'lamjel', 'vaidya',
      'shah', 'khand', 'agrawal', 'agarwal', 'khetan', 'gupta', 'goyal', 'goenka',
      'chaudhary', 'poddar', 'mittal', 'modi', 'bansal', 'bhatta', 'pant', 'bhandari',
      'thapa', 'basnet', 'pandey', 'simkhada', 'mishra', 'gurung'
    ],
  },
  {
    id: 'shandilya',
    gotra: 'शाण्डिल्य',
    gotraEn: 'Shandilya',
    aliases: ['सान्डिल्य', 'शाण्डिल', 'shandilya', 'sandilya'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'कश्यप वंश (शाण्डिल्य शाखा)',
    lineageLabelEn: 'Kashyapa (Shandilya)',
    pravara: 'कश्यप, अवत्सार, शाण्डिल्य (वा असित, देवल) (त्रिप्रवर)',
    pravaraRishis: ['कश्यप', 'अवत्सार', 'शाण्डिल्य / देवल'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि शाण्डिल्य',
    veda: 'सामवेद',
    shakha: 'कौथुमी',
    sutra: 'गोभिल गृह्यसूत्र',
    sagotraRuleNe: 'शाण्डिल्य गोत्रका प्रमुख प्रवर कश्यप र अवत्सारसँग मिल्ने हुनाले सावधानीपूर्वक प्रवर जाँच गरिन्छ।',
    surnames: [
      'कटुवाल', 'काफ्ले (साजी / वासी)', 'महत (क्षत्रीय)', 'प्रसाईं', 'कोइराला',
      'चन्दने', 'जावा', 'जोशी (तंतोला)', 'झा', 'तिवारी', 'दास', 'धामी', 'पाइन',
      'पाठक', 'वरई', 'बसिया', 'विष्ट (कापोल्य / काफल)', 'मण्डल', 'मिश्र',
      'राउल (मनकोटी)', 'सामन्ती', 'सावा', 'खड्का', 'रायमाझी', 'तिम्सिना',
      'न्यौपाने', 'पाण्डे', 'गिरी', 'पुरी', 'गोस्वामी', 'राजभण्डारी'
    ],
    surnamesEn: [
      'katuwal', 'katwal', 'kafle', 'kaphle', 'mahat', 'prasai', 'koirala', 'chandane',
      'jawa', 'joshi', 'jha', 'tiwari', 'das', 'dhami', 'pain', 'pathak', 'barai',
      'basiya', 'bista', 'mandal', 'mishra', 'raul', 'manakoti', 'samanti', 'sawa',
      'khadka', 'rayamajhi', 'timsina', 'nyaupane', 'pandey', 'giri', 'puri', 'goswami',
      'rajbhandari'
    ],
  },
  {
    id: 'parashara',
    gotra: 'पराशर',
    gotraEn: 'Parashara',
    aliases: ['पाराशर', 'parashar', 'parasar', 'parashara'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'वशिष्ठ वंश (पराशर शाखा)',
    lineageLabelEn: 'Vashistha (Parashara)',
    pravara: 'वशिष्ठ, शक्ति, पराशर (त्रिप्रवर)',
    pravaraRishis: ['वशिष्ठ', 'शक्ति', 'पराशर'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि पराशर (शक्ति पुत्र, वेदव्यास पिता)',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र / पराशर स्मृति',
    sagotraRuleNe: 'वशिष्ठ, शक्ति, पराशर त्रिप्रवर रहने भएकाले पराशर र वशिष्ठबीच सप्रवर विचार गरिन्छ।',
    surnames: [
      'मरहट्ठा / पर्हट्ठा', 'कट्टेल / कटेल', 'आर्य', 'कार्की (लामा / पुँवार)',
      'कुँवर (जोगी)', 'डोंगरे', 'पन्त', 'पन्थ', 'रौइला', 'रुहेल', 'धिमाल', 'पण्डित',
      'नराल', 'लामा पौडेल', 'शर्मा', 'व्यास', 'तिवारी', 'पराशर', 'चौलागाईं', 'जोशी'
    ],
    surnamesEn: [
      'marahatta', 'marhattha', 'parhatta', 'kattel', 'katel', 'arya', 'karki',
      'puwar', 'kunwar', 'dongre', 'pant', 'panth', 'rauila', 'ruhel', 'dhimal',
      'pandit', 'naral', 'poudel', 'sharma', 'vyas', 'tiwari', 'parashar', 'chaulagain', 'joshi'
    ],
  },
  {
    id: 'upamanyu',
    gotra: 'उपमन्यु',
    gotraEn: 'Upamanyu',
    aliases: ['उपमन्य', 'upamanyu'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'वशिष्ठ वंश (उपमन्यु शाखा)',
    lineageLabelEn: 'Vashistha (Upamanyu)',
    pravara: 'वशिष्ठ, इन्द्रप्रमद, भरद्वसु (त्रिप्रवर)',
    pravaraRishis: ['वशिष्ठ', 'इन्द्रप्रमद', 'भरद्वसु (आभरण)'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि उपमन्यु',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'ढकाल, मैनाली, ओली आदि उपमन्यु गोत्रीहरूको आदिप्रवर वशिष्ठ र भरद्वसु हो।',
    surnames: [
      'ढकाल', 'उप्रेती', 'ओली / वली', 'मैनाली', 'कर्माचार्य', 'जोशी', 'दुलाल',
      'पाँडे / पाण्डेय', 'भट्ट (दुवाल)', 'बर्तौला', 'दैनी', 'पचभैया (महाराष्ट्री)',
      'पाठक', 'फुलारा', 'विष्ट (डडे)', 'मिश्र', 'वैद्य', 'पन्त (आचार्य)',
      'खनाल', 'भण्डारी', 'दाहाल', 'तिमल्सिना', 'बगाले'
    ],
    surnamesEn: [
      'dhakal', 'upreti', 'oli', 'wali', 'mainali', 'karmacharya', 'joshi', 'dulal',
      'pande', 'pandey', 'bhatta', 'duwal', 'bartaula', 'daini', 'pachbhaiya',
      'pathak', 'phulara', 'bista', 'dade', 'mishra', 'vaidya', 'pant', 'khanal',
      'bhandari', 'dahal', 'timalsina', 'bagale'
    ],
  },
  {
    id: 'ghritakaushika',
    gotra: 'घृतकौशिक',
    gotraEn: 'Ghritakaushika',
    aliases: ['घृतकौसिक', 'ghritakaushik', 'ghritakaushika'],
    lineageGroup: 'vishwamitra',
    lineageLabelNe: 'विश्वामित्र (घृतकौशिक शाखा)',
    lineageLabelEn: 'Vishwamitra (Ghritakaushika)',
    pravara: 'कुशिक, गाधि, विश्वामित्र (वा कौशिक, घृतकौशिक) (त्रिप्रवर)',
    pravaraRishis: ['विश्वामित्र (कुशिक)', 'गाधि', 'घृतकौशिक'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि घृतकौशिक',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'खनाल, नेपाल, बराल, सुतार कार्की आदि घृतकौशिक गोत्रीहरू एउटै गोत्र मानिन्छन्।',
    surnames: [
      'नेपाल', 'खनाल (खोरिया / गरा)', 'बराल', 'कार्की (सुतार कार्की)', 'पण्डित',
      'बर्देवा', 'अपागाईं', 'खत्री', 'राताटिंगुली', 'बराइली',
      'बस्नेत', 'खड्का', 'घिमिरे', 'थापा'
    ],
    surnamesEn: [
      'nepal', 'khanal', 'baral', 'karki', 'sutar', 'pandit', 'bardewa',
      'apagain', 'khatri', 'ratatinguli', 'baraili', 'basnet', 'khadka',
      'ghimire', 'thapa'
    ],
  },
  {
    id: 'kaushika',
    gotra: 'कौशिक',
    gotraEn: 'Kaushika',
    aliases: ['कौसिक', 'कुशिक', 'kaushik', 'kausik', 'kaushika'],
    lineageGroup: 'vishwamitra',
    lineageLabelNe: 'विश्वामित्र (कौशिक शाखा)',
    lineageLabelEn: 'Vishwamitra (Kaushika)',
    pravara: 'विश्वामित्र, अघमर्षण, कौशिक (त्रिप्रवर)',
    pravaraRishis: ['विश्वामित्र', 'अघमर्षण', 'कौशिक'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कौशिक',
    veda: 'शुक्ल यजुर्वेद / ऋग्वेद',
    shakha: 'माध्यन्दिनीय / शाकल',
    sutra: 'पारस्कर / आश्वलायन गृह्यसूत्र',
    sagotraRuleNe: 'रेग्मी, बिडारी, फुयाल, लुइँटेल, रिमाल, ढुङ्गेल आदि कौशिक गोत्रमा पर्दछन्।',
    surnames: [
      'ढुङ्गाना', 'धिताल', 'रेग्मी', 'बिडारी', 'फुयाल / फुँयाल', 'लुइँटेल', 'रिमाल',
      'ढुङ्गेल', 'पुडासैनी', 'रायमाझी', 'खप्तरी बस्नेत', 'खड्का (खपटी)', 'बस्ताकोटी',
      'बानियाँ', 'रघुवंशी भण्डारी', 'बुडथापा', 'घोडासैनी', 'चिमाली', 'टण्डन',
      'डाँगी', 'थामी', 'बखेती', 'सञ्जेल', 'ओझा', 'पाठक', 'तिवारी', 'लामिछाने',
      'बञ्जारा', 'माझी', 'थापा'
    ],
    surnamesEn: [
      'dhungana', 'dhital', 'regmi', 'bidari', 'phuyal', 'fuyal', 'luitel', 'rimal',
      'dhungel', 'pudasaini', 'rayamajhi', 'khaptari', 'basnet', 'khadka', 'khapati',
      'bastakoti', 'baniya', 'raghuvanshi', 'bhandari', 'budthapa', 'ghodasaini',
      'chimali', 'tandon', 'dangi', 'thami', 'bakheti', 'sanjel', 'ojha', 'pathak',
      'tiwari', 'lamichhane', 'banjara', 'majhi', 'thapa'
    ],
  },
  {
    id: 'bhargava',
    gotra: 'भार्गव / जमदग्नि',
    gotraEn: 'Bhargava / Jamadagni',
    aliases: ['भार्गव', 'जमदग्नि', 'जामदग्न्य', 'bhargava', 'jamadagni'],
    lineageGroup: 'bhrigu',
    lineageLabelNe: 'भृगु वंश (पञ्चप्रवर)',
    lineageLabelEn: 'Bhrigu Lineage (Panchapravara)',
    pravara: 'भार्गव, च्यावन, आप्नवान, और्व, जामदग्न्य (पञ्चप्रवर)',
    pravaraRishis: ['भार्गव (भृगु)', 'च्यावन', 'आप्नवान', 'और्व', 'जामदग्न्य'],
    pravaraCountNe: 'पञ्चप्रवर (पञ्चार्षेय)',
    moolRishi: 'महर्षि भृगु एवं जमदग्नि',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'भार्गव, जमदग्नि र सावर्ण/वत्स गोत्रमा पञ्चप्रवर ऋषिहरू साझा हुने भएकाले विवाहमा सप्रवर विचार आवश्यक हुन्छ।',
    surnames: [
      'पोखरेल (दूध पोखरेल)', 'मिश्र', 'अवस्थी (देशोत्तरा)', 'चौहान क्षेत्री', 'नागिला',
      'बुढाथोकी दाहाल', 'बोहरा', 'त्रिपाठी', 'पाठक', 'पण्डित', 'दुबे', 'जोशी',
      'भार्गव', 'थापा'
    ],
    surnamesEn: [
      'pokharel', 'pokhrel', 'mishra', 'awasthi', 'chauhan', 'nagila', 'budhathoki',
      'dahal', 'bohora', 'bohara', 'tripathi', 'pathak', 'pandit', 'dube', 'dubey',
      'joshi', 'bhargava', 'thapa'
    ],
  },
  {
    id: 'savarna',
    gotra: 'सावर्ण',
    gotraEn: 'Savarna',
    aliases: ['सावर्ण्य', 'मौनभार्गव', 'savarna', 'sawarna'],
    lineageGroup: 'bhrigu',
    lineageLabelNe: 'भृगु वंश (सावर्ण पञ्चप्रवर)',
    lineageLabelEn: 'Bhrigu (Savarna)',
    pravara: 'भार्गव, च्यावन, आप्नवान, और्व, जामदग्न्य (पञ्चप्रवर)',
    pravaraRishis: ['भार्गव', 'च्यावन', 'आप्नवान', 'और्व', 'जामदग्न्य'],
    pravaraCountNe: 'पञ्चप्रवर (पञ्चार्षेय)',
    moolRishi: 'महर्षि सावर्ण',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'नेपालमा दाहाल र सावर्ण गोत्री कोइरालाहरूको प्रमुख गोत्र सावर्ण हो; वत्स र भार्गव पञ्चप्रवरसँग मिल्दोजुल्दो हुन्छ।',
    surnames: [
      'दाहाल', 'कोइराला (सावर्ण शाखा)', 'फुयाल', 'सापकोटा', 'पौडेल',
      'झा', 'मिश्र', 'पाठक', 'राणा'
    ],
    surnamesEn: [
      'dahal', 'koirala', 'phuyal', 'sapkota', 'poudel',
      'jha', 'mishra', 'pathak', 'rana'
    ],
  },
  {
    id: 'vatsa',
    gotra: 'वत्स / वात्स्य',
    gotraEn: 'Vatsa / Vatsya',
    aliases: ['वत्स', 'वात्स्य', 'श्रीवत्स', 'vatsa', 'vatsya', 'srivatsa'],
    lineageGroup: 'bhrigu',
    lineageLabelNe: 'भृगु वंश (वत्स पञ्चप्रवर)',
    lineageLabelEn: 'Bhrigu (Vatsa)',
    pravara: 'भार्गव, च्यावन, आप्नवान, और्व, जामदग्न्य (पञ्चप्रवर)',
    pravaraRishis: ['भार्गव', 'च्यावन', 'आप्नवान', 'और्व', 'जामदग्न्य'],
    pravaraCountNe: 'पञ्चप्रवर (पञ्चार्षेय)',
    moolRishi: 'महर्षि वत्स',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'कात्यायन / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'वत्स गोत्र भृगु वंशको पञ्चप्रवर गोत्र हो; राणा/कुँवर र मिथिलाका प्रमुख वंशहरू यसमा पर्दछन्।',
    surnames: [
      'दाहाल', 'लम्साल', 'राणा (कुँवर)', 'कुँवर', 'जबरा', 'रूपाखेती', 'झा', 'ठाकुर (झा)',
      'चौहान', 'खराल', 'खुलाल', 'जोशी', 'बुडथापा', 'बुढाथोकी (दाहाल)', 'भट्ट (नागर)',
      'महाजन', 'मिश्र', 'रावल', 'रायमाझी', 'विष्ट', 'थापा (खुलाल)', 'खड्का'
    ],
    surnamesEn: [
      'dahal', 'lamsal', 'rana', 'kunwar', 'jabra', 'rupakheti', 'jha', 'thakur',
      'chauhan', 'kharal', 'khulal', 'joshi', 'budthapa', 'budhathoki', 'bhatta',
      'mahajan', 'mishra', 'rawal', 'rayamajhi', 'bista', 'thapa', 'khadka'
    ],
  },
  {
    id: 'dhananjaya',
    gotra: 'धनञ्जय',
    gotraEn: 'Dhananjaya',
    aliases: ['धनन्जय', 'dhananjaya', 'dhananjay'],
    lineageGroup: 'vishwamitra',
    lineageLabelNe: 'विश्वामित्र (धनञ्जय शाखा)',
    lineageLabelEn: 'Vishwamitra (Dhananjaya)',
    pravara: 'विश्वामित्र, मधुच्छन्दस, धनञ्जय (त्रिप्रवर)',
    pravaraRishis: ['विश्वामित्र', 'मधुच्छन्दस', 'धनञ्जय'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि धनञ्जय',
    veda: 'शुक्ल यजुर्वेद / सामवेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'हुमागाईं, धमला, बन्जाडे, गुरागाईं, पंगेनी आदि धनञ्जय गोत्रीमा विश्वामित्र–मधुच्छन्दस–धनञ्जय त्रिप्रवर हुन्छ।',
    surnames: [
      'हुमागाईं / हुँमागाई', 'धमला / धमाल', 'रिजाल', 'रिमाल', 'भुसाल / भुषाल',
      'कार्की (खुलाल)', 'पङ्गेनी / पंगेनी', 'बस्नेत', 'बस्याल', 'भण्डारी',
      'बुढाथोकी / बढाथोकी', 'गुरागाईं', 'खनाल (खोरिया / खानाल / गरा)', 'कुँवर',
      'ओखरेल', 'खुलाल', 'गैरिपिप्पली', 'घोडासैनी', 'डुम्रे', 'ढाँट', 'बखरेल',
      'बुडथापा (कुँवर)', 'मरासिनी', 'पकुवाल', 'बन्जाडे', 'बगाले'
    ],
    surnamesEn: [
      'humagain', 'dhamala', 'dhamal', 'rijal', 'rimal', 'bhusal', 'bhushal', 'karki',
      'khulal', 'pangeni', 'basnet', 'basyal', 'bhandari', 'budhathoki', 'badhathoki',
      'guragain', 'khanal', 'kunwar', 'okharel', 'gairipippali', 'ghodasaini',
      'dumre', 'dhat', 'bakharel', 'budthapa', 'marasini', 'pakuwal', 'banjade', 'bagale'
    ],
  },
  {
    id: 'mudgala',
    gotra: 'मुद्गल / मौद्गल्य',
    gotraEn: 'Mudgala / Maudgalya',
    aliases: ['मुद्गल', 'मौद्गल्य', 'मोगल', 'mudgal', 'mudgala', 'maudgalya'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (मौद्गल्य शाखा)',
    lineageLabelEn: 'Angiras (Maudgalya)',
    pravara: 'आङ्गिरस, भार्म्याश्व, मौद्गल्य (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'भार्म्याश्व (वा तार्क्ष्य)', 'मौद्गल्य'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि मुद्गल',
    veda: 'ऋग्वेद / यजुर्वेद',
    shakha: 'शाकल / माध्यन्दिनीय',
    sutra: 'आश्वलायन / पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'उप्रेती, मुदुला कार्की, बेल्बासे, कुइँकेल, मौद्गल्य कोइराला र तिमिल्सिना मुद्गल गोत्रमा पर्दछन्।',
    surnames: [
      'उप्रेती', 'कोइराला (मौद्गल्य शाखा)', 'कार्की (खुलाल / मुदुला / लामा)',
      'बेल्बासे / बेलवासे', 'बेल्काणी', 'कुइँकेल', 'तिम्सिना / तिमिल्सिना / तिमल्सेना',
      'थापा (कालिकोटे)', 'सिंखडा / सिम्खडा', 'विष्ट (सिंखडा)', 'कठायत',
      'चक्रवर्ती', 'चटर्जी', 'चट्टोपाध्याय', 'बनर्जी', 'भट्टाचार्य', 'मुखर्जी',
      'लेकाली', 'पन्त', 'पाठक'
    ],
    surnamesEn: [
      'upreti', 'uprety', 'koirala', 'karki', 'mudula', 'belbase', 'belkani',
      'kuikel', 'timsina', 'timilsina', 'timalsena', 'thapa', 'kalikote',
      'simkhada', 'bista', 'kathayat', 'chakraborty', 'chatterjee', 'chattopadhyay',
      'banerjee', 'bhattacharya', 'mukherjee', 'lekali', 'pant', 'pathak'
    ],
  },
  {
    id: 'shaunaka',
    gotra: 'शौनक',
    gotraEn: 'Shaunaka',
    aliases: ['सौनक', 'शाकुन', 'shaunak', 'saunak', 'shaunaka'],
    lineageGroup: 'bhrigu',
    lineageLabelNe: 'भृगु वंश (शौनक शाखा)',
    lineageLabelEn: 'Bhrigu (Shaunaka)',
    pravara: 'गार्त्समद, शुनहोत्र, शौनक (पञ्चप्रवर / त्रिप्रवर परम्परा)',
    pravaraRishis: ['भार्गव', 'शुनहोत्र', 'गार्त्समद', 'शौनक', 'शौनहोत्र'],
    pravaraCountNe: 'पञ्चप्रवर (परम्पराअनुसार त्रिप्रवर)',
    moolRishi: 'महर्षि शौनक',
    veda: 'ऋग्वेद',
    shakha: 'शाकल',
    sutra: 'शौनकीय / आश्वलायन गृह्यसूत्र',
    sagotraRuleNe: 'शौनक गोत्र गार्त्समद–भृगु परम्परासँग सम्बन्धित मानिन्छ।',
    surnames: [
      'बडाल', 'श्रेष्ठ (शौनक शाखा)', 'अमात्य', 'शाह', 'शाही', 'कँडेल', 'भण्डारी'
    ],
    surnamesEn: ['badal', 'shrestha', 'amatya', 'shah', 'shahi', 'kandel', 'bhandari'],
  },
  {
    id: 'mandavya',
    gotra: 'माण्डव्य',
    gotraEn: 'Mandavya',
    aliases: ['मांडव्य', 'mandavya'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (माण्डव्य शाखा)',
    lineageLabelEn: 'Angiras (Mandavya)',
    pravara: 'आङ्गिरस, बार्हस्पत्य, माण्डव्य (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'बार्हस्पत्य', 'माण्डव्य'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि माण्डव्य',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'ज्ञवाली, अधिकारी (चर्का), कटुवाल, बजगाईं, पन्थी, मास्के आदि माण्डव्य गोत्री मानिन्छन्।',
    surnames: [
      'अधिकारी (चर्का)', 'कटुवाल', 'ज्ञवाली', 'बस्याल', 'बजगाईं', 'पन्थी', 'मास्के',
      'धिताल', 'जयकाम', 'जोशी (बजगाईं)', 'प्रधानांग', 'बिष्ट (लोखाली)',
      'भण्डारी (बजगाईं)', 'राउल (आछामी)', 'राउले', 'लोखाडा', 'स्वाँर (बजगाईं)',
      'पनेरु', 'रावल', 'थापा'
    ],
    surnamesEn: [
      'adhikari', 'katuwal', 'gyawali', 'basyal', 'bajgain', 'panthi', 'maskey',
      'dhital', 'jaykam', 'joshi', 'pradhanang', 'bista', 'lokhali', 'bhandari',
      'raul', 'raule', 'lokhada', 'swar', 'paneru', 'rawal', 'thapa'
    ],
  },
  {
    id: 'harita',
    gotra: 'हरित',
    gotraEn: 'Harita',
    aliases: ['हारित', 'हरितस', 'harit', 'harita'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (हारित शाखा)',
    lineageLabelEn: 'Angiras (Harita)',
    pravara: 'आङ्गिरस, अम्बरीष, यौवनाश्व (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'अम्बरीष', 'यौवनाश्व'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि हारित',
    veda: 'यजुर्वेद',
    shakha: 'माध्यन्दिनीय / तैत्तिरीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'हारित गोत्रमा आङ्गिरस, अम्बरीष, यौवनाश्व त्रिप्रवर प्रचलित छ।',
    surnames: ['मल्ल', 'श्रेष्ठ', 'पाण्डे', 'तिम्सिना', 'चौधरी', 'हरित'],
    surnamesEn: ['malla', 'shrestha', 'pandey', 'timsina', 'chaudhary', 'harit'],
  },
  {
    id: 'agastya',
    gotra: 'अगस्त्य',
    gotraEn: 'Agastya',
    aliases: ['अगस्ति', 'agastya'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'अगस्त्य ऋषि वंश',
    lineageLabelEn: 'Agastya Lineage',
    pravara: 'अगस्त्य, दार्ढ्याच्युत, इध्मवाह (त्रिप्रवर)',
    pravaraRishis: ['अगस्त्य', 'दार्ढ्याच्युत', 'इध्मवाह'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि अगस्त्य',
    veda: 'ऋग्वेद',
    shakha: 'शाकल',
    sutra: 'आश्वलायन गृह्यसूत्र',
    sagotraRuleNe: 'अगस्त्य गोत्रीमा अगस्त्य–दार्ढ्याच्युत–इध्मवाह त्रिप्रवर हुन्छ।',
    surnames: ['ढुङ्गेल', 'दङ्गाल', 'राउत', 'पन्त', 'त्रिपाठी', 'अगस्त्य'],
    surnamesEn: ['dhungel', 'dangal', 'raut', 'pant', 'tripathi', 'agastya'],
  },
  {
    id: 'katyayana',
    gotra: 'कात्यायन',
    gotraEn: 'Katyayana',
    aliases: ['कात्यायनी', 'katyayan', 'katyayana'],
    lineageGroup: 'vishwamitra',
    lineageLabelNe: 'विश्वामित्र (कात्यायन शाखा)',
    lineageLabelEn: 'Vishwamitra (Katyayana)',
    pravara: 'विश्वामित्र, अष्टक, लौहित (त्रिप्रवर)',
    pravaraRishis: ['विश्वामित्र', 'अष्टक (कील)', 'लौहित'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कात्यायन',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'कात्यायन श्रौतसूत्र',
    sagotraRuleNe: 'कात्यायन गोत्रीको प्रवर विश्वामित्र, अष्टक र लौहित हुन्छ।',
    surnames: ['कात्यायन', 'भण्डारी', 'शर्मा', 'मिश्र', 'झा', 'जोशी', 'प्रसाईं'],
    surnamesEn: ['katyayan', 'bhandari', 'sharma', 'mishra', 'jha', 'joshi', 'prasai'],
  },
  {
    id: 'kapila',
    gotra: 'कपिल',
    gotraEn: 'Kapila',
    aliases: ['कापिल', 'kapil', 'kapila'],
    lineageGroup: 'other',
    lineageLabelNe: 'सांख्य प्रवर्तक कपिल वंश',
    lineageLabelEn: 'Kapila Lineage',
    pravara: 'आङ्गिरस, कपि, महाकपि (वा सांकृत्य, गौरिवीत, कपिल) (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'कपि', 'महाकपि (कपिल)'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कपिल',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'कपिल गोत्र आङ्गिरस–कपि परम्पराअन्तर्गत आउँछ।',
    surnames: [
      'पुवाँर (विष्ट)', 'थापा', 'बोहरा / बोहारा खड्का', 'दानी (क्षेत्री)',
      'काफ्ले (कपिल शाखा)', 'पन्त', 'जोशी', 'श्रेष्ठ', 'चौलागाईं'
    ],
    surnamesEn: [
      'puwar', 'bista', 'thapa', 'bohora', 'bohara', 'khadka', 'dani',
      'kafle', 'pant', 'joshi', 'shrestha', 'chaulagain'
    ],
  },
  {
    id: 'kashi',
    gotra: 'काशी (काश्य)',
    gotraEn: 'Kashi / Kashya',
    aliases: ['काशी', 'काश्य', 'लासा', 'kashi', 'kashya'],
    lineageGroup: 'other',
    lineageLabelNe: 'खस / हिमाली तथा दशनामी परम्परा',
    lineageLabelEn: 'Khas / Himalayan & Dashanami Lineage',
    pravara: 'काश्य, कश्यप, अवत्सार (त्रिप्रवर परम्परा)',
    pravaraRishis: ['काश्य', 'कश्यप', 'अवत्सार'],
    pravaraCountNe: 'त्रिप्रवर (परम्परागत)',
    moolRishi: 'महर्षि काश्य / विश्वेश्वर परम्परा',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'नेपालको पश्चिमी खस, मल्ल/ठकुरी तथा कतिपय पहाडी कुल परम्परामा काशी गोत्र प्रचलित छ।',
    surnames: [
      'रोकाया', 'बुढाथोकी', 'बिष्ट', 'खड्का', 'थापा (सुयाल / बगाले)', 'मल्ल',
      'शाही', 'राणा', 'अधिकारी', 'गुरुङ (केही कुल)', 'तामाङ (लासा/काशी परम्परा)'
    ],
    surnamesEn: [
      'rokaya', 'budhathoki', 'bista', 'khadka', 'thapa', 'malla',
      'shahi', 'rana', 'adhikari', 'gurung', 'tamang'
    ],
  },
  {
    id: 'sankritya',
    gotra: 'सांकृत्य / संस्कृति',
    gotraEn: 'Sankritya',
    aliases: ['सांकृत्य', 'संस्कृति', 'सांकृत्यायन', 'sankritya', 'sanskriti'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (सांकृत्य शाखा)',
    lineageLabelEn: 'Angiras (Sankritya)',
    pravara: 'शाक्य, सांकृत्य, गौरिवीत (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस (शाक्य)', 'सांकृत्य', 'गौरिवीत'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि सांकृत्यायन',
    veda: 'शुक्ल यजुर्वेद / सामवेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'सांकृत्य गोत्रीमा सांकृत्य–गौरिवीत–आङ्गिरस त्रिप्रवर रहन्छ।',
    surnames: ['सञ्जेल', 'सापकोटा', 'झा', 'मिश्र', 'ठाकुर'],
    surnamesEn: ['sanjel', 'sapkota', 'jha', 'mishra', 'thakur'],
  },
  {
    id: 'markandeya',
    gotra: 'मार्कण्डेय',
    gotraEn: 'Markandeya',
    aliases: ['मृकण्डु', 'मार्कंडेय', 'markandeya'],
    lineageGroup: 'bhrigu',
    lineageLabelNe: 'भृगु वंश (मार्कण्डेय शाखा)',
    lineageLabelEn: 'Bhrigu (Markandeya)',
    pravara: 'भार्गव, च्यावन, आप्नवान, और्व, मार्कण्डेय (पञ्चप्रवर)',
    pravaraRishis: ['भार्गव', 'च्यावन', 'आप्नवान', 'और्व', 'मार्कण्डेय'],
    pravaraCountNe: 'पञ्चप्रवर (पञ्चार्षेय)',
    moolRishi: 'महर्षि मार्कण्डेय',
    veda: 'यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'भृगु वंशअन्तर्गत मार्कण्डेय गोत्रमा पञ्चप्रवर हुन्छ।',
    surnames: ['बगाले', 'कार्की', 'रावल', 'बुढाथोकी', 'सिंह', 'मार्कण्डेय'],
    surnamesEn: ['bagale', 'karki', 'rawal', 'budhathoki', 'singh', 'markandeya'],
  },
  {
    id: 'pulastya',
    gotra: 'पौलस्त्य / पुलस्त्य',
    gotraEn: 'Pulastya',
    aliases: ['पुलस्त्य', 'पौलस्त्य', 'pulastya', 'paulastya'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'सप्तर्षि (पुलस्त्य वंश)',
    lineageLabelEn: 'Saptarishi (Pulastya)',
    pravara: 'पौलस्त्य, अगस्त्य, वैश्रवण (त्रिप्रवर)',
    pravaraRishis: ['पुलस्त्य', 'अगस्त्य', 'वैश्रवण'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि पुलस्त्य',
    veda: 'ऋग्वेद / यजुर्वेद',
    shakha: 'शाकल',
    sutra: 'आश्वलायन गृह्यसूत्र',
    sagotraRuleNe: 'पौलस्त्य गोत्र मल्ल/ठकुरी तथा प्राचीन राजन्य परम्परामा प्रचलित छ।',
    surnames: ['मल्ल (कल्हण/पौलस्त्य)', 'शाही', 'शाह', 'रावल', 'बोगटी'],
    surnamesEn: ['malla', 'shahi', 'shah', 'rawal', 'bogati'],
  },
  {
    id: 'dashanami',
    gotra: 'अच्युत / शिव (दशनामी सन्न्यासी)',
    gotraEn: 'Achyuta / Shiva (Dashanami)',
    aliases: ['अच्युत', 'शिव', 'दशनामी', 'achyut', 'shiva', 'dashanami'],
    lineageGroup: 'other',
    lineageLabelNe: 'दशनामी सन्न्यासी परम्परा',
    lineageLabelEn: 'Dashanami Sanyasi Tradition',
    pravara: 'शिव, अच्युत, नारायण (वा शाण्डिल्य/भृगु परम्पराअनुसार त्रिप्रवर)',
    pravaraRishis: ['अच्युत', 'शिव', 'नारायण (गुरु परम्परा)'],
    pravaraCountNe: 'त्रिप्रवर (गुरु–मठ परम्परा)',
    moolRishi: 'आदि शङ्कराचार्य एवं दशनामी अखाडा परम्परा',
    veda: 'यजुर्वेद / सर्ववेद',
    shakha: 'शांकर वेदान्त परम्परा',
    sutra: 'दशनामी मठ मर्यादा',
    sagotraRuleNe: 'दशनामी (गिरी, पुरी, भारती आदि) परम्परामा सगोत्र वा गुरु–गोत्र (अच्युत/शाण्डिल्य/भृगु) अनुसार मर्यादा हेरिन्छ।',
    surnames: ['गिरी', 'पुरी', 'भारती', 'वन', 'अरण्य', 'पर्वत', 'सागर', 'तीर्थ', 'आश्रम', 'सरस्वती'],
    surnamesEn: ['giri', 'puri', 'bharati', 'ban', 'aranya', 'parbat', 'sagar', 'tirtha', 'ashram', 'saraswati'],
  },
  {
    id: 'kirat-janajati',
    gotra: 'लासा / काशी / किराती कुल–गोत्र परम्परा',
    gotraEn: 'Lhasa / Kashi / Kirati Kul-Gotra',
    aliases: ['लासा', 'किराती', 'लिम्बू', 'राई', 'मगर', 'तामाङ', 'गुरुङ', 'lhasa', 'kirat'],
    lineageGroup: 'other',
    lineageLabelNe: 'नेपाली जनजाति तथा किरात कुल परम्परा',
    lineageLabelEn: 'Nepali Janajati & Kirat Kul Tradition',
    pravara: 'कुल–पितृ (सामे / पाछा / थर–कुल अनुसार त्रिकुल वन्दना)',
    pravaraRishis: ['आदि कुलपुर्खा', 'पाछा / सामे पुर्खा', 'प्रकृति / कुलदेवता'],
    pravaraCountNe: 'कुल–सामे / पाछा परम्परा',
    moolRishi: 'मुन्धुम / ह्योइ–तम / कुलवंश परम्परा',
    veda: 'मौखिक मुन्धुम तथा कुल परम्परा',
    shakha: 'पाछा / थर / रुई परम्परा',
    sutra: 'समान पाछा / हाड–नाता विवाह निषेध नियम',
    sagotraRuleNe: 'राई, लिम्बू, गुरुङ, मगर, तामाङ र शेर्पा समुदायमा समान पाछा, थर–सामे वा हाड–नाता भित्र विवाह निषेध गर्ने शास्त्रीय कुल–मर्यादा रहन्छ।',
    surnames: [
      'राई (सामे / पाछाअनुसार)', 'लिम्बू (थाक/याकथुङ)', 'मगर (राना / आले / पुन / बुढा / घर्ती)',
      'गुरुङ / तमु (घले / लामे / घोताने)', 'तामाङ (रुई / थरअनुसार)', 'सुनुवार', 'थारू (चौधरी / महतो)', 'यादव', 'साह'
    ],
    surnamesEn: [
      'rai', 'limbu', 'magar', 'rana', 'ale', 'pun', 'budha', 'gharti',
      'gurung', 'tamu', 'ghale', 'tamang', 'sunuwar', 'tharu', 'chaudhary', 'mahato', 'yadav', 'sah'
    ],
  },
  {
    id: 'kautsa',
    gotra: 'कौत्स / कुत्स',
    gotraEn: 'Kautsa / Kutsa',
    aliases: ['कौत्स', 'कुत्स', 'kautsa', 'kutsa'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस (कौत्स शाखा)',
    lineageLabelEn: 'Angiras (Kautsa)',
    pravara: 'आङ्गिरस, मान्धाता, कौत्स (त्रिप्रवर)',
    pravaraRishis: ['आङ्गिरस', 'मान्धाता (मान्धात्रा)', 'कौत्स'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कौत्स',
    veda: 'शुक्ल यजुर्वेद / ऋग्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'आङ्गिरस, मान्धात्रा र कौत्स त्रिप्रवर रहने कुलहरूमा सगोत्र विवाह निषेध मानिन्छ।',
    surnames: ['कौत्स', 'चन्द्रवंशी', 'तिवारी', 'पन्त', 'मिश्र', 'जोशी'],
    surnamesEn: ['kautsa', 'chandravanshi', 'tiwari', 'pant', 'mishra', 'joshi'],
  },
  {
    id: 'krishnatreya',
    gotra: 'कृष्णात्रेय / कृष्णाजञ्नी',
    gotraEn: 'Krishnatreya',
    aliases: ['कृष्णात्रेय', 'कृष्णाजञ्नी', 'krishnatreya'],
    lineageGroup: 'saptarishi',
    lineageLabelNe: 'अत्रि वंश (कृष्णात्रेय शाखा)',
    lineageLabelEn: 'Atri (Krishnatreya)',
    pravara: 'आत्रेय, अर्चनानस, श्यावाश्व (वा वशिष्ठ, शाक्त्य, पाराशर्य)',
    pravaraRishis: ['आत्रेय', 'अर्चनानस', 'श्यावाश्व'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि कृष्णात्रेय',
    veda: 'शुक्ल यजुर्वेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'कृष्णात्रेय र आत्रेय ऋषि परम्परा सम्बन्धित हुने भएकाले विवाहमा प्रवर जाँच गरिन्छ।',
    surnames: ['कृष्णात्रेय', 'अर्याल', 'ओझा', 'पाठक', 'पाण्डे', 'जोशी'],
    surnamesEn: ['krishnatreya', 'aryal', 'ojha', 'pathak', 'pandey', 'joshi'],
  },
  {
    id: 'bhrigu',
    gotra: 'भृगु',
    gotraEn: 'Bhrigu',
    aliases: ['भृग', 'आर्ष्टिषेण', 'bhrigu'],
    lineageGroup: 'bhrigu',
    lineageLabelNe: 'भृगु मूल वंश (पञ्चप्रवर)',
    lineageLabelEn: 'Bhrigu Core Lineage',
    pravara: 'भार्गव, च्यवन, आप्नुवान, आर्ष्टिषेण, आनुप (पञ्चप्रवर)',
    pravaraRishis: ['भार्गव', 'च्यवन', 'आप्नुवान', 'आर्ष्टिषेण', 'आनुप'],
    pravaraCountNe: 'पञ्चप्रवर (पञ्चार्षेय)',
    moolRishi: 'महर्षि भृगु',
    veda: 'यजुर्वेद / अथर्ववेद',
    shakha: 'माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'चौहान क्षेत्री, नागिला तथा भृगु कुलका सन्ततिमा पञ्चप्रवर ऋषि मिलान हेरिन्छ।',
    surnames: ['चौहान क्षेत्री', 'नागिला', 'भृगु', 'दुबे', 'तिवारी', 'पाण्डे'],
    surnamesEn: ['chauhan', 'nagila', 'bhrigu', 'dube', 'tiwari', 'pandey'],
  },
  {
    id: 'angiras',
    gotra: 'आङ्गिरस / अङ्गिरस',
    gotraEn: 'Angiras',
    aliases: ['आंगिरस', 'अङ्गिरस', 'अंगिरस', 'angiras'],
    lineageGroup: 'angiras',
    lineageLabelNe: 'आङ्गिरस मूल वंश',
    lineageLabelEn: 'Angiras Core Lineage',
    pravara: 'आङ्गिरस, बार्हस्पत्य, भारद्वाज (वा अम्बरीष, यौवनाश्व)',
    pravaraRishis: ['आङ्गिरस', 'बार्हस्पत्य', 'भारद्वाज'],
    pravaraCountNe: 'त्रिप्रवर (त्र्यार्षेय)',
    moolRishi: 'महर्षि अङ्गिरा',
    veda: 'अथर्ववेद / यजुर्वेद',
    shakha: 'शौनक / माध्यन्दिनीय',
    sutra: 'पारस्कर गृह्यसूत्र',
    sagotraRuleNe: 'आङ्गिरस मूल गोत्र भएका वंशले भारद्वाज, गौतम, गर्ग आदि सप्रवर गोत्रसँग विचार गर्नुपर्दछ।',
    surnames: ['आङ्गिरस', 'तिवारी', 'पाठक', 'जोशी', 'दुबे', 'पन्त', 'शुक्ला'],
    surnamesEn: ['angiras', 'tiwari', 'pathak', 'joshi', 'dube', 'pant', 'shukla'],
  },
];

export interface GotrawaliSearchMatch {
  entry: GotrawaliEntry;
  matchedBy: 'gotra' | 'surname' | 'pravara' | 'rishi' | 'all';
  matchedSurnames: string[];
}

export function searchGotrawali(
  query: string,
  lineageFilter: string = 'all'
): GotrawaliSearchMatch[] {
  const clean = (query || '').trim().toLowerCase();

  return GOTRAWALI_DATA
    .filter((entry) => lineageFilter === 'all' || entry.lineageGroup === lineageFilter)
    .map((entry): GotrawaliSearchMatch | null => {
      if (!clean) {
        return { entry, matchedBy: 'all', matchedSurnames: [] };
      }

      const surnameMatchesNe = entry.surnames.filter((s) => s.toLowerCase().includes(clean));
      const matchedSurnamesFromEn: string[] = [];
      entry.surnamesEn.forEach((sEn) => {
        if (sEn.toLowerCase().includes(clean)) {
          // Find corresponding Nepali surnames or surface the English/Nepali matches cleanly
          const matchingNe = entry.surnames.filter((sNe) =>
            sNe.toLowerCase().includes(clean)
          );
          if (matchingNe.length === 0) {
            matchedSurnamesFromEn.push(sEn);
          }
        }
      });

      const gotraMatches =
        entry.gotra.toLowerCase().includes(clean) ||
        entry.gotraEn.toLowerCase().includes(clean) ||
        entry.aliases.some((a) => a.toLowerCase().includes(clean));

      const pravaraMatches =
        entry.pravara.toLowerCase().includes(clean) ||
        entry.pravaraRishis.some((r) => r.toLowerCase().includes(clean));

      const rishiMatches =
        entry.moolRishi.toLowerCase().includes(clean) ||
        entry.veda.toLowerCase().includes(clean);

      if (surnameMatchesNe.length > 0 || matchedSurnamesFromEn.length > 0) {
        // Also find best matching Nepali surname tags when matched via English
        const highlightedNe =
          surnameMatchesNe.length > 0
            ? surnameMatchesNe
            : mapEnglishQueryToNepaliSurnames(entry, clean);
        return {
          entry,
          matchedBy: 'surname',
          matchedSurnames: highlightedNe,
        };
      }

      if (gotraMatches) {
        return { entry, matchedBy: 'gotra', matchedSurnames: [] };
      }

      if (pravaraMatches) {
        return { entry, matchedBy: 'pravara', matchedSurnames: [] };
      }

      if (rishiMatches) {
        return { entry, matchedBy: 'rishi', matchedSurnames: [] };
      }

      return null;
    })
    .filter((item): item is GotrawaliSearchMatch => item !== null);
}

// Helper to surface Nepali surname labels when user searches in English (e.g., "adhikari", "poudel")
const EN_TO_NE_SURNAME_HINT: Record<string, string[]> = {
  adhikari: ['अधिकारी'],
  ghimire: ['घिमिरे'],
  thapa: ['थापा'],
  pokharel: ['पोखरेल'],
  pokhrel: ['पोखरेल'],
  subedi: ['सुवेदी'],
  bhattarai: ['भट्टराई'],
  poudel: ['पौडेल'],
  paudel: ['पौडेल'],
  aryal: ['अर्याल'],
  sigdel: ['सिग्देल'],
  acharya: ['आचार्य'],
  nyaupane: ['न्यौपाने'],
  neupane: ['न्यौपाने'],
  dahal: ['दाहाल'],
  koirala: ['कोइराला'],
  khanal: ['खनाल'],
  nepal: ['नेपाल'],
  baral: ['बराल'],
  regmi: ['रेग्मी'],
  rijal: ['रिजाल'],
  lamichhane: ['लामिछाने'],
  kafle: ['काफ्ले'],
  kaphle: ['काफ्ले'],
  dhakal: ['ढकाल'],
  mainali: ['मैनाली'],
  oli: ['ओली / वली'],
  gautam: ['गौतम'],
  karki: ['कार्की'],
  basnet: ['बस्नेत'],
  khadka: ['खड्का'],
  bhandari: ['भण्डारी'],
  pandey: ['पाण्डे'],
  pande: ['पाँडे / पाण्डे'],
  shrestha: ['श्रेष्ठ'],
  malla: ['मल्ल'],
  shah: ['शाह'],
  shahi: ['शाही'],
  rana: ['राणा'],
  kunwar: ['कुँवर'],
  joshi: ['जोशी'],
  bhatta: ['भट्ट'],
  jha: ['झा'],
  mishra: ['मिश्र'],
  tiwari: ['तिवारी'],
  upreti: ['उप्रेती'],
  gyawali: ['ज्ञवाली'],
  chapagain: ['चापागाईं'],
  khatiwada: ['खतिवडा'],
  humagain: ['हुमागाईं'],
  timsina: ['तिम्सिना'],
  timilsina: ['तिमिल्सिना'],
  sapkota: ['सापकोटा'],
  parajuli: ['पराजुली'],
  sharma: ['शर्मा'],
  giri: ['गिरी'],
  puri: ['पुरी'],
  rai: ['राई'],
  limbu: ['लिम्बू'],
  magar: ['मगर'],
  gurung: ['गुरुङ'],
  tamang: ['तामाङ'],
  chaudhary: ['चौधरी'],
  sangraula: ['संग्रौला'],
  sangroula: ['संग्रौला'],
  dhungana: ['ढुङ्गाना'],
  dhital: ['धिताल'],
  kharel: ['खरेल'],
  katuwal: ['कटुवाल'],
  katwal: ['कटुवाल'],
  karmacharya: ['कर्माचार्य'],
  pradhanang: ['प्रधानांग'],
  chauhan: ['चौहान'],
  nagila: ['नागिला'],
  dangi: ['डाँगी'],
  awasthi: ['अवस्थी'],
  gaire: ['गैरे'],
  agrawal: ['अग्रवाल'],
  agarwal: ['अग्रवाल'],
  gupta: ['गुप्ता'],
  bansal: ['वंशल'],
  mittal: ['मित्तल'],
  modi: ['मोदी'],
  poddar: ['पोद्दार'],
  khetan: ['खेतान'],
  banerjee: ['बनर्जी'],
  chatterjee: ['चटर्जी'],
  mukherjee: ['मुखर्जी'],
  bhattacharya: ['भट्टाचार्य'],
  kulkarni: ['कुलकर्णी'],
  thami: ['थामी'],
  majhi: ['माझी'],
  bhetwal: ['भेटवाल'],
  risal: ['रिसाल'],
  rokaha: ['रोकाहा'],
  roka: ['रोका'],
  khatri: ['खत्री'],
  bista: ['विष्ट', 'बिष्ट'],
  sanjel: ['सञ्जेल'],
  badal: ['बडाल'],
  dhamala: ['धमला'],
  guragain: ['गुरागाईं'],
  banjade: ['बन्जाडे'],
  belbase: ['बेल्बासे', 'बेलवासे'],
  luitel: ['लुइँटेल'],
  rimal: ['रिमाल'],
  phuyal: ['फुयाल', 'फुँयाल'],
  pudasaini: ['पुडासैनी'],
  bastakoti: ['बस्ताकोटी'],
  paneru: ['पनेरु'],
  niraula: ['निरौला'],
  sitaula: ['सिटौला'],
  baskota: ['बास्कोटा'],
  dulal: ['दुलाल'],
  duwadi: ['दुवाडी'],
  dawadi: ['दवाडी'],
  marahatta: ['मरहट्ठा'],
  kattel: ['कट्टेल', 'कटेल'],
  bartaula: ['बर्तौला'],
  maskey: ['मास्के'],
  bajgain: ['बजगाईं'],
  panthi: ['पन्थी'],
  swar: ['स्वाँर'],
  raule: ['राउले'],
  dube: ['दुबे'],
  bohora: ['बोहरा'],
  dani: ['दानी'],
  bam: ['बम'],
  hamal: ['हमाल'],
  ranabhat: ['रानाभाट'],
  mandal: ['मण्डल'],
  yadav: ['यादव'],
  mahato: ['महतो'],
  gotame: ['गोतामे'],
  godar: ['गोदार'],
  dotel: ['डोटेल'],
  pahari: ['पहारी'],
  wasti: ['वस्ती'],
  pant: ['पन्त'],
  panta: ['पन्त'],
  panth: ['पन्थ'],
  wagle: ['वाग्ले'],
  chaulagain: ['चौलागाईं'],
  bastola: ['बास्तोला'],
  baniya: ['बानियाँ'],
  gajurel: ['गजुरेल'],
  marasini: ['मरासिनी'],
  bhusal: ['भुसाल'],
  bhushal: ['भुषाल'],
  pangeni: ['पङ्गेनी', 'पंगेनी'],
  basyal: ['बस्याल'],
  dhungel: ['ढुङ्गेल'],
  bidari: ['बिडारी'],
  devkota: ['देवकोटा'],
  lohani: ['लोहनी'],
  prasai: ['प्रसाईं'],
  amatya: ['अमात्य'],
  pyakurel: ['प्याकुरेल'],
  satyal: ['सत्याल'],
  kuikel: ['कुइँकेल'],
  simkhada: ['सिंखडा', 'सिम्खडा'],
  kathayat: ['कठायत'],
  gelal: ['गेलाल'],
  ojha: ['ओझा'],
  pathak: ['पाठक'],
  pandit: ['पण्डित'],
  thakur: ['ठाकुर'],
  shukla: ['शुक्ला'],
  tripathi: ['त्रिपाठी'],
  dangal: ['दंगाल', 'दङ्गाल'],
  mahat: ['महत'],
  rawal: ['रावल'],
  bogati: ['बोगटी'],
  budhathoki: ['बुढाथोकी'],
  rayamajhi: ['रायमाझी'],
  silwal: ['सिलवाल'],
  gadtaula: ['गड्तौला'],
  badu: ['बडु'],
  chalise: ['चालिसे'],
  mudbhari: ['मुडभरी'],
  tandon: ['टण्डन'],
  bardewa: ['बर्देवा'],
  baraili: ['बराइली'],
  chudal: ['चुँडाल'],
  dhimal: ['धिमाल'],
};

function mapEnglishQueryToNepaliSurnames(entry: GotrawaliEntry, cleanQuery: string): string[] {
  const hints: string[] = [];
  for (const [enKey, neLabels] of Object.entries(EN_TO_NE_SURNAME_HINT)) {
    if (enKey.includes(cleanQuery)) {
      for (const ne of neLabels) {
        const matched = entry.surnames.filter((s) => s.includes(ne));
        hints.push(...matched);
      }
    }
  }
  return Array.from(new Set(hints));
}

export function getGotraById(id: string): GotrawaliEntry | undefined {
  return GOTRAWALI_DATA.find((g) => g.id === id);
}
