import { describe, expect, it } from 'vitest';
import { AGNISTHAPANA_CHAPTERS } from '../data/agnisthapanaData';
import { RUDRI_CHAPTERS } from '../data/rudriData';
import { DURGA_SAPTASHATI_CHAPTERS } from '../data/durgaSaptashatiData';
import { SAPTAH_MANDAP_CHAPTERS } from '../data/saptahMandapData';
import { BHAGAVAD_GITA_CHAPTERS } from '../data/bhagavadGitaData';
import {
  NAVAGRAHA_PUJA_CHAPTERS,
  JANMOTSAVA_VIDHI_CHAPTERS,
  SHILANYAS_VIDHI_CHAPTERS,
  VASTU_SHANTI_CHAPTERS,
  NAGA_PUJA_CHAPTERS,
  SHANTIKADHYAYA_CHAPTERS,
  VIVAH_PADDHATI_CHAPTERS,
  HINDU_VIVAH_DARPAN_CHAPTERS,
} from '../data/karmaVidhiData';
import {
  GRIHAVASTU_GRID_CELLS,
  GRIHAVASTU_OUTER_DEITIES,
  KUNDA_HASTADI_TABLE,
  MANDAL_CHAKRA_CHAPTERS,
  NAVAGRAHA_ANKA_YANTRAS,
  NAVAGRAHA_CHAKRA_CELLS,
  SHODASHAMATRIKA_CELLS,
} from '../data/mandalChakraData';
import {
  buildFullAgnisthapanaText,
  buildFullBhagavadGitaText,
  buildFullDurgaSaptashatiText,
  buildFullJanmotsavaVidhiText,
  buildFullMandalChakraText,
  buildFullNagaPujaText,
  buildFullNavagrahaPujaText,
  buildFullPanchagavyaText,
  buildFullRudriText,
  buildFullSaptahMandapText,
  buildFullShantikadhyayaText,
  buildFullShilanyasVidhiText,
  buildFullVastuShantiText,
  buildFullVivahPaddhatiText,
  buildFullHinduVivahDarpanText,
  buildFullBhagavataMahapuranaText,
  buildFullDeviBhagavataText,
  calculatePanchagavyaQuantities,
  formatAgnisthapanaText,
  formatBhagavadGitaText,
  formatDurgaSaptashatiText,
  formatJanmotsavaVidhiText,
  formatMandalChakraText,
  formatHinduVivahDarpanText,
  formatBhagavataMahapuranaText,
  formatDeviBhagavataText,
  formatNagaPujaText,
  formatNavagrahaPujaText,
  formatRudriText,
  formatSaptahMandapText,
  formatShantikadhyayaText,
  formatShilanyasVidhiText,
  formatVastuShantiText,
  formatVivahPaddhatiText,
  loadAgnisthapanaChapters,
  loadBhagavadGitaChapters,
  loadDurgaSaptashatiChapters,
  loadJanmotsavaVidhiChapters,
  loadMandalChakraChapters,
  loadHinduVivahDarpanChapters,
  loadBhagavataMahapuranaChapters,
  loadDeviBhagavataChapters,
  loadNagaPujaChapters,
  loadNavagrahaPujaChapters,
  loadPujaChapters,
  loadRudriChapters,
  loadSaptahMandapChapters,
  loadShantikadhyayaChapters,
  loadShilanyasVidhiChapters,
  loadVastuShantiChapters,
  loadVivahPaddhatiChapters,
  PANCHAGAVYA_DEITIES_TABLE,
  PANCHAGAVYA_INGREDIENTS,
} from '../utils/pujaEngine';

describe('Puja & Complete 42-Chapter Agnisthapana + Rudri + Durga Saptashati Engine', () => {
  it('computes classical 8:16:12:10:8:4 ratios accurately across units and multipliers', () => {
    const base = calculatePanchagavyaQuantities('masha', 1);
    expect(base.map((r) => r.calculatedAmount)).toEqual([8, 16, 12, 10, 8, 4]);
    expect(base[0].unitLabelNe).toBe('माष');

    const scaled = calculatePanchagavyaQuantities('ml', 2);
    expect(scaled.map((r) => r.calculatedAmount)).toEqual([16, 32, 24, 20, 16, 8]);
    expect(scaled[0].unitLabelNe).toBe('मि.लि. / ग्राम');

    const spoons = calculatePanchagavyaQuantities('spoon', 1);
    expect(spoons.map((r) => r.calculatedAmount)).toEqual([2, 4, 3, 2.5, 2, 1]);
  });

  it('includes all 42 sequential Agnisthapana chapters from Panchagavya to Prasadagrahana without artifacts', async () => {
    expect(PANCHAGAVYA_INGREDIENTS.length).toBe(6);
    expect(PANCHAGAVYA_DEITIES_TABLE.length).toBe(7);
    expect(AGNISTHAPANA_CHAPTERS.length).toBe(42);
    expect(await loadAgnisthapanaChapters()).toEqual(AGNISTHAPANA_CHAPTERS);
    expect(AGNISTHAPANA_CHAPTERS[0].title).toContain('पञ्चगव्य निर्माण विधिः');
    expect(AGNISTHAPANA_CHAPTERS[AGNISTHAPANA_CHAPTERS.length - 1].title).toContain('प्रसादग्रहणम्');

    const fullText = await buildFullAgnisthapanaText();
    expect(fullText).toBe(formatAgnisthapanaText(AGNISTHAPANA_CHAPTERS));
    expect(await buildFullPanchagavyaText()).toBe(fullText);

    // Ensure no legacy Kannada font substitution artifacts remain
    expect(fullText).not.toMatch(/[\u0c80-\u0cff]/);

    // Key Agnisthapana milestones across all 42 chapters
    expect(fullText).toContain('याज्ञवल्क्यस्मृति ३/३१४ मिताक्षराटीका');
    expect(fullText).toContain('गोमूत्र: ८, गोबर: १६, दूध: १२, दही: १०, घिउ: ८, कुशोदक: ४');
    expect(fullText).toContain('कर्मपात्र निर्माणविधिः');
    expect(fullText).toContain('आशन शुद्धि');
    expect(fullText).toContain('भूतोत्सारण');
    expect(fullText).toContain('पञ्चभूसंस्काराः');
    expect(fullText).toContain('प्रतिज्ञा सङ्कल्प');
    expect(fullText).toContain('सगरमाथा-गौरीशङ्कराद्यधिष्ठित-हिमालयस्य दक्षिणपार्श्वे नेपालदेशे');
    expect(fullText).toContain('स्वस्तिवाचनम्');
    expect(fullText).toContain('प्रायश्चित्त गोदान');
    expect(fullText).toContain('अष्टदिक्षु पूजनम्');
    expect(fullText).toContain('इन्धनशोधनं स्थापनं च');
    expect(fullText).toContain('अग्निसंस्कारः, स्थापनं च');
    expect(fullText).toContain('पात्रासादनम्');
    expect(fullText).toContain('स्रुवसंस्कारः');
    expect(fullText).toContain('शंख घण्टा पूजन्');
    expect(fullText).toContain('अर्घस्थापनम्');
    expect(fullText).toContain('सूर्यार्घ्यदानम्');
    expect(fullText).toContain('ऋषि पूजनम्');
    expect(fullText).toContain('अग्निपूजनम्');
    expect(fullText).toContain('अग्निप्रार्थना');
    expect(fullText).toContain('ब्राह्मण वरणम्');
    expect(fullText).toContain('पुण्याहवाचनम्');
    expect(fullText).toContain('दीपपूजा');
    expect(fullText).toContain('कलशपूजा');
    expect(fullText).toContain('गणेशपूजा');
    expect(fullText).toContain('रक्षावन्धन पूजा');
    expect(fullText).toContain('वनस्पतिपूजा');
    expect(fullText).toContain('पूस्तकपूजा');
    expect(fullText).toContain('होमसङ्कल्पः');
    expect(fullText).toContain('प्रजापत्यादिहोम');
    expect(fullText).toContain('प्रधानदेवताहोमः');
    expect(fullText).toContain('पूर्णाहुतिहोम');
    expect(fullText).toContain('पूर्णपात्रदानम्');
    expect(fullText).toContain('विसर्जनम्');
    expect(fullText).toContain('अभिषेकः');
    expect(fullText).toContain('प्रसादग्रहणम्');
    expect(fullText).toContain('जल अर्पण गर्ने।');
    expect(fullText).not.toContain('जल अर्पित करे।');
    expect(fullText).toContain('सुकुमेल, ल्वाङ-सुपारी');
    expect(fullText).toContain('॥ इत्यग्निस्थापनाविधिः ॥');
  });

  it('includes complete 14-section Sanga Rudri (Shiva Purvanga, Viniyoga & Nyasa, Dhyana, 8 Chapters, Shantyadhyaya, Svasti Prarthana & Uttaranga Puja) without Hindi intro', async () => {
    expect(RUDRI_CHAPTERS.length).toBe(14);
    expect(await loadRudriChapters()).toEqual(RUDRI_CHAPTERS);
    expect(RUDRI_CHAPTERS[0].id).toBe('rudri-purvanga');
    expect(RUDRI_CHAPTERS[1].id).toBe('rudri-viniyoga');
    expect(RUDRI_CHAPTERS[2].id).toBe('rudri-dhyana');
    expect(RUDRI_CHAPTERS[2].title).toBe('अथ ध्यानम्');
    expect(RUDRI_CHAPTERS[RUDRI_CHAPTERS.length - 1].id).toBe('rudri-uttaranga');
    const rudriText = await buildFullRudriText();
    expect(rudriText).toBe(formatRudriText(RUDRI_CHAPTERS));

    expect(rudriText).not.toContain('परिचय एवं रुद्राभिषेक प्रयोग');
    expect(rudriText).not.toContain('भाविहुँ');
    expect(rudriText).not.toContain('Parthiv Pujanam');
    expect(rudriText).not.toContain('डाउनलोड कर सकते हैं');
    expect(rudriText).toContain('शिव पूर्वाङ्ग पूजा');
    expect(rudriText).toContain('अष्टमूर्ति–नन्दी–स्कन्द पूजनम्');
    expect(rudriText).toContain('सम्पूर्ण रुद्राष्टाध्यायी महाविनियोगः');
    expect(rudriText).toContain('ऋष्यादिन्यासः, करन्यासः र हृदयादि षडङ्गन्यासः');
    expect(rudriText).toContain('ध्यायेन्नित्यं महेशं रजतगिरिनिभं');
    expect(rudriText).toContain('प्रथमोऽध्यायः');
    expect(rudriText).toContain('तन्मे मनः शिवसङ्कल्पमस्तु');
    expect(rudriText).toContain('द्वितीयोऽध्यायः');
    expect(rudriText).toContain('तृतीयोऽध्यायः');
    expect(rudriText).toContain('चतुर्थोऽध्यायः');
    expect(rudriText).toContain('पञ्चमोऽध्यायः');
    expect(rudriText).toContain('ॐ नमस्ते रुद्द्र मन्न्यव');
    expect(rudriText).toContain('षष्ठोऽध्यायः');
    expect(rudriText).toContain('सप्तमोऽध्यायः');
    expect(rudriText).toContain('अष्टमोऽध्यायः');
    expect(rudriText).toContain('शान्त्याऽध्यायः');
    expect(rudriText).toContain('स्वस्तिप्रार्थनामन्त्राऽध्यायः');
    expect(rudriText).toContain('ॐ स्वस्ति न इन्द्रो वृद्धश्रवाः');
    expect(rudriText).toContain('अथ शिव उत्तराङ्ग पूजा');
    expect(rudriText).toContain('मन्त्रपुष्पाञ्जलिः एवं कर्पूरारती');
    expect(rudriText).toContain('॥ इति शुक्लयजुर्वेदीय रुद्राष्टाध्यायी साङ्ग शिवपूर्वाङ्ग–विनियोग–उत्तराङ्गपूजाविधिः सम्पूर्णः ॥');
    expect(rudriText).not.toContain('F & Q');
    expect(rudriText).not.toContain('कुम्भ विवाह पद्धति pdf');
    expect(rudriText).not.toContain('करना चाहिए');
    expect(rudriText).not.toContain('करें।');
    expect(rudriText).not.toContain('...');
    expect(rudriText).not.toMatch(/[a-zA-Z0-9]/);
    expect(rudriText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 35-section Gita Press Shri Durga Saptashati (700 mantras across 13 chapters + all Angas & Stotras) cleanly without Marathi Ovis or OCR artifacts', async () => {
    expect(DURGA_SAPTASHATI_CHAPTERS.length).toBe(35);
    expect(await loadDurgaSaptashatiChapters()).toEqual(DURGA_SAPTASHATI_CHAPTERS);
    expect(DURGA_SAPTASHATI_CHAPTERS[0].id).toBe('saptashati-saptashloki');
    expect(DURGA_SAPTASHATI_CHAPTERS[1].id).toBe('saptashati-ashtottara');
    expect(DURGA_SAPTASHATI_CHAPTERS[34].id).toBe('saptashati-aarti');

    // Verify exact 700 mantras across Adhyayas 1..13 (Gita Press numbering)
    const adhyayaChapters = DURGA_SAPTASHATI_CHAPTERS.filter((ch) => /^saptashati-ch-\d+$/.test(ch.id));
    expect(adhyayaChapters.length).toBe(13);
    const totalMantras = adhyayaChapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra' && /॥\s*[०-९]+\s*॥/.test(b.text)).length,
      0
    );
    expect(totalMantras).toBe(700);

    const saptashatiText = await buildFullDurgaSaptashatiText();
    expect(saptashatiText).toBe(formatDurgaSaptashatiText(DURGA_SAPTASHATI_CHAPTERS));

    // Verify key Gita Press sections
    expect(saptashatiText).toContain('अथ सप्तश्लोकी दुर्गा');
    expect(saptashatiText).toContain('श्रीदुर्गाष्टोत्तरशतनामस्तोत्रम्');
    expect(saptashatiText).toContain('संक्षिप्त सप्तशती पाठविधिः एवं शापोद्धारः');
    expect(saptashatiText).toContain('अथ देव्याः कवचम्');
    expect(saptashatiText).toContain('अथ अर्गलास्तोत्रम्');
    expect(saptashatiText).toContain('अथ कीलकम्');
    expect(saptashatiText).toContain('अथ वेदोक्तं रात्रिसूक्तम्');
    expect(saptashatiText).toContain('अथ तन्त्रोक्तं रात्रिसूक्तम्');
    expect(saptashatiText).toContain('अथ श्रीदेव्यथर्वशीर्षम्');
    expect(saptashatiText).toContain('अथ नवार्णविधिः एवं सप्तशतीन्यासः');
    expect(saptashatiText).toContain('सावर्णिः सूर्यतनयो यो मनुः कथ्यतेऽष्टमः');
    expect(saptashatiText).toContain('या देवी सर्वभूतेषु');
    expect(saptashatiText).toContain('त्रयोदशोऽध्यायः — सुरथवैश्ययोर्वरप्रदानम्');
    expect(saptashatiText).toContain('उपसंहारः एवं ऋग्वेदोक्तं देवीसूक्तम्');
    expect(saptashatiText).toContain('अथ तन्त्रोक्तं देवीसूक्तम्');
    expect(saptashatiText).toContain('अथ प्राधानिकं रहस्यम्');
    expect(saptashatiText).toContain('अथ वैकृतिकं रहस्यम्');
    expect(saptashatiText).toContain('अथ मूर्तिरहस्यम्');
    expect(saptashatiText).toContain('अथ क्षमा-प्रार्थना');
    expect(saptashatiText).toContain('अथ श्रीदुर्गामानस-पूजा');
    expect(saptashatiText).toContain('अथ दुर्गाद्वात्रिंशन्नाममाला');
    expect(saptashatiText).toContain('अथ देव्यपराधक्षमापनस्तोत्रम्');
    expect(saptashatiText).toContain('अथ सिद्धकुञ्जिकास्तोत्रम्');
    expect(saptashatiText).toContain('सप्तशतीका सिद्ध सम्पुट-मन्त्रहरू');
    expect(saptashatiText).toContain('श्रीदेवीजी एवं श्रीअम्बाजी की आरती');

    // Ensure old Marathi Ovi / publisher / OCR / ITRANS junk is completely absent
    expect(saptashatiText).not.toContain('९०७ ओवी');
    expect(saptashatiText).not.toContain('शिव म्हणे अंबेसी');
    expect(saptashatiText).not.toContain('सद्भक्तांचे अनुभव');
    expect(saptashatiText).not.toContain('वनिता बुक्स');
    expect(saptashatiText).not.toContain('Pरूफ़्रेअद्');
    expect(saptashatiText).not.toContain('Eन्चोदेद्');
  });

  it('includes complete 18-section Sanga Saptaha Mandapa Puja Vidhi in Nepali & Sanskrit without Hindi or OCR artifacts', async () => {
    expect(SAPTAH_MANDAP_CHAPTERS.length).toBe(18);
    expect(await loadSaptahMandapChapters()).toEqual(SAPTAH_MANDAP_CHAPTERS);
    expect(await loadPujaChapters('saptahMandap')).toEqual(SAPTAH_MANDAP_CHAPTERS);
    expect(SAPTAH_MANDAP_CHAPTERS[0].id).toBe('mandap-mahatmya-nirmana');
    expect(SAPTAH_MANDAP_CHAPTERS[SAPTAH_MANDAP_CHAPTERS.length - 1].id).toBe('mandap-aarti-stotras');

    const mandapText = await buildFullSaptahMandapText();
    expect(mandapText).toBe(formatSaptahMandapText(SAPTAH_MANDAP_CHAPTERS));

    // Verify all major sequential Saptaha Mandap Puja Vidhi sections
    expect(mandapText).toContain('सप्ताहश्रवण मासनिर्णय, दिक्साधन र मण्डपलक्षण');
    expect(mandapText).toContain('आश्विने चोर्जके मार्गे माघे वैशाखसंज्ञके');
    expect(mandapText).toContain('पञ्चेष्टिका स्थापना');
    expect(mandapText).toContain('ॐ भद्रङ्कर्णेभिः शृणुयाम देवा');
    expect(mandapText).toContain('षोडशमातृकापूजा');
    expect(mandapText).toContain('आभ्युदयिक (नान्दी) श्राद्धविधिः');
    expect(mandapText).toContain('सर्वतोभद्रमण्डलपूजा');
    expect(mandapText).toContain('तोरण, वेद र द्वारकलश पूजा');
    expect(mandapText).toContain('मण्डपद्वारपूजा र सर्वभूतबलि');
    expect(mandapText).toContain('नवग्रहपूजनम्');
    expect(mandapText).toContain('मण्डपवास्तुपूजा');
    expect(mandapText).toContain('चतुर्लिङ्गतोभद्रमण्डलपूजा');
    expect(mandapText).toContain('सप्ताहमण्डपपूजाको १७ क्रम');
    expect(mandapText).toContain('ॐ सहस्रशीर्षा पुरुषः सहस्राक्षः सहस्रपात्');
    expect(mandapText).toContain('श्रीमद्भागवताख्यस्त्वं प्रत्यक्षः कृष्ण एव हि');
    expect(mandapText).toContain('उत्तराङ्गपूजा');
    expect(mandapText).toContain('पूर्णपात्रसङ्कल्पः');
    expect(mandapText).toContain('गणेशदक्षिणा');
    expect(mandapText).toContain('अमृताभिषेकोऽस्तु');
    expect(mandapText).toContain('ॐ जय जगदीश हरे । प्रभुका चरण उपासक कति कति पार तरे');

    // Ensure no Hindi instructional prose or PDF watermark/OCR artifacts
    expect(mandapText).not.toContain('upayogibooks');
    expect(mandapText).not.toContain('करना चाहिये');
    expect(mandapText).not.toContain('पढ़ना चाहिये');
    expect(mandapText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 20-section Shrimad Bhagavad Gita starting from Gita Mahatmya through all 18 Adhyayas and Samapana without preface or OCR artifacts', async () => {
    expect(BHAGAVAD_GITA_CHAPTERS.length).toBe(20);
    expect(await loadBhagavadGitaChapters()).toEqual(BHAGAVAD_GITA_CHAPTERS);
    expect(await loadPujaChapters('bhagavadGita')).toEqual(BHAGAVAD_GITA_CHAPTERS);
    expect(BHAGAVAD_GITA_CHAPTERS[0].id).toBe('gita-mahatmya');
    expect(BHAGAVAD_GITA_CHAPTERS[0].title).toContain('श्रीगीतामाहात्म्यम्');
    expect(BHAGAVAD_GITA_CHAPTERS[18].id).toBe('gita-ch-18');
    expect(BHAGAVAD_GITA_CHAPTERS[19].id).toBe('gita-samapana');

    // Verify all 18 Adhyayas and exact shloka count (701 across Ch 1..18)
    const adhyayas = BHAGAVAD_GITA_CHAPTERS.filter((ch) => /^gita-ch-\d+$/.test(ch.id));
    expect(adhyayas.length).toBe(18);
    const totalShlokas = adhyayas.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalShlokas).toBe(701);

    const gitaText = await buildFullBhagavadGitaText();
    expect(gitaText).toBe(formatBhagavadGitaText(BHAGAVAD_GITA_CHAPTERS));

    // Verify Mahatmya, Dhyanam, and key verses from Ch 1 through Ch 18
    expect(gitaText).toContain('मलनिर्मोचनं पुंसां जलस्नानं दिने दिने');
    expect(gitaText).toContain('ॐ पार्थाय प्रतिबोधितां भगवता नारायणेन स्वयं');
    expect(gitaText).toContain('धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः');
    expect(gitaText).toContain('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन');
    expect(gitaText).toContain('यदा यदा हि धर्मस्य ग्लानिर्भवति भारत');
    expect(gitaText).toContain('अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते');
    expect(gitaText).toContain('सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज');
    expect(gitaText).toContain('यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः');
    expect(gitaText).toContain('मोक्षसंन्यासयोगः नाम अष्टादशोऽध्यायः');

    // Ensure no preface/Bhumika/copyrighted commentary or OCR/ASCII artifacts
    expect(gitaText).not.toContain('भक्तिवेदान्त बुक ट्रस्ट');
    expect(gitaText).not.toContain('तात्पर्य :');
    expect(gitaText).not.toContain('गुरु परम्परा');
    expect(gitaText).not.toMatch(/[a-zA-Z0-9]/);
    expect(gitaText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 8-section Sankshipta Navagraha Pujan Vidhi in Nepali & Sanskrit without Hindi or OCR artifacts', async () => {
    expect(NAVAGRAHA_PUJA_CHAPTERS.length).toBe(8);
    expect(await loadNavagrahaPujaChapters()).toEqual(NAVAGRAHA_PUJA_CHAPTERS);
    expect(await loadPujaChapters('navagrahaPuja')).toEqual(NAVAGRAHA_PUJA_CHAPTERS);
    expect(NAVAGRAHA_PUJA_CHAPTERS[0].id).toBe('navagraha-purvanga');
    expect(NAVAGRAHA_PUJA_CHAPTERS[NAVAGRAHA_PUJA_CHAPTERS.length - 1].id).toBe('navagraha-stotra-prarthana');

    const navText = await buildFullNavagrahaPujaText();
    expect(navText).toBe(formatNavagrahaPujaText(NAVAGRAHA_PUJA_CHAPTERS));

    expect(navText).toContain('संक्षिप्त नवग्रह पूजन विधि');
    expect(navText).toContain('आदित्यः सविता सूर्यः खगः पूषा गभस्तिमान्');
    expect(navText).toContain('ॐ सूर्य-चन्द्र-मङ्गल-बुध-बृहस्पति-शुक्र-शनैश्चर-राहु-केतु-नवग्रहेभ्यो नमः');
    expect(navText).toContain('ॐ आ कृष्णेन रजसा वर्तमानो');
    expect(navText).toContain('ॐ केतुं कृण्वन्नकेतवे');
    expect(navText).toContain('अधिदेवता पूजनम्');
    expect(navText).toContain('प्रत्यधिदेवता पूजनम्');
    expect(navText).toContain('दशोपचार / षोडशोपचार नवग्रह पूजन विधि');
    expect(navText).toContain('नवग्रह समिधा हवन विनियोग');
    expect(navText).toContain('सामूहिक नवग्रह समिधा हवन विनियोगः');
    expect(navText).toContain('अर्कसमिधाहोमे विनियोगः');
    expect(navText).toContain('पलाशसमिधाहोमे विनियोगः');
    expect(navText).toContain('खदिरसमिधाहोमे विनियोगः');
    expect(navText).toContain('अपामार्गसमिधाहोमे विनियोगः');
    expect(navText).toContain('अश्वत्थसमिधाहोमे विनियोगः');
    expect(navText).toContain('उदुम्बरसमिधाहोमे विनियोगः');
    expect(navText).toContain('शमीसमिधाहोमे विनियोगः');
    expect(navText).toContain('दूर्वासमिधाहोमे विनियोगः');
    expect(navText).toContain('कुशसमिधाहोमे विनियोगः');
    expect(navText).toContain('जपाकुसुमसंकाशं काश्यपेयं महाद्युतिम्');
    expect(navText).toContain('ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च');
    expect(navText).toContain('॥ इति संक्षिप्त नवग्रह पूजन विधिः सम्पूर्णः ॥');

    // Ensure no Hindi instructional prose or ellipsis placeholders remain
    expect(navText).not.toContain('करना चाहिये');
    expect(navText).not.toContain('...');
    expect(navText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 7-section Janmotsava Vidhi (वर्षवृद्धि / जन्मदिन पूजन विधि) in Nepali & Sanskrit without Hindi or OCR artifacts', async () => {
    expect(JANMOTSAVA_VIDHI_CHAPTERS.length).toBe(7);
    expect(await loadJanmotsavaVidhiChapters()).toEqual(JANMOTSAVA_VIDHI_CHAPTERS);
    expect(await loadPujaChapters('janmotsavaVidhi')).toEqual(JANMOTSAVA_VIDHI_CHAPTERS);
    expect(JANMOTSAVA_VIDHI_CHAPTERS[0].id).toBe('janmotsava-niyama-snan');
    expect(JANMOTSAVA_VIDHI_CHAPTERS[JANMOTSAVA_VIDHI_CHAPTERS.length - 1].id).toBe('janmotsava-ashirvada-dana');

    const janText = await buildFullJanmotsavaVidhiText();
    expect(janText).toBe(formatJanmotsavaVidhiText(JANMOTSAVA_VIDHI_CHAPTERS));

    expect(janText).toContain('जन्मोत्सव (वर्षवृद्धि) पूजा विधिः');
    expect(janText).toContain('तिलाभ्यङ्गं तीर्थोदक-मङ्गलस्नानं च करिष्ये');
    expect(janText).toContain('ॐ परिधास्यै यशोधास्यै दीर्घायुत्वाय जरदष्टिरस्मि');
    expect(janText).toContain('ॐ परि धत्त धत्त नो वर्चसेमं जरामृत्युं कृणुत दीर्घमायुः');
    expect(janText).toContain('शुभं करोति कल्याणमारोग्यं धनसम्पदः');
    expect(janText).toContain('गौरी पद्मा शची मेधा सावित्री विजया जया');
    expect(janText).toContain('शनिभौमदिने जाते यद्दोषो ह्यभिशङ्कितः');
    expect(janText).toContain('अश्वत्थामा बलिर्व्यासो हनूमांश्च विभीषणः');
    expect(janText).toContain('मार्कण्डेय महाभाग सप्तकल्पान्तजीवन');
    expect(janText).toContain('षष्ठांशां प्रकृतेः शुद्धां सुप्रतिष्ठां च सुव्रताम्');
    expect(janText).toContain('ॐ इन्द्र जीव सूर्य जीव देवा जीवा जीव्यासम्');
    expect(janText).toContain('ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्');
    expect(janText).toContain('ॐ भूर्भुवः स्वः पोटलिके (रक्षे) सुप्रतिष्ठिता वरदा भव');
    expect(janText).toContain('येन बद्धो बली राजा दानवेन्द्रो महाबलः');
    expect(janText).toContain('तिलान् गुडं च भुञ्जीयादायुष्यं बलवर्धनम्');
    expect(janText).toContain('ॐ आयुर्दा देव जरसं गृणानो');
    expect(janText).toContain('॥ इति जन्मोत्सव (वर्षवृद्धि) पूजा विधिः सम्पूर्णः ॥');

    // Ensure no Hindi instructional prose, ellipsis, or Kannada OCR artifacts remain
    expect(janText).not.toContain('करना चाहिये');
    expect(janText).not.toContain('...');
    expect(janText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 7-section Griharambha & Shilanyasa Paddhati in Nepali & Sanskrit without Hindi or watermark artifacts', async () => {
    expect(SHILANYAS_VIDHI_CHAPTERS.length).toBe(7);
    expect(await loadShilanyasVidhiChapters()).toEqual(SHILANYAS_VIDHI_CHAPTERS);
    expect(await loadPujaChapters('shilanyasVidhi')).toEqual(SHILANYAS_VIDHI_CHAPTERS);
    expect(SHILANYAS_VIDHI_CHAPTERS[0].id).toBe('shilanyas-muhurta-vichara');
    expect(SHILANYAS_VIDHI_CHAPTERS[SHILANYAS_VIDHI_CHAPTERS.length - 1].id).toBe('shilanyas-kilaka-sthapana');

    const shiText = await buildFullShilanyasVidhiText();
    expect(shiText).toBe(formatShilanyasVidhiText(SHILANYAS_VIDHI_CHAPTERS));

    expect(shiText).toContain('पौषफाल्गुनवैशाखमाघश्रावणकार्तिकाः');
    expect(shiText).toContain('भाद्रत्रये शिरः प्राच्यां याम्यां मार्गत्रये शिरः');
    expect(shiText).toContain('हरियुवतितुलायां खन्यते चाग्निकोणे');
    expect(shiText).toContain('नूतनगृहारम्भं (शिलान्यासं) करिष्ये');
    expect(shiText).toContain('ॐ वास्तोष्पते प्रति जानीह्यस्मान्');
    expect(shiText).toContain('ॐ नन्दे नन्दय वासिष्ठे वसुभिः प्रजया सह');
    expect(shiText).toContain('ॐ यथाचलो गुरुमेरुरावासमचलं मम');
    expect(shiText).toContain('ॐ स्थिरो भव वीड्वङ्ग आशुर्भव वाज्यर्वन्');
    expect(shiText).toContain('॥ इति गृहारम्भ / शिलान्यास पद्धतिः सम्पूर्णा ॥');

    // Ensure no Hindi prose, publisher watermark, phone numbers, ellipsis, or OCR junk remain
    expect(shiText).not.toContain('मानव विकास फाउन्डेशन');
    expect(shiText).not.toContain('अखिलेश द्विवेदी');
    expect(shiText).not.toContain('करना चाहिए');
    expect(shiText).not.toContain('...');
    expect(shiText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 8-section Vastu Shanti Paddhati (वास्तुशान्ति एवं गृहप्रवेश) in Nepali & Sanskrit without Hindi or OCR artifacts', async () => {
    expect(VASTU_SHANTI_CHAPTERS.length).toBe(8);
    expect(await loadVastuShantiChapters()).toEqual(VASTU_SHANTI_CHAPTERS);
    expect(await loadPujaChapters('vastuShanti')).toEqual(VASTU_SHANTI_CHAPTERS);
    expect(VASTU_SHANTI_CHAPTERS[0].id).toBe('vastu-shanti-intro-sankalpa');
    expect(VASTU_SHANTI_CHAPTERS[VASTU_SHANTI_CHAPTERS.length - 1].id).toBe('vastu-shanti-visarjana');

    const vastuText = await buildFullVastuShantiText();
    expect(vastuText).toBe(formatVastuShantiText(VASTU_SHANTI_CHAPTERS));

    expect(vastuText).toContain('वास्तुशान्ति पद्धतिः');
    expect(vastuText).toContain('नमस्ते वास्तुपुरुष भूशय्याभिरत प्रभो');
    expect(vastuText).toContain('ॐ ब्रह्मणे नमः');
    expect(vastuText).toContain('ॐ शिखिने नमः');
    expect(vastuText).toContain('ॐ अदितये नमः');
    expect(vastuText).toContain('ॐ चरक्यै नमः');
    expect(vastuText).toContain('ॐ वास्तोष्पते प्रति जानीह्यस्मान् स्वावेशो अनमीवो भवा नः');
    expect(vastuText).toContain('ॐ आपो अस्मान् मातरः शुन्धयन्तु घृतेन नो घृतप्वः पुनन्तु');
    expect(vastuText).toContain('ॐ गृहमाविशाम्यहं सपत्नीकः सपरिवारः');
    expect(vastuText).toContain('॥ इति वास्तुशान्ति पद्धतिः सम्पूर्णा ॥');

    // Ensure no Hindi instructional prose, ellipsis, or Kannada OCR artifacts remain
    expect(vastuText).not.toContain('करना चाहिए');
    expect(vastuText).not.toContain('करें।');
    expect(vastuText).not.toContain('...');
    expect(vastuText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 8-section Nag Devta Pujan & Kalasarpa Dosha Shanti Vidhi in Nepali & Sanskrit without Hindi or watermark artifacts', async () => {
    expect(NAGA_PUJA_CHAPTERS.length).toBe(8);
    expect(await loadNagaPujaChapters()).toEqual(NAGA_PUJA_CHAPTERS);
    expect(await loadPujaChapters('nagaPuja')).toEqual(NAGA_PUJA_CHAPTERS);
    expect(NAGA_PUJA_CHAPTERS[0].id).toBe('naga-puja-intro-samagri');
    expect(NAGA_PUJA_CHAPTERS[NAGA_PUJA_CHAPTERS.length - 1].id).toBe('naga-puja-aarti-visarjana');

    const nagaText = await buildFullNagaPujaText();
    expect(nagaText).toBe(formatNagaPujaText(NAGA_PUJA_CHAPTERS));

    expect(nagaText).toContain('कालसर्पशान्तये श्रीनागदेवता पूजन विधिः');
    expect(nagaText).toContain('ब्रह्मलोके च ये सर्पाः शेषनागपुरोगमाः');
    expect(nagaText).toContain('अनन्तं वासुकिं शेषं पद्मनाभं च कम्बलम्');
    expect(nagaText).toContain('सर्वे नागाः प्रीयन्तां मे ये केचित् पृथिवीतले');
    expect(nagaText).toContain('ॐ नमोऽस्तु सर्पेभ्यो ये के च पृथिवीमनु');
    expect(nagaText).toContain('ॐ नागकुलाय विद्महे विषदन्ताय धीमहि');
    expect(nagaText).toContain('ॐ अनन्ताय नमः');
    expect(nagaText).toContain('ॐ वासुकये नमः');
    expect(nagaText).toContain('ॐ रां राहवे नमः');
    expect(nagaText).toContain('ॐ कें केतवे नमः');
    expect(nagaText).toContain('॥ इति कालसर्प दोष शान्तये श्रीनागदेवता पूजन विधिः सम्पूर्णः ॥');

    // Ensure no Hindi instructional prose, promotional contacts/watermarks, ellipsis, or OCR artifacts remain
    expect(nagaText).not.toContain('राज वर्मा');
    expect(nagaText).not.toContain('mahakalshakti');
    expect(nagaText).not.toContain('करना चाहिए');
    expect(nagaText).not.toContain('करें।');
    expect(nagaText).not.toContain('...');
    expect(nagaText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 8-section Shantikadhyaya (Shiva Dharma Purana, 284 verses) in Nepali & Sanskrit without Hindi or OCR artifacts', async () => {
    expect(SHANTIKADHYAYA_CHAPTERS.length).toBe(8);
    expect(await loadShantikadhyayaChapters()).toEqual(SHANTIKADHYAYA_CHAPTERS);
    expect(await loadPujaChapters('shantikadhyaya')).toEqual(SHANTIKADHYAYA_CHAPTERS);
    expect(SHANTIKADHYAYA_CHAPTERS[0].id).toBe('shantikadhyaya-shiva-parivara');
    expect(SHANTIKADHYAYA_CHAPTERS[SHANTIKADHYAYA_CHAPTERS.length - 1].id).toBe(
      'shantikadhyaya-phalashruti-shanti'
    );

    const shantiText = await buildFullShantikadhyayaText();
    expect(shantiText).toBe(formatShantikadhyayaText(SHANTIKADHYAYA_CHAPTERS));

    // Verify all 284 numbered shlokas are present sequentially without OCR drops
    const verseNums = Array.from(shantiText.matchAll(/॥\s*([०-९]+)\s*॥/g)).map((m) => m[1]);
    expect(verseNums.length).toBe(284);
    expect(verseNums[0]).toBe('१');
    expect(verseNums[283]).toBe('२८४');

    expect(shantiText).toContain('अथ शिवधर्माख्यस्योपपुराणस्य शान्तिकाध्यायः प्रारभ्यते');
    expect(shantiText).toContain('अतः परमिदं गुह्यं रुद्रोद्गीतं महोदयम्');
    expect(shantiText).toContain('नन्दा भद्रा च सुरभिः सुशीला सुमनास्तथा');
    expect(shantiText).toContain('अमरावती नाम पुरी पूर्वभागे व्यवस्थिता');
    expect(shantiText).toContain('सहस्रकिरणः श्रीमान् सप्ताश्वकृतवाहनः');
    expect(shantiText).toContain('अनन्तो नागराजेन्द्रः शिवपादार्चने रतः');
    expect(shantiText).toContain('गङ्गा पुण्या महादेवी यमुना नर्मदा नदी');
    expect(shantiText).toContain('जपात्मयोगसंस्थाय जपसंशुद्धचेतसे');
    expect(shantiText).toContain('इत्येतं शान्तिकाध्यायं यः पठेच्छृणुयादपि');
    expect(shantiText).toContain('॥ इति शिवधर्माख्ये उपपुराणे नन्दिकेश्वरसंवादे शान्तिकाध्यायः समाप्तः शुभः ॥');

    // Ensure no Hindi instructional prose, ellipsis, Latin chars, or OCR noise remain
    expect(shantiText).not.toContain('करना चाहिए');
    expect(shantiText).not.toContain('करें।');
    expect(shantiText).not.toContain('...');
    expect(shantiText).not.toContain('विसूचिका');
    expect(shantiText).not.toMatch(/[a-zA-Z0-9]/);
    expect(shantiText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 9-section Vivah Paddhati Nepali (Paraskara Grihya Sutra & Nepali Vedic customs) without Hindi or OCR artifacts', async () => {
    expect(VIVAH_PADDHATI_CHAPTERS.length).toBe(9);
    expect(await loadVivahPaddhatiChapters()).toEqual(VIVAH_PADDHATI_CHAPTERS);
    expect(await loadPujaChapters('vivahPaddhati')).toEqual(VIVAH_PADDHATI_CHAPTERS);
    expect(VIVAH_PADDHATI_CHAPTERS[0].id).toBe('vivah-purvanga-mandap');
    expect(VIVAH_PADDHATI_CHAPTERS[VIVAH_PADDHATI_CHAPTERS.length - 1].id).toBe(
      'vivah-bidaai-chultho-chaturthi'
    );

    const vivahText = await buildFullVivahPaddhatiText();
    expect(vivahText).toBe(formatVivahPaddhatiText(VIVAH_PADDHATI_CHAPTERS));

    expect(vivahText).toContain('नेपाली–वैदिक विवाहपद्धतिः प्रारभ्यते');
    expect(vivahText).toContain('कन्यादान महासङ्कल्पः');
    expect(vivahText).toContain('कन्यां कनकसम्पन्नां कनकाभरणैर्युताम्');
    expect(vivahText).toContain('ॐ गृभ्णामि ते सौभगत्वाय हस्तं');
    expect(vivahText).toContain('ॐ आरोहेममश्मानमश्मेव त्वँ स्थिरा भव');
    expect(vivahText).toContain('ॐ अर्यमणं नु देवं कन्या अग्निमयक्षत');
    expect(vivahText).toContain('ॐ एकमिषे विष्णुस्त्वा नयतु');
    expect(vivahText).toContain('ॐ सखे सप्तपदा भव सा मामनुव्रता भव विष्णुस्त्वा नयतु');
    expect(vivahText).toContain('ॐ मम व्रते ते हृदयं दधामि');
    expect(vivahText).toContain('ॐ सुमङ्गलीरियं वधूरिमाँ समेत पश्यत');
    expect(vivahText).toContain('ॐ वसोः पवित्रमसि शतधारं');
    expect(vivahText).toContain('॥ इति नेपाली वैदिक विवाहपद्धतिः सम्पूर्णा शुभा भवतु ॥');

    // Ensure no Hindi instructional prose, ellipsis, Latin chars, or OCR artifacts remain
    expect(vivahText).not.toContain('करना चाहिए');
    expect(vivahText).not.toContain('करें।');
    expect(vivahText).not.toContain('...');
    expect(vivahText).not.toMatch(/[a-zA-Z0-9]/);
    expect(vivahText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 9-section Mandal Chakra Gyan (Sarvatobhadra, Page 19 Grihavastu 63-pad, 64 Yogini, Kundas, and Yantras) in Nepali & Sanskrit without Hindi or promotional artifacts', async () => {
    expect(MANDAL_CHAKRA_CHAPTERS.length).toBe(9);
    expect(await loadMandalChakraChapters()).toEqual(MANDAL_CHAKRA_CHAPTERS);
    expect(await loadPujaChapters('mandalChakra')).toEqual(MANDAL_CHAKRA_CHAPTERS);
    expect(MANDAL_CHAKRA_CHAPTERS[0].id).toBe('mandal-sarvatobhadra-lingatobhadra');
    expect(MANDAL_CHAKRA_CHAPTERS[MANDAL_CHAKRA_CHAPTERS.length - 1].id).toBe('mandal-puja-yantrani');

    // Structured visual diagram datasets
    expect(GRIHAVASTU_GRID_CELLS.length).toBe(37);
    expect(GRIHAVASTU_OUTER_DEITIES.length).toBe(16);
    expect(NAVAGRAHA_CHAKRA_CELLS.length).toBe(9);
    expect(SHODASHAMATRIKA_CELLS.length).toBe(16);
    expect(KUNDA_HASTADI_TABLE.length).toBe(11);
    expect(NAVAGRAHA_ANKA_YANTRAS.length).toBe(9);

    const mandalText = await buildFullMandalChakraText();
    expect(mandalText).toBe(formatMandalChakraText(MANDAL_CHAKRA_CHAPTERS));

    expect(mandalText).toContain('सर्वतोभद्रचक्रम्');
    expect(mandalText).toContain('द्वादशलिङ्गतोभद्रं हरिहरमण्डलम्');
    expect(mandalText).toContain('गौरीतिलक मण्डलम्');
    expect(mandalText).toContain('वारुणमण्डलचक्रम्');
    expect(mandalText).toContain('ब्रह्माशिलास्वरूपम्');
    expect(mandalText).toContain('स्वर्णकूर्मस्वरूपम्');
    expect(mandalText).toContain('षोडशमातृकाचक्रम्');
    expect(mandalText).toContain('वसोर्द्धाराचक्रम्');
    expect(mandalText).toContain('चतुःषष्टियोगिनीचक्रम्');
    expect(mandalText).toContain('क्षेत्रपालचक्रम्');
    expect(mandalText).toContain('गृहवास्तुचक्रम्');
    expect(mandalText).toContain('ॐ ब्रह्मणे नमः ६२ (रक्त)');
    expect(mandalText).toContain('ॐ पिलिपिच्छाय नमः ५३ (पीत)');
    expect(mandalText).toContain('वृषवास्तु पद ५१');
    expect(mandalText).toContain('तोरणद्वारचक्रम्');
    expect(mandalText).toContain('कुण्डसिद्धि — हस्तादिमानम्');
    expect(mandalText).toContain('श्री नवग्रह अङ्क–यन्त्रम्');
    expect(mandalText).toContain('श्री हरिद्रा–गणेशसिद्धियन्त्रम्');
    expect(mandalText).toContain('श्री दक्षिणकालीपूजनयन्त्रम्');
    expect(mandalText).toContain('॥ इति मण्डलचक्रज्ञानम् (४१ पृष्ठ संग्रह) सम्पूर्णम् ॥');

    // Ensure no Hindi instructional prose, promotional contacts, ellipsis, ASCII, or Kannada OCR artifacts remain
    expect(mandalText).not.toContain('करना चाहिए');
    expect(mandalText).not.toContain('करें।');
    expect(mandalText).not.toContain('मंगाने के लिए');
    expect(mandalText).not.toContain('...');
    expect(mandalText).not.toMatch(/[a-zA-Z0-9]/);
    expect(mandalText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 8-section Vedic Vivah Darpan (Mantra-Meanings, Vriddhi, Shubhadrishti, Mala Badal, Sampradan, Saptapadi & Kanakanjali) cleanly', async () => {
    expect(HINDU_VIVAH_DARPAN_CHAPTERS.length).toBe(8);
    expect(await loadHinduVivahDarpanChapters()).toEqual(HINDU_VIVAH_DARPAN_CHAPTERS);
    expect(await loadPujaChapters('hinduVivahDarpan')).toEqual(HINDU_VIVAH_DARPAN_CHAPTERS);
    expect(HINDU_VIVAH_DARPAN_CHAPTERS[0].id).toBe('darpan-intro-purvanga');
    expect(HINDU_VIVAH_DARPAN_CHAPTERS[HINDU_VIVAH_DARPAN_CHAPTERS.length - 1].id).toBe(
      'darpan-ashirvada-grihapravesha'
    );

    const darpanText = await buildFullHinduVivahDarpanText();
    expect(darpanText).toBe(formatHinduVivahDarpanText(HINDU_VIVAH_DARPAN_CHAPTERS));

    expect(darpanText).toContain('वृद्धिश्राद्ध (नान्दीमुख)');
    expect(darpanText).toContain('सप्तप्रदक्षिणा (सात फन्का)');
    expect(darpanText).toContain('शुभदृष्टि');
    expect(darpanText).toContain('माल्यपरिवर्तनम् (स्वयंवर मालाबदल)');
    expect(darpanText).toContain('कन्या सम्प्रदानम्');
    expect(darpanText).toContain('ॐ एकमिषे विष्णुस्त्वा नयतु');
    expect(darpanText).toContain('ॐ सखे सप्तपदा भव सा मामनुव्रता भव विष्णुस्त्वा नयतु');
    expect(darpanText).toContain('कनकाञ्जलि वाक्यम्');
    expect(darpanText).toContain('नवविवाहित दम्पतीका लागि शास्त्रोक्त दश जीवन–सूत्र');
    expect(darpanText).toContain('॥ इति मन्त्रार्थसहितः वैदिक विवाह दर्पणः (विवाह कर्म विधिः) सम्पूर्णः शुभं भवतु ॥');

    // Ensure no Hindi instructional prose, ellipsis, ASCII, or Kannada OCR artifacts remain
    expect(darpanText).not.toContain('करना चाहिए');
    expect(darpanText).not.toContain('करें।');
    expect(darpanText).not.toContain('...');
    expect(darpanText).not.toMatch(/[a-zA-Z0-9]/);
    expect(darpanText).not.toMatch(/[\u0c80-\u0cff]/);
  });

  it('includes complete 337-section Srimad Bhagavata Mahapurana with unabridged all 12 Skandhas (335 Adhyayas: 19+10+33+31+26+19+15+24+24+90+31+13) verbatim Sanskrit alternating with Nepali shlokas and Bhavanuvada', async () => {
    const BHAGAVATA_MAHAPURANA_CHAPTERS = await loadBhagavataMahapuranaChapters();
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS.length).toBe(337);
    expect(await loadBhagavataMahapuranaChapters()).toEqual(BHAGAVATA_MAHAPURANA_CHAPTERS);
    expect(await loadPujaChapters('bhagavataMahapurana')).toEqual(BHAGAVATA_MAHAPURANA_CHAPTERS);
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[0].id).toBe('bhagavata-mahatmya');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[1].id).toBe('bhagavata-skandha-1-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[19].id).toBe('bhagavata-skandha-1-ch-19');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[20].id).toBe('bhagavata-skandha-2-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[29].id).toBe('bhagavata-skandha-2-ch-10');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[30].id).toBe('bhagavata-skandha-3-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[62].id).toBe('bhagavata-skandha-3-ch-33');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[63].id).toBe('bhagavata-skandha-4-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[93].id).toBe('bhagavata-skandha-4-ch-31');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[94].id).toBe('bhagavata-skandha-5-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[119].id).toBe('bhagavata-skandha-5-ch-26');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[120].id).toBe('bhagavata-skandha-6-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[138].id).toBe('bhagavata-skandha-6-ch-19');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[139].id).toBe('bhagavata-skandha-7-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[153].id).toBe('bhagavata-skandha-7-ch-15');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[154].id).toBe('bhagavata-skandha-8-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[177].id).toBe('bhagavata-skandha-8-ch-24');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[178].id).toBe('bhagavata-skandha-9-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[201].id).toBe('bhagavata-skandha-9-ch-24');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[202].id).toBe('bhagavata-skandha-10-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[250].id).toBe('bhagavata-skandha-10-ch-49');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[251].id).toBe('bhagavata-skandha-10-ch-50');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[291].id).toBe('bhagavata-skandha-10-ch-90');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[292].id).toBe('bhagavata-skandha-11-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[322].id).toBe('bhagavata-skandha-11-ch-31');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[323].id).toBe('bhagavata-skandha-12-ch-1');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[335].id).toBe('bhagavata-skandha-12-ch-13');
    expect(BHAGAVATA_MAHAPURANA_CHAPTERS[BHAGAVATA_MAHAPURANA_CHAPTERS.length - 1].id).toBe(
      'bhagavata-skandha-12-parayana'
    );

    const bhagavatText = await buildFullBhagavataMahapuranaText();
    expect(bhagavatText).toBe(formatBhagavataMahapuranaText(BHAGAVATA_MAHAPURANA_CHAPTERS));

    const mahatmyaText = BHAGAVATA_MAHAPURANA_CHAPTERS[0].blocks.map((b) => b.text).join('\n');
    expect(mahatmyaText).not.toContain('पारायण / श्रवण सङ्कल्प');
    expect(mahatmyaText).not.toContain('हरिः ॐ तत्सत् श्रीविष्णुः');

    // Verify alternating verbatim Sanskrit Moola shlokas and matching Nepali Chhandobaddha shlokas across all sections
    expect(bhagavatText).toContain('सच्चिदानन्दरूपाय विश्वोत्पत्यादिहेतवे');
    expect(bhagavatText).toContain('सच्चिदानन्दरूपी हौ सृष्टि–स्थिति–विनाशक');
    expect(bhagavatText).toContain('पूर्ण द्वादशस्कन्ध अध्याय सूची');
    expect(bhagavatText).toContain('जन्माद्यस्य यतोऽन्वयादितरतश्चार्थेष्वभिज्ञः स्वराट्');
    expect(bhagavatText).toContain('जन्मादी सब सृष्टि कारण उनै स्वाधीन जो नै भए');
    expect(bhagavatText).toContain('एतावदेव जिज्ञास्यं तत्त्वजिज्ञासुनाऽऽत्मनः');
    expect(bhagavatText).toContain('जितं जितं तेऽजित यज्ञभावन');
    expect(bhagavatText).toContain('सतां प्रसङ्गान्मम वीर्यसंविदो');
    expect(bhagavatText).toContain('योऽन्तः प्रविश्य मम वाचमिमां प्रसुप्तां');
    expect(bhagavatText).toContain('महत्सेवां द्वारमाहुर्विमुक्तेस्');
    expect(bhagavatText).toContain('श्रवणं कीर्तनं विष्णोः स्मरणं पादसेवनम्');
    expect(bhagavatText).toContain('यस्मिन्निदं यतश्चेदं येनेदं य इदं स्वयम्');
    expect(bhagavatText).toContain('अहं भक्तपराधीनो ह्यस्वतन्त्र इव द्विज');
    expect(bhagavatText).toContain('तव कथामृतं तप्तजीवनं कविभिरीडितं कल्मषापहम्');
    expect(bhagavatText).toContain('श्रुत्वा गुणान् भुवनसुन्दर शृण्वतां ते');
    expect(bhagavatText).toContain('न साधयति मां योगो न साङ्ख्यं धर्म उद्धव');
    expect(bhagavatText).toContain('ग्रन्थोऽष्टादशसाहस्रो द्वादशस्कन्धसंमितः');
    expect(bhagavatText).toContain('कृष्णाय वासुदेवाय हरये परमात्मने');
    expect(bhagavatText).toContain('सात दिवसीय श्रीमद्भागवत सप्ताह पारायण क्रमः');
    expect(bhagavatText).toContain('॥ इति श्रीमद्भागवत महापुराण माहात्म्य एवं द्वादशस्कन्ध–पारायणसारः सम्पूर्णः ॥');

    // Verify complete unabridged Pratham Skandha (all 19 Adhyayas: १–१९, all 796 verse pairs)
    const skandha1Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-1-ch-\d+$/.test(c.id)
    );
    expect(skandha1Chapters.length).toBe(19);
    const totalSkandha1Pairs = skandha1Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha1Pairs).toBe(796);

    const skandha1AllText = skandha1Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha1AllText).toContain('स वै पुंसां परो धर्मो यतो भक्तिरधोक्षजे');
    expect(skandha1AllText).toContain('सर्वोत्तम यही धर्म');
    expect(skandha1AllText).toContain('कृष्णस्तु भगवान् स्वयम्');
    expect(skandha1AllText).toContain('यी सब अंश हुन् पक्का');
    expect(skandha1AllText).toContain('आत्मारामाश्च मुनयो निर्ग्रन्था');
    expect(skandha1AllText).toContain('आत्माराम मुनी सन्त');
    expect(skandha1AllText).toContain('यदा मुकुन्दो भगवानिमां महीं');
    expect(skandha1AllText).toContain('जबै मुकुन्दे प्रभुले मही तजे');
    expect(skandha1AllText).toContain('तुलयाम लवेनापि न स्वर्गं');
    expect(skandha1AllText).toContain('तुलै गर्दिनँ लेवैले');
    expect(skandha1AllText).toContain('तं मोपयातं प्रतियन्तु विप्रा');
    expect(skandha1AllText).toContain('श्रीविप्र जानून् शरणागतै म');
    expect(skandha1AllText).toContain('अतः पृच्छामि संसिद्धिं');
    expect(skandha1AllText).toContain('योगीका परमै श्रेष्ठ सोध्छु संसिद्धि साधन');

    for (const ch of skandha1Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Dwitiya Skandha (all 10 Adhyayas: १–१०, all 377 verse pairs / 391 shlokas)
    const skandha2Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-2-ch-\d+$/.test(c.id)
    );
    expect(skandha2Chapters.length).toBe(10);
    const totalSkandha2Pairs = skandha2Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha2Pairs).toBe(377);

    const skandha2AllText = skandha2Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha2AllText).toContain('तस्माद्भारत सर्वात्मा भगवान् ईश्वरो हरिः');
    expect(skandha2AllText).toContain('अभयै चाहने जस्ले हे राजा भरतर्षभ');
    expect(skandha2AllText).toContain('अकामः सर्वकामो वा मोक्षकाम उदारधीः');
    expect(skandha2AllText).toContain('निष्काम सर्वकामी वा मोक्षकामी उदारधी');
    expect(skandha2AllText).toContain('यत्कीर्तनं यत्स्मरणं यदीक्षणं');
    expect(skandha2AllText).toContain('यै नाम कीर्तन् स्मृति देव दर्शनम्');
    expect(skandha2AllText).toContain('प्रविष्टः कर्णरन्ध्रेण स्वानां भावसरोरुहम्');
    expect(skandha2AllText).toContain('पसी ती कर्णरन्ध्रैले भक्तैको भावपद्ममा');
    expect(skandha2AllText).toContain('अहमेवासमेकोऽग्रे नान्यत् यत्सदसत्परम्');
    expect(skandha2AllText).toContain('आदीमा म थिँए एक्लो मबिना अरु छैन नि');
    expect(skandha2AllText).toContain('अत्र सर्गो विसर्गश्च स्थानं पोषणमूतयः');
    expect(skandha2AllText).toContain('सर्गै विसर्गै स्थानै र पोषणै ऊति सत्कथा');

    for (const ch of skandha2Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Tritiya Skandha (all 33 Adhyayas: १–३३, all 1378 verse pairs / 1416 shlokas)
    const skandha3Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-3-ch-\d+$/.test(c.id)
    );
    expect(skandha3Chapters.length).toBe(33);
    const totalSkandha3Pairs = skandha3Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha3Pairs).toBe(1378);

    const skandha3AllText = skandha3Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha3AllText).toContain('एवमेतत्पुरा पृष्टो मैत्रेयो भगवान् किल');
    expect(skandha3AllText).toContain('विदुरै धर्मका ज्ञानी वनमा जाँदथे तब');
    expect(skandha3AllText).toContain('अहो बकी यं स्तनकालकूटं');
    expect(skandha3AllText).toContain('पापी बकीले विष नै पिलायो');
    expect(skandha3AllText).toContain('जितं जितं तेऽजित यज्ञभावन');
    expect(skandha3AllText).toContain('विजित्य दे हे अजिते महाप्रभो');
    expect(skandha3AllText).toContain('प्रसङ्गमजरं पाशं आत्मनः कवयो विदुः');
    expect(skandha3AllText).toContain('अटूट बन्ध हो प्रीती जान्दछन् कवि वा जनै');
    expect(skandha3AllText).toContain('सतां प्रसङ्गान्मम वीर्यसंविदो');
    expect(skandha3AllText).toContain('सत्सङ्ग मा गौरव गान सुन्द छन्');
    expect(skandha3AllText).toContain('मद्भयाद् वाति वातोऽयं सूर्यस्तपति मद्भयात्');
    expect(skandha3AllText).toContain('मेरै भया बहे वायू सूर्य ताप्दछ नित्य नै');
    expect(skandha3AllText).toContain('प्रसन्नवदनाम्भोजं पद्मगर्भारुणेक्षणम्');
    expect(skandha3AllText).toContain('प्रसन्न मुख अम्भोज पद्म केशर लोचनी');
    expect(skandha3AllText).toContain('अहं सर्वेषु भूतेषु भूतात्मावस्थितः सदा');
    expect(skandha3AllText).toContain('म छु भूत सबैमा नै भूतात्मा सबमै भनी');
    expect(skandha3AllText).toContain('यन्नामधेयश्रवणानुकीर्तनाद्');
    expect(skandha3AllText).toContain('जसै प्रभो नाम भजी र जप्द ले');

    for (const ch of skandha3Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Chaturtha Skandha (all 31 Adhyayas: १–३१, all 1341 verse pairs / 1456 shlokas)
    const skandha4Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-4-ch-\d+$/.test(c.id)
    );
    expect(skandha4Chapters.length).toBe(31);
    const totalSkandha4Pairs = skandha4Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha4Pairs).toBe(1341);

    const skandha4AllText = skandha4Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha4AllText).toContain('मनोस्तु शतरूपायां तिस्रः कन्याश्च जज्ञिरे');
    expect(skandha4AllText).toContain('मनु र शतरूपामा तीन कन्या भए हर');
    expect(skandha4AllText).toContain('योऽन्तः प्रविश्य मम वाचमिमां प्रसुप्तां');
    expect(skandha4AllText).toContain('मम अन्तर्यामी सुप्त वाणी जगाउने');
    expect(skandha4AllText).toContain('नमः पङ्कजनाभाय भूतसूक्ष्मेन्द्रियात्मने');
    expect(skandha4AllText).toContain('पङ्कजनाभ सूक्ष्म भूत इन्द्रिय स्वामी शान्त');
    expect(skandha4AllText).toContain('यथा तरोर्मूलनिषेचनेन तृप्यन्ति तत्स्कन्धभुजोपशाखाः');
    expect(skandha4AllText).toContain('वृक्ष मूल सिँचेमा हाँगा पात');
    expect(skandha4AllText).not.toContain('एकोनत्रिंशोऽध्यायः तृतीय स्कन्धः');

    for (const ch of skandha4Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Panchama Skandha (all 26 Adhyayas: १–२६, all 655 verse pairs / 668 shlokas)
    const skandha5Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-5-ch-\d+$/.test(c.id)
    );
    expect(skandha5Chapters.length).toBe(26);
    const totalSkandha5Pairs = skandha5Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha5Pairs).toBe(655);

    const skandha5AllText = skandha5Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha5AllText).toContain('प्रियव्रतो भागवत आत्मारामः कथं मुने');
    expect(skandha5AllText).toContain('प्रियव्रत महाभक्त आत्मारामी थिए मुनि');
    expect(skandha5AllText).toContain('नायं देहो देहभाजां नृलोके');
    expect(skandha5AllText).toContain('यो देह हाम्रो नरलोक भित्र');
    expect(skandha5AllText).toContain('महत्सेवां द्वारमाहुर्विमुक्तेस्तमोद्वारं');
    expect(skandha5AllText).toContain('आऊँ सेवौँ सन्तको द्वार मुक्ति');
    expect(skandha5AllText).toContain('ज्ञानं विशुद्धं परमार्थमेक');
    expect(skandha5AllText).toContain('ज्ञानै विशुद्धै परमार्थ एक');
    expect(skandha5AllText).toContain('स्वस्त्यस्तु विश्वस्य खलः प्रसीदता');
    expect(skandha5AllText).toContain('कल्याण होस् विश्व र दुष्ट साधुता');
    expect(skandha5AllText).toContain('अहो अमीषां किमकारि शोभनं');
    expect(skandha5AllText).toContain('अहो यिनीले कुन पुण्य कर्मले');
    expect(skandha5AllText).toContain('भूद्वीपवर्षसरिदद्रिनभःसमुद्र');
    expect(skandha5AllText).toContain('गाएँ मले नृप–वरै अतिदिव्य रूप');

    for (const ch of skandha5Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Shashtham Skandha (all 19 Adhyayas: १–१९, all 785 verse pairs / 851 shlokas)
    const skandha6Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-6-ch-\d+$/.test(c.id)
    );
    expect(skandha6Chapters.length).toBe(19);
    const totalSkandha6Pairs = skandha6Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha6Pairs).toBe(785);

    const skandha6AllText = skandha6Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha6AllText).toContain('निवृत्तिमार्गः कथित आदौ भगवता यथा');
    expect(skandha6AllText).toContain('निवृत्तिमार्ग हे नाथ पहिले नै बताइयो');
    expect(skandha6AllText).toContain('साङ्केत्यं पारिहास्यं वा स्तोभं हेलनमेव वा');
    expect(skandha6AllText).toContain('वैकुण्ठे नाम जप्दामा सर्वपाप हरिन्छ नि');
    expect(skandha6AllText).toContain('धर्मं तु साक्षाद् भगवत्प्रणीतं');
    expect(skandha6AllText).toContain('यो धर्म साक्षात् प्रभुले रचेको');
    expect(skandha6AllText).toContain('मां केशवो गदया प्रातरव्याद्');
    expect(skandha6AllText).toContain('श्रीकेशवै प्रात गदा समाती');
    expect(skandha6AllText).toContain('अहं हरे तव पादैकमूल');
    expect(skandha6AllText).toContain('म दास बन्छू तव पादमूल');
    expect(skandha6AllText).toContain('न नाकपृष्ठं न च पारमेष्ठ्यं');
    expect(skandha6AllText).toContain('न स्वर्गलोकै न त ब्रह्मधाम');

    for (const ch of skandha6Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Saptama Skandha (all 15 Adhyayas: १–१५, all 690 verse pairs / 751 shlokas)
    const skandha7Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-7-ch-\d+$/.test(c.id)
    );
    expect(skandha7Chapters.length).toBe(15);
    const totalSkandha7Pairs = skandha7Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha7Pairs).toBe(692);

    const skandha7AllText = skandha7Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha7AllText).toContain('समः प्रियः सुहृद्ब्रह्मन् भूतानां भगवान् स्वयम्');
    expect(skandha7AllText).toContain('समै प्रेमी सुहृद् प्राणी सबका भगवान् स्वयम्');
    expect(skandha7AllText).toContain('श्रवणं कीर्तनं विष्णोः स्मरणं पादसेवनम्');
    expect(skandha7AllText).toContain('श्रवण, कीर्तनै विष्णु स्मरण, पादसेवन');
    expect(skandha7AllText).toContain('कौमार आचरेत्प्राज्ञो धर्मान् भागवतानिह');
    expect(skandha7AllText).toContain('बाल्यमै धर्म यो जान्नू बुद्धिमान् जनले यहाँ');
    expect(skandha7AllText).toContain('सत्यं विधातुं निजभृत्यभाषितं व्याप्तिं च भूतेष्वखिलेषु चात्मनः');
    expect(skandha7AllText).toContain('साँचो गरी भाषण भक्तकै त यो');
    expect(skandha7AllText).toContain('विप्राद् द्विषड्गुणयुताद् अरविन्दनाभ');
    expect(skandha7AllText).toContain('विप्रै सुबाह्र गुणयुक्त छ पद्मनाभ');
    expect(skandha7AllText).toContain('नैवोद्विजे पर दुरत्ययवैतरण्याः');
    expect(skandha7AllText).toContain('चिन्ता न मान्दछु हरे भव–वैतरण्या');
    expect(skandha7AllText).toContain('कृष्णपार्थौ उपामन्त्र्य पूजितः प्रययौ मुनिः');
    expect(skandha7AllText).toContain('विदा भै कृष्ण–पार्थैमा पूजितै ऋषि नारद');

    for (const ch of skandha7Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Ashtama Skandha (all 24 Adhyayas: १–२४, all 863 verse pairs / 931 shlokas)
    const skandha8Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-8-ch-\d+$/.test(c.id)
    );
    expect(skandha8Chapters.length).toBe(24);
    const totalSkandha8Pairs = skandha8Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha8Pairs).toBe(863);

    const skandha8AllText = skandha8Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha8AllText).toContain('स्वायम्भुवस्य इह गुरो वंशोऽयं विस्तरात् श्रुतः');
    expect(skandha8AllText).toContain('स्वायम्भुवै मनोर्बंश सुनेँ विस्तार भो सब');
    expect(skandha8AllText).toContain('यस्मिन्निदं यतश्चेदं येनेदं य इदं स्वयम्');
    expect(skandha8AllText).toContain('जसमा विश्व टिक्यो र जसैबाटै रचियो यो');
    expect(skandha8AllText).toContain('एकान्तिनो यस्य न कञ्चनार्थं वाञ्छन्ति ये वै भगवत्प्रपन्नाः');
    expect(skandha8AllText).toContain('अनन्य भक्त न अर्थ चाहने प्रपन्न भै दिव्य गुणै बखाने');
    expect(skandha8AllText).toContain('यज्ञेश यज्ञपुरुषाच्युत तीर्थपाद');
    expect(skandha8AllText).toContain('यज्ञेश, अच्युत्, जगत्‌तीर्थ–पाद');
    expect(skandha8AllText).toContain('यद्युत्तमश्लोक भवान्ममेरितं वचो व्यलीकं सुरवर्य मन्यते');
    expect(skandha8AllText).toContain('हे उत्तमश्लोक भुली कदापि नै झुठा बचन् हो भनि मान्नु भो त नै');
    expect(skandha8AllText).toContain('मन्त्रतस्तन्त्रतश्छिद्रं देशकालार्हवस्तुतः');
    expect(skandha8AllText).toContain('मन्त्र, तन्त्र, देश, काल, पात्र, वस्तु जती छुटे');
    expect(skandha8AllText).toContain('प्रलयपयसि धातुः सुप्तशक्तेर्मुखेभ्यः');
    expect(skandha8AllText).toContain('प्रलये जल्‌मा सुप्ता ब्रह्मा मुख बाट नै');
    // Verify Ch 17 and Ch 23 are distinct chapters (not duplicated Ch 16 / Ch 22)
    expect(skandha8Chapters[16].blocks[1].text).toContain('इत्युक्ता सादिती राजन्');
    expect(skandha8Chapters[22].blocks[1].text).toContain('इत्युक्तवन्तं पुरुषं पुरातनं');

    for (const ch of skandha8Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Navama Skandha (all 24 Adhyayas: १–२४, all 872 verse pairs / 964 shlokas)
    const skandha9Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-9-ch-\d+$/.test(c.id)
    );
    expect(skandha9Chapters.length).toBe(24);
    const totalSkandha9Pairs = skandha9Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha9Pairs).toBe(872);

    const skandha9AllText = skandha9Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha9AllText).toContain('मन्वन्तराणि सर्वाणि त्वयोक्तानि श्रुतानि मे');
    expect(skandha9AllText).toContain('मन्वन्तराणि हे नाथ सुनेँ ती सब आज नै');
    expect(skandha9AllText).toContain('शर्यातिर्मानवो राजा ब्रह्मिष्ठः स बभूव ह');
    expect(skandha9AllText).toContain('शर्याति मानवो राजा ब्रह्मिष्ठै अति सौम्य थे');
    expect(skandha9AllText).toContain('अहं भक्तपराधीनो ह्यस्वतन्त्र इव द्विज');
    expect(skandha9AllText).toContain('भक्त अधीन नै छू म अस्वतन्त्र समान नि');
    expect(skandha9AllText).toContain('एवं कृतशिरःस्नानः');
    expect(skandha9AllText).toContain('स्नान गरी शुची वस्त्र माला भूषण दिव्य यो');
    expect(skandha9AllText).toContain('न कामयेऽहं गतिमीश्वरात्परा');
    expect(skandha9AllText).toContain('न चाहना ईश परात्परै गती');
    expect(skandha9AllText).toContain('पृथ्व्याः स वै गुरुभरं क्षपयन्');
    expect(skandha9AllText).toContain('पृथ्वी–महागुरु–भरै रण माजि फोरी');
    // Verify Ch 3 is Sharyati-Sukanya (distinct from Ch 4 Ambarisha)
    expect(skandha9Chapters[2].blocks[1].text).toContain('शर्यातिर्मानवो राजा');
    expect(skandha9Chapters[3].blocks[1].text.replace(/\s+/g, ' ')).toContain('नाभागो नभगापत्यं');

    for (const ch of skandha9Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Dashama Skandha Purvardha (Adhyayas १–४९: 1910 verse pairs / 2013 shlokas)
    const skandha10aChapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-10-ch-([1-9]|[1-4]\d)$/.test(c.id)
    );
    expect(skandha10aChapters.length).toBe(49);
    const totalSkandha10aPairs = skandha10aChapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha10aPairs).toBe(1910);

    const skandha10aAllText = skandha10aChapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha10aAllText).toContain('कथितो वंशविस्तारो भवता सोमसूर्ययोः');
    expect(skandha10aAllText).toContain('सूर्य–चन्द्र–कुलाधीश–राजाको वंश सुन्दर');
    expect(skandha10aAllText).toContain('निवृत्ततर्षैरुपगीयमानाद्');
    expect(skandha10aAllText).toContain('निवृत्त–तृष्णा जनले सुगाने भवाब्धि–ओखत् अति हर्ष लाने');
    expect(skandha10aAllText).toContain('अथ सर्वगुणोपेतः कालः परमशोभनः');
    expect(skandha10aAllText).toContain('सर्व–कल्याण–सम्पन्न आयो बेला महा–शुभ');
    expect(skandha10aAllText).toContain('ज्ञाने प्रयासमुदपास्य नमन्त एव');
    expect(skandha10aAllText).toContain('छोडी कु–तर्कै त प्रणाम गर्छन् स–भाव');
    expect(skandha10aAllText).toContain('बर्हापीडं नटवरवपुः कर्णयोः कर्णिकारं');
    expect(skandha10aAllText).toContain('मोरै प्वाँखै मुकुट शिरमा कानमा कर्णिकार');
    expect(skandha10aAllText).toContain('तव कथामृतं तप्तजीवनं कविभिरीडितं कल्मषापहम्');
    expect(skandha10aAllText).toContain('सन्ताप हर्‌ने अमृतै कथा हो पापै हरै सन्त सुवाक् तथा हो');
    expect(skandha10aAllText).toContain('शशंस रामकृष्णाभ्यां धृतराष्ट्रविचेष्टितम्');
    expect(skandha10aAllText).toContain('हस्तिनापुर् उद्देश्य् को बलराम् अनि श्रीकृष्ण् साम्ने');
    expect(skandha10aAllText).not.toContain('अध्याय सारांश');
    expect(skandha10aAllText).not.toContain('दार्शनिक पक्ष');

    for (const ch of skandha10aChapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Dashama Skandha Uttarardha (Adhyayas ५०–९०: 41 chapters, 1800 verse pairs / 1933 shlokas)
    const skandha10bChapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-10-ch-(5\d|6\d|7\d|8\d|90)$/.test(c.id)
    );
    expect(skandha10bChapters.length).toBe(41);
    const totalSkandha10bPairs = skandha10bChapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha10bPairs).toBe(1800);

    const skandha10bAllText = skandha10bChapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha10bAllText).toContain('अस्तिः प्राप्तिश्च कंसस्य महिष्यौ भरतर्षभ');
    expect(skandha10bAllText).toContain('अस्ती र प्राप्ती नाम् का ती दुवै कंस कि पत्नी ले');
    expect(skandha10bAllText).toContain('श्रुत्वा गुणान् भुवनसुन्दर शृण्वतां ते');
    expect(skandha10bAllText).toContain('हे विश्व सुन्दर् गुण कान् बाट नै पस्‌न्या नै');
    expect(skandha10bAllText).toContain('कामस्तु वासुदेवांशो दग्धः प्राग् रुद्रमन्युना');
    expect(skandha10bAllText).toContain('तावच्छ्रीर्जगृहे हस्तं तत्परा परमेष्ठिनः');
    expect(skandha10bAllText).toContain('त्यो एक मुठ्ठि खाई नै अर्को खान लिया तिनी');
    expect(skandha10bAllText).toContain('ब्रह्मन् ब्रह्मण्यनिर्देश्ये निर्गुणे गुणवृत्तयः');
    expect(skandha10bAllText).toContain('परीक्षित् सोध्छन् ब्रह्मन् त्रिगुण हीन् निर्गुण् ईश् पर');
    expect(skandha10bAllText).toContain('मर्त्यस्तयानुसवमेधितया मुकुन्द');
    expect(skandha10bAllText).toContain('निरन्तर कथा सुन्‌न्या कीर्तन् चिन्तन् गर्‌न्या');
    expect(skandha10bAllText).not.toContain('अध्याय सारांश');
    expect(skandha10bAllText).not.toContain('दार्शनिक पक्ष');

    for (const ch of skandha10bChapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Ekadasha Skandha (Adhyayas १–३१: 31 chapters, 1323 verse pairs / 1367 shlokas)
    const skandha11Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-11-ch-\d+$/.test(c.id)
    );
    expect(skandha11Chapters.length).toBe(31);
    const totalSkandha11Pairs = skandha11Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha11Pairs).toBe(1323);

    const skandha11AllText = skandha11Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha11AllText).toContain('कृत्वा दैत्यवधं कृष्णः सरामो यदुभिर्वृतः');
    expect(skandha11AllText).toContain('नाशे दैत्य बली कृष्णै रमाइ यदु–साथमा');
    expect(skandha11AllText).toContain('सर्वभूतेषु यः पश्येद्भगवद्भावमात्मनः');
    expect(skandha11AllText).toContain('सर्वभूतहरूमा जो भगवद्भाव आत्मनै');
    expect(skandha11AllText).toContain('न साधयति मां योगो न साङ्ख्यं धर्म उद्धव');
    expect(skandha11AllText).toContain('योगै न वशमा पार्छ न साङ्ख्य धर्म उद्धव');
    expect(skandha11AllText).toContain('भक्त्याहमेकया ग्राह्यः श्रद्धयाऽऽत्मा प्रियः सताम्');
    expect(skandha11AllText).toContain('भक्ति मात्र गरे मिल्छु श्रद्धाप्रिय म सन्तमा');
    expect(skandha11AllText).toContain('परस्वभावकर्माणि न प्रशंसेन्न गर्हयेत्');
    expect(skandha11AllText).toContain('इत्थं हरेर्भगवतो रुचिरावतार');
    expect(skandha11AllText).toContain('लीला पवित्र हरिको र उदार गाथा');
    expect(skandha11AllText).not.toContain('अध्याय सारांश');
    expect(skandha11AllText).not.toContain('दार्शनिक पक्ष');

    for (const ch of skandha11Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify complete unabridged Dwadasha Skandha (Adhyayas १–१३: 13 chapters, 565 verse pairs / 566 shlokas)
    const skandha12Chapters = BHAGAVATA_MAHAPURANA_CHAPTERS.filter((c) =>
      /^bhagavata-skandha-12-ch-\d+$/.test(c.id)
    );
    expect(skandha12Chapters.length).toBe(13);
    const totalSkandha12Pairs = skandha12Chapters.reduce(
      (sum, ch) => sum + ch.blocks.filter((b) => b.kind === 'mantra').length,
      0
    );
    expect(totalSkandha12Pairs).toBe(565);

    const skandha12AllText = skandha12Chapters
      .map((c) => c.blocks.map((b) => b.text).join('\n'))
      .join('\n')
      .replace(/\s+/g, ' ');
    expect(skandha12AllText).toContain('स्वधामानुगते कृष्णे यदुवंशविभूषणे');
    expect(skandha12AllText).toContain('कलेर्दोषनिधे राजन्नस्ति ह्येको महान् गुणः');
    expect(skandha12AllText).toContain('कलिमा दोष भारी छ एउटै छ महान् गुण');
    expect(skandha12AllText).toContain('यं ब्रह्मा वरुणेन्द्ररुद्रमरुतः स्तुन्वन्ति दिव्यैः स्तवैः');
    expect(skandha12AllText).toContain('ब्रह्मा इन्द्र शिवै मरुद् वरुणले गाये स्तुती दिव्य यो');
    expect(skandha12AllText).toContain('सर्ववेदान्तसारं यद्ब्रह्मात्मैकत्वलक्षणम्');
    expect(skandha12AllText).toContain('नामसङ्कीर्तनं यस्य सर्वपापप्रणाशनम्');
    expect(skandha12AllText).not.toContain('अध्याय सारांश');
    expect(skandha12AllText).not.toContain('दार्शनिक पक्ष');

    for (const ch of skandha12Chapters) {
      const pairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(pairs.length % 2).toBe(0);
      for (let i = 0; i < pairs.length; i += 2) {
        expect(pairs[i].kind).toBe('mantra');
        expect(pairs[i + 1].kind).toBe('directive');
      }
    }

    // Verify strict Sanskrit -> Nepali alternation across all 337 sections
    for (const ch of BHAGAVATA_MAHAPURANA_CHAPTERS) {
      const shlokaPairs = ch.blocks.filter((b) => b.kind === 'mantra' || b.kind === 'directive');
      expect(shlokaPairs[0]?.kind).toBe('mantra');
    }

    // Ensure no Hindi Aarti/prose, ellipsis, ASCII, or Kannada OCR artifacts remain
    expect(bhagavatText).not.toContain('आरती अति पावन पुराण की');
    expect(bhagavatText).not.toContain('करना चाहिए');
    expect(bhagavatText).not.toContain('करें।');
    expect(bhagavatText).not.toContain('...');
    expect(bhagavatText).not.toMatch(/[a-zA-Z0-9]/);
    expect(bhagavatText).not.toMatch(/[\u0c80-\u0cff]/);
  }, 20000);

  it('includes 14-section Srimad Devi Bhagavata Mahapurana with Mahatmya, 12 Skandhas Nepali Kathasar, Sanskrit shlokas & Parayana Vidhi', async () => {
    const chapters = await loadDeviBhagavataChapters();
    expect(chapters.length).toBe(14);
    expect(await loadPujaChapters('deviBhagavata')).toEqual(chapters);
    expect(chapters[0].id).toBe('devi-bhagavata-mahatmya');
    expect(chapters[13].id).toBe('devi-bhagavata-parayana');

    const fullText = await buildFullDeviBhagavataText();
    expect(fullText).toBe(formatDeviBhagavataText(chapters));
    expect(fullText).toContain('सर्वचैतन्यरूपां');
    expect(fullText).toContain('सर्वमङ्गलमाङ्गल्ये');
    expect(fullText).toContain('अहमेवासमेवाग्रे');
    expect(fullText).toContain('नवाह्न');
    expect(fullText).toContain('मणिद्वीप');
    expect(fullText).toContain('आवाहनं न जानामि');
    expect(fullText).not.toContain('**');

    for (const ch of chapters) {
      expect(ch.blocks.some((b) => b.kind === 'mantra')).toBe(true);
      expect(ch.blocks.some((b) => b.kind === 'directive')).toBe(true);
    }

    // Verify Skandha 1 has full 20-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha1 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-1')!;
    const adhyayaIndices: number[] = [];
    skandha1.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) adhyayaIndices.push(idx);
    });
    expect(adhyayaIndices.length).toBe(20);

    for (let i = 0; i < adhyayaIndices.length; i++) {
      const start = adhyayaIndices[i];
      const end = i + 1 < adhyayaIndices.length ? adhyayaIndices[i + 1] : skandha1.blocks.length;
      const slice = skandha1.blocks.slice(start + 1, end);
      const mantrasInAdhyaya = slice.filter((b) => b.kind === 'mantra').length;
      expect(mantrasInAdhyaya).toBeGreaterThanOrEqual(10);
      // No two Sanskrit shlokas stacked consecutively
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha1Text = skandha1.blocks.map((b) => b.text).join('\n');
    expect(skandha1Text).toContain('त्वं स्वाहा त्वं स्वधा');
    expect(skandha1Text).toContain('तेलको कटोरा');
    expect(skandha1Text).not.toContain('हाथ');
    expect(skandha1Text).not.toContain('हमें');
    expect(skandha1Text).not.toContain('और');

    // Verify Skandha 2 has full 12-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha2 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-2')!;
    const sk2Indices: number[] = [];
    skandha2.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk2Indices.push(idx);
    });
    expect(sk2Indices.length).toBe(12);

    for (let i = 0; i < sk2Indices.length; i++) {
      const start = sk2Indices[i];
      const end = i + 1 < sk2Indices.length ? sk2Indices[i + 1] : skandha2.blocks.length;
      const slice = skandha2.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha2Text = skandha2.blocks.map((b) => b.text).join('\n');
    expect(skandha2Text).toContain('भीष्म');
    expect(skandha2Text).toContain('सर्पसत्र');
    expect(skandha2Text).toContain('आस्तीको');
    expect(skandha2Text).not.toContain('बड़ी');
    expect(skandha2Text).not.toContain('हमारी');

    // Verify Skandha 3 has full 30-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha3 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-3')!;
    const sk3Indices: number[] = [];
    skandha3.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk3Indices.push(idx);
    });
    expect(sk3Indices.length).toBe(30);

    for (let i = 0; i < sk3Indices.length; i++) {
      const start = sk3Indices[i];
      const end = i + 1 < sk3Indices.length ? sk3Indices[i + 1] : skandha3.blocks.length;
      const slice = skandha3.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha3Text = skandha3.blocks.map((b) => b.text).join('\n');
    expect(skandha3Text).toContain('मणिद्वीप');
    expect(skandha3Text).toContain('सुदर्शन');
    expect(skandha3Text).toContain('शशिकला');
    expect(skandha3Text).toContain('नवरात्रि');
    expect(skandha3Text).toContain('विजयादशमी');

    // Verify Skandha 4 has full 25-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha4 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-4')!;
    const sk4Indices: number[] = [];
    skandha4.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk4Indices.push(idx);
    });
    expect(sk4Indices.length).toBe(25);

    for (let i = 0; i < sk4Indices.length; i++) {
      const start = sk4Indices[i];
      const end = i + 1 < sk4Indices.length ? sk4Indices[i + 1] : skandha4.blocks.length;
      const slice = skandha4.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha4Text = skandha4.blocks.map((b) => b.text).join('\n');
    expect(skandha4Text).toContain('नर–नारायण');
    expect(skandha4Text).toContain('उर्वशी');
    expect(skandha4Text).toContain('प्रह्लाद');
    expect(skandha4Text).toContain('अनसूया');
    expect(skandha4Text).toContain('प्रद्युम्न');

    // Verify Skandha 5 has full 35-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha5 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-5')!;
    const sk5Indices: number[] = [];
    skandha5.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk5Indices.push(idx);
    });
    expect(sk5Indices.length).toBe(35);

    for (let i = 0; i < sk5Indices.length; i++) {
      const start = sk5Indices[i];
      const end = i + 1 < sk5Indices.length ? sk5Indices[i + 1] : skandha5.blocks.length;
      const slice = skandha5.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha5Text = skandha5.blocks.map((b) => b.text).join('\n');
    expect(skandha5Text).toContain('महिषासुर');
    expect(skandha5Text).toContain('चामुण्डा');
    expect(skandha5Text).toContain('रक्तबीज');
    expect(skandha5Text).toContain('शुम्भ');
    expect(skandha5Text).toContain('सुरथ');

    // Verify Skandha 6 has full 31-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha6 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-6')!;
    const sk6Indices: number[] = [];
    skandha6.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk6Indices.push(idx);
    });
    expect(sk6Indices.length).toBe(31);

    for (let i = 0; i < sk6Indices.length; i++) {
      const start = sk6Indices[i];
      const end = i + 1 < sk6Indices.length ? sk6Indices[i + 1] : skandha6.blocks.length;
      const slice = skandha6.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha6Text = skandha6.blocks.map((b) => b.text).join('\n');
    expect(skandha6Text).toContain('वृत्रासुर');
    expect(skandha6Text).toContain('दधीचि');
    expect(skandha6Text).toContain('नहुष');
    expect(skandha6Text).toContain('हरिश्चन्द्र');
    expect(skandha6Text).toContain('सौभाग्यवती');

    // Verify Skandha 7 has full 40-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha7 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-7')!;
    const sk7Indices: number[] = [];
    skandha7.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk7Indices.push(idx);
    });
    expect(sk7Indices.length).toBe(40);

    for (let i = 0; i < sk7Indices.length; i++) {
      const start = sk7Indices[i];
      const end = i + 1 < sk7Indices.length ? sk7Indices[i + 1] : skandha7.blocks.length;
      const slice = skandha7.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha7Text = skandha7.blocks.map((b) => b.text).join('\n');
    expect(skandha7Text).toContain('सुकन्या');
    expect(skandha7Text).toContain('शाकम्भरी');
    expect(skandha7Text).toContain('दुर्गमासुर');
    expect(skandha7Text).toContain('दशमहाविद्या');
    expect(skandha7Text).toContain('देवीगीता');

    // Verify Skandha 8 has full 24-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha8 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-8')!;
    const sk8Indices: number[] = [];
    skandha8.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk8Indices.push(idx);
    });
    expect(sk8Indices.length).toBe(24);

    for (let i = 0; i < sk8Indices.length; i++) {
      const start = sk8Indices[i];
      const end = i + 1 < sk8Indices.length ? sk8Indices[i + 1] : skandha8.blocks.length;
      const slice = skandha8.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha8Text = skandha8.blocks.map((b) => b.text).join('\n');
    expect(skandha8Text).toContain('प्रियव्रत');
    expect(skandha8Text).toContain('सुमेरु');
    expect(skandha8Text).toContain('जम्बूद्वीप');
    expect(skandha8Text).toContain('हिमवत्खण्ड');
    expect(skandha8Text).toContain('नवग्रह');

    // Verify Skandha 9 has full 50-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha9 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-9')!;
    const sk9Indices: number[] = [];
    skandha9.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk9Indices.push(idx);
    });
    expect(sk9Indices.length).toBe(50);

    for (let i = 0; i < sk9Indices.length; i++) {
      const start = sk9Indices[i];
      const end = i + 1 < sk9Indices.length ? sk9Indices[i + 1] : skandha9.blocks.length;
      const slice = skandha9.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha9Text = skandha9.blocks.map((b) => b.text).join('\n');
    expect(skandha9Text).toContain('पञ्चप्रकृति');
    expect(skandha9Text).toContain('तुलसी');
    expect(skandha9Text).toContain('शङ्खचूड');
    expect(skandha9Text).toContain('सावित्री');
    expect(skandha9Text).toContain('मङ्गलचण्डिका');

    // Verify Skandha 10 has full 13-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha10 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-10')!;
    const sk10Indices: number[] = [];
    skandha10.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk10Indices.push(idx);
    });
    expect(sk10Indices.length).toBe(13);

    for (let i = 0; i < sk10Indices.length; i++) {
      const start = sk10Indices[i];
      const end = i + 1 < sk10Indices.length ? sk10Indices[i + 1] : skandha10.blocks.length;
      const slice = skandha10.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha10Text = skandha10.blocks.map((b) => b.text).join('\n');
    expect(skandha10Text).toContain('स्वायम्भुव');
    expect(skandha10Text).toContain('विन्ध्य');
    expect(skandha10Text).toContain('अगस्त्य');
    expect(skandha10Text).toContain('अरुणासुर');
    expect(skandha10Text).toContain('भ्रामरी');

    // Verify Skandha 11 has full 24-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha11 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-11')!;
    const sk11Indices: number[] = [];
    skandha11.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk11Indices.push(idx);
    });
    expect(sk11Indices.length).toBe(24);

    for (let i = 0; i < sk11Indices.length; i++) {
      const start = sk11Indices[i];
      const end = i + 1 < sk11Indices.length ? sk11Indices[i + 1] : skandha11.blocks.length;
      const slice = skandha11.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha11Text = skandha11.blocks.map((b) => b.text).join('\n');
    expect(skandha11Text).toContain('सदाचार');
    expect(skandha11Text).toContain('रुद्राक्ष');
    expect(skandha11Text).toContain('त्रिपुण्ड्र');
    expect(skandha11Text).toContain('सन्ध्या');
    expect(skandha11Text).toContain('गायत्री');

    // Verify Skandha 12 has full 14-Adhyaya Kathavachak narration with >= 10 interleaved Sanskrit shlokas per Adhyaya
    const skandha12 = chapters.find((c) => c.id === 'devi-bhagavata-skandha-12')!;
    const sk12Indices: number[] = [];
    skandha12.blocks.forEach((b, idx) => {
      if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) sk12Indices.push(idx);
    });
    expect(sk12Indices.length).toBe(14);

    for (let i = 0; i < sk12Indices.length; i++) {
      const start = sk12Indices[i];
      const end = i + 1 < sk12Indices.length ? sk12Indices[i + 1] : skandha12.blocks.length;
      const slice = skandha12.blocks.slice(start + 1, end);
      expect(slice.filter((b) => b.kind === 'mantra').length).toBeGreaterThanOrEqual(10);
      for (let j = 1; j < slice.length; j++) {
        expect(slice[j - 1].kind === 'mantra' && slice[j].kind === 'mantra').toBe(false);
      }
    }

    const skandha12Text = skandha12.blocks.map((b) => b.text).join('\n');
    expect(skandha12Text).toContain('गायत्री');
    expect(skandha12Text).toContain('मणिद्वीप');
    expect(skandha12Text).toContain('कल्पवृक्ष');
    expect(skandha12Text).toContain('भुवनेश्वरी');
    expect(skandha12Text).toContain('जनमेजय');

    // Guard against duplicate Sanskrit shlokas and duplicate Nepali bhavartha lines across all 14 sections
    const normalizeText = (s: string) => s.replace(/[\s।॥,;:–\-—]/g, '');
    const seenMantras = new Set<string>();
    const seenBhavartha = new Set<string>();
    for (const ch of chapters) {
      for (const b of ch.blocks) {
        if (b.kind === 'mantra') {
          const normMantra = normalizeText(b.text);
          expect(seenMantras.has(normMantra), `Duplicate shloka in ${ch.id}: ${b.text}`).toBe(false);
          seenMantras.add(normMantra);
        } else if (b.kind === 'directive') {
          for (const line of b.text.split('\n')) {
            const match = line.match(/भावार्थ\s*[—–\-:]\s*(.+)/);
            if (match) {
              const normBhavartha = normalizeText(match[1].replace(/\(यसरी.*?\)/g, ''));
              expect(
                seenBhavartha.has(normBhavartha),
                `Duplicate bhavartha in ${ch.id}: ${line}`
              ).toBe(false);
              seenBhavartha.add(normBhavartha);
            }
          }
        }
      }
    }

    // Guard against redundant lead-in prose restating the upcoming Sanskrit shloka's bhavartha
    const stopwords = new Set([
      'र','तथा','हो','छन्','छ','थियो','थिए','गरे','भन्ने','भनी','भन्नुभयो','उहाँले','तिनी','यो','त्यो',
      'त्यसै','त्यसरी','अनि','अब','पनि','नै','की','को','का','मा','ले','लाई','बाट','द्वारा','गर्नुभयो','गरिन्',
      'भए','भइन्','भएको','गरेर','गर्दै','हुनुहुन्छ','हुन्थ्यो','हुन्','गर्न','गर्ने','लागि','साथ','सबै','सब',
      'कुनै','आफ्नो','आफ्ना','हे','प्यारा','भक्तजनहरू','अध्याय','तर','जब','तब','यस','उहाँ','उनले','तिमी',
      'म','हामी','हामीलाई','उनको','उनी','भने','भएकी','गर्दा','गरेको','गर्नु','एक','तिनले','तपाईं','मेरो','तिम्रो','भएर','गर'
    ]);
    const contentTokens = (s: string) =>
      s
        .replace(/[।॥,;:–\-—"'“”‘’()?!\n]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !stopwords.has(w));
    for (const sk of [skandha1, skandha2, skandha3, skandha4, skandha5, skandha6, skandha7, skandha8, skandha9, skandha10, skandha11, skandha12]) {
      for (let i = 0; i < sk.blocks.length; i++) {
        if (sk.blocks[i].kind !== 'mantra') continue;
        const prev = sk.blocks[i - 1]?.kind === 'directive' ? sk.blocks[i - 1].text : '';
        const leadIn = prev.split(/\n\n+/).pop() || '';
        const next = sk.blocks[i + 1]?.kind === 'directive' ? sk.blocks[i + 1].text : '';
        const bMatch = next.match(/भावार्थ\s*[—–\-:]\s*([^\n]+)/);
        const bhavartha = bMatch ? bMatch[1].replace(/\(यसरी.*?\)/g, '') : '';
        const tL = new Set(contentTokens(leadIn));
        const tB = new Set(contentTokens(bhavartha));
        const shared = [...tB].filter((w) => tL.has(w));
        const overlapRatio = tB.size > 0 ? shared.length / tB.size : 0;
        expect(
          overlapRatio >= 0.35 || shared.length >= 3,
          `Lead-in repeats bhavartha in ${sk.id}: [${shared.join(', ')}] L="${leadIn}" B="${bhavartha}"`
        ).toBe(false);
      }
    }

    // Guard enrichment completeness (दृष्टान्त, उपकथा, दैनिक जीवनका शिक्षा, भजन) in every Adhyaya
    // and ensure no Aarti cues, rest/break cues, Q&A question blocks, or Hindi filler words exist
    const requiredSections = ['दृष्टान्त', 'उपकथा', 'दैनिक जीवनका शिक्षा', 'भजन'];
    const forbiddenMarkers = ['आरती', 'विश्राम सङ्केत', 'विश्राम संकेत', 'प्रश्नोत्तर', 'ब्रेक'];
    const hindiFillerRegex =
      /(^|[\s।॥,;:–\-—"'“”‘’()?!])(हाथ|हाथमा|हमें|और|बड़ी|हमारी|कोई|चाहिए|करना|कौन)(?=$|[\s।॥,;:–\-—"'“”‘’()?!])/u;

    for (const [sk, expectedCount] of [
      [skandha1, 20],
      [skandha2, 12],
      [skandha3, 30],
      [skandha4, 25],
      [skandha5, 35],
      [skandha6, 31],
      [skandha7, 40],
      [skandha8, 24],
      [skandha9, 50],
      [skandha10, 13],
      [skandha11, 24],
      [skandha12, 14],
    ] as const) {
      const adhyayaIndices: number[] = [];
      sk.blocks.forEach((b, idx) => {
        if (b.kind === 'h3' && b.text.startsWith('अध्याय ')) {
          adhyayaIndices.push(idx);
        }
      });
      expect(adhyayaIndices.length, `Unexpected Adhyaya count in ${sk.id}`).toBe(expectedCount);

      for (let a = 0; a < adhyayaIndices.length; a++) {
        const start = adhyayaIndices[a];
        const end = a + 1 < adhyayaIndices.length ? adhyayaIndices[a + 1] : sk.blocks.length;
        const slice = sk.blocks.slice(start, end);
        const h4Texts = slice.filter((b) => b.kind === 'h4').map((b) => b.text.trim());
        for (const req of requiredSections) {
          expect(
            h4Texts.some((t) => t.startsWith(req)),
            `Missing "${req}" h4 section in ${sk.id} Adhyaya ${a + 1}`
          ).toBe(true);
        }
        const sliceText = slice.map((b) => b.text).join('\n');
        for (const forbidden of forbiddenMarkers) {
          expect(
            sliceText.includes(forbidden),
            `Forbidden marker "${forbidden}" found in ${sk.id} Adhyaya ${a + 1}`
          ).toBe(false);
        }
        const hindiMatch = sliceText.match(hindiFillerRegex);
        expect(
          hindiMatch,
          `Hindi filler word "${hindiMatch?.[2]}" found in ${sk.id} Adhyaya ${a + 1}`
        ).toBeNull();
      }
    }
  });
});
