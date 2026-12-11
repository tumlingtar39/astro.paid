import { describe, expect, it } from 'vitest';
import { getAstronomicalPanchang, resolvePanchangLocation } from '../utils/panchang';
import {
  buildSankalpaText,
  createDefaultSankalpaInput,
  extractBaseRashiName,
  extractPanchangSankalpaFields,
  formatMultiKarmaPhrase,
  getLocalSacredSuggestions,
  getNextTithiNumber,
  getSanskritTithiLocative,
  getSanskritVaraStem,
  KARMA_EMPTY_PLACEHOLDER,
  normalizeAddedItems,
  normalizeKarmaItems,
  resolveLiveSankalpaBlockSegments,
  resolveLiveSankalpaBlockText,
  SANKSHIPTA_KARMA_PRESETS,
} from '../utils/sankalpaEngine';

describe('Vedic Brihat, Nitya & Sankshipta Sankalpa Engine', () => {
  it('converts all 30 Tithi numbers accurately to Sanskrit Saptami-Vibhakti locative forms', () => {
    expect(getSanskritTithiLocative(1)).toBe('प्रतिपदि');
    expect(getSanskritTithiLocative(7)).toBe('सप्तम्याम्');
    expect(getSanskritTithiLocative(8)).toBe('अष्टम्याम्');
    expect(getSanskritTithiLocative(11)).toBe('एकादश्याम्');
    expect(getSanskritTithiLocative(15)).toBe('पौर्णमास्याम्');
    expect(getSanskritTithiLocative(22)).toBe('सप्तम्याम्');
    expect(getSanskritTithiLocative(30)).toBe('अमावास्यायाम्');

    expect(getNextTithiNumber(7)).toBe(8);
    expect(getNextTithiNumber(30)).toBe(1);
  });

  it('extracts base Rashi names and Sanskrit Vara stems cleanly', () => {
    expect(extractBaseRashiName('तुला (Libra)')).toBe('तुला');
    expect(extractBaseRashiName('सिंह (Leo) · वक्री')).toBe('सिंह');
    expect(extractBaseRashiName('मकर (Capricorn)')).toBe('मकर');

    expect(getSanskritVaraStem('सोमबार (सोमवासर)')).toBe('सोम');
    expect(getSanskritVaraStem('मङ्गलबार')).toBe('भौम');
    expect(getSanskritVaraStem('बिहीबार')).toBe('गुरु');
    expect(getSanskritVaraStem('शनिबार')).toBe('शनि');
  });

  it('auto-populates live Panchang fields into the complete Nepal Brihat Sankalpa text', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');
    const input = createDefaultSankalpaInput();
    input.provinceNe = 'कोशी';
    input.mandalaNe = 'संखुवासभा';
    input.gramaNe = 'खाँदबारी';
    input.kshetraNe = 'तुम्लिङटार';
    input.gotra = 'कश्यप';
    input.yajamanaName = 'रामप्रसाद';
    input.titleSuffix = 'शर्मणोहं';
    input.karishyeForm = 'अहं करिष्ये';
    input.tithiJoinMode = 'tadupari';

    const { fullText, fields, deshaClause } = buildSankalpaText(panchang, input);

    expect(deshaClause).toContain('नेपालदेशान्तर्गत कोशी प्रदेशे संखुवासभा मण्डले खाँदबारी ग्रामान्तर्गत तुम्लिङटार क्षेत्रे');
    expect(fullText).toContain('हरि ॐ तत्सत् तत्सत् तत्सत् विष्णुः विष्णुः विष्णुः');
    expect(fullText).toContain('मुक्तिनाथ स्वर्गद्वारी पुलस्त्य वराहक्षेत्रादि');
    expect(fullText).toContain('ने मुनिना पालिते');
    expect(fullText).toContain(`${fields.samvatsara} नाम्नि सम्वत्सरे`);
    expect(fullText).toContain(`${fields.sunRashi}राशिस्थिते श्रीसूर्ये`);
    expect(fullText).toContain(`${fields.guruRashi}राशिस्थिते देवगुरौ`);
    expect(fullText).toContain(`${fields.moonRashi}राशिस्थिते चन्द्रमसि`);
    expect(fullText).toContain('तदनन्तरम् (तदुपरि)');
    expect(fullText).toContain('कश्यप गोत्रोत्पन्नस्य यजुर्वेदाध्यायी रामप्रसाद-शर्मणोहं');
    expect(fullText).toContain('दुर्गासप्तशती');
    expect(fullText).toContain('अहं करिष्ये ।');
  });

  it('inserts nearby rivers, temples, Devi-Devata, and other landmarks as distinct color-coded segments', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');
    const input = createDefaultSankalpaInput();
    input.nearbyRivers = ['अरुण नदी', 'सभाखोला', 'अरुण नदी']; // includes duplicate
    input.nearbyTemples = ['मनकामना मन्दिर', 'हलेसी महादेव'];
    input.nearbyDeities = ['जालपादेवी', 'कुलदेवता'];
    input.nearbyOthers = ['मकालु हिमशैल'];

    const { fullText, segments, addedSummary } = buildSankalpaText(panchang, input);

    expect(addedSummary.rivers).toEqual(['अरुण नदी', 'सभाखोला']);
    expect(addedSummary.temples).toEqual(['मनकामना मन्दिर', 'हलेसी महादेव']);
    expect(addedSummary.deities).toEqual(['जालपादेवी', 'कुलदेवता']);
    expect(addedSummary.others).toEqual(['मकालु हिमशैल']);
    expect(addedSummary.totalAddedCount).toBe(7);

    // Ensure fullText exactly matches joined segments
    expect(segments.map((s) => s.text).join('')).toBe(fullText);

    // Ensure distinct segment kinds exist for color-coded UI rendering
    const riverSeg = segments.find((s) => s.kind === 'addedRiver');
    const templeSeg = segments.find((s) => s.kind === 'addedTemple');
    const deitySegs = segments.filter((s) => s.kind === 'addedDeity');
    const otherSeg = segments.find((s) => s.kind === 'addedOther');

    expect(riverSeg?.text).toBe('अरुण नदी, सभाखोला');
    expect(templeSeg?.text).toBe('मनकामना मन्दिर, हलेसी महादेव');
    expect(deitySegs.length).toBe(2); // appears in Shaktipeeth/Sthan Devata clause AND Pritaye clause
    expect(deitySegs[0].text).toBe('जालपादेवी, कुलदेवता');
    expect(otherSeg?.text).toContain('मकालु हिमशैल');
  });

  it('supports abroad location formatting, normalization, and compact Nitya Sankalpa with nearby items', () => {
    expect(normalizeAddedItems([' अरुण ', '', 'अरुण', 'वरुण'])).toEqual(['अरुण', 'वरुण']);
    expect(getLocalSacredSuggestions('कोशी', 'संखुवासभा').rivers).toContain('अरुण नदी');

    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sydney');
    const input = createDefaultSankalpaInput();
    input.mode = 'nitya';
    input.deshaScope = 'abroad';
    input.countryNe = 'अष्ट्रेलिया';
    input.mandalaNe = 'सिड्नी';
    input.gramaNe = 'प्यारामट्टा';
    input.kshetraNe = 'मन्दिर';
    input.gotra = 'भारद्वाज';
    input.yajamanaName = 'सीता';
    input.titleSuffix = 'देव्याहं';
    input.karishyeForm = 'वयं करिष्यामहे';
    input.nearbyRivers = ['प्यारामट्टा नदी'];
    input.nearbyTemples = ['श्रीराम मन्दिर'];
    input.nearbyDeities = ['कुलदेवता'];

    const { fullText, segments, deshaClause } = buildSankalpaText(panchang, input);
    expect(deshaClause).toContain('अष्ट्रेलिया देशान्तर्गत सिड्नी मण्डले प्यारामट्टा ग्रामान्तर्गत मन्दिर क्षेत्रे');
    expect(fullText).toContain('भारद्वाज गोत्रोत्पन्नस्य');
    expect(fullText).toContain('सीता-देव्याहं');
    expect(fullText).toContain('वयं करिष्यामहे ।');
    expect(fullText).not.toContain('श्रीमद्भागवत पाठ कर्मणि');
    expect(segments.some((s) => s.kind === 'addedRiver')).toBe(true);
    expect(segments.some((s) => s.kind === 'addedTemple')).toBe(true);
    expect(segments.some((s) => s.kind === 'addedDeity')).toBe(true);
  });

  it('supports Sankshipta Sankalpa format with 26 Karma presets and unlimited + multi-karma chaining', () => {
    expect(SANKSHIPTA_KARMA_PRESETS.length).toBe(26);
    expect(SANKSHIPTA_KARMA_PRESETS[0]).toBe(KARMA_EMPTY_PLACEHOLDER);
    expect(SANKSHIPTA_KARMA_PRESETS).toContain('श्रीकृष्णपूजनं');
    expect(SANKSHIPTA_KARMA_PRESETS).toContain('दीपकलशगणेशादिपूजनं');
    expect(SANKSHIPTA_KARMA_PRESETS).toContain('व्रतपूजनं');

    expect(normalizeKarmaItems([KARMA_EMPTY_PLACEHOLDER, 'श्रीगणेशपूजनं', 'श्रीगणेशपूजनं', 'हवनकर्म'])).toEqual([
      'श्रीगणेशपूजनं',
      'हवनकर्म',
    ]);
    expect(formatMultiKarmaPhrase([])).toBe('(अमुक) पूजनं');
    expect(formatMultiKarmaPhrase(['श्रीकृष्णपूजनं'])).toBe('श्रीकृष्णपूजनं');
    expect(formatMultiKarmaPhrase(['श्रीगणेशपूजनं', 'नवग्रहपूजनं'])).toBe('श्रीगणेशपूजनं नवग्रहपूजनं च');
    expect(
      formatMultiKarmaPhrase(['श्रीगणेशपूजनं', 'नवग्रहपूजनं', 'सत्यनारायणपूजनं', 'हवनकर्म'])
    ).toBe('श्रीगणेशपूजनं, नवग्रहपूजनं, सत्यनारायणपूजनं, हवनकर्म च');

    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');

    // Default Amuka placeholders + single Karma
    const defaultInput = createDefaultSankalpaInput();
    defaultInput.mode = 'sankshipta';
    defaultInput.selectedKarmas = ['श्रीकृष्णपूजनं'];

    const defaultRes = buildSankalpaText(panchang, defaultInput);
    expect(defaultRes.fullText).toContain('हरिः ॐ तत्सत् ३ ॐ विष्णुः ३');
    expect(defaultRes.fullText).toContain('बौद्धावतारे तस्य प्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे भरतखण्डे आर्यावर्ते, हिमवत्खण्डे नेपालदेशे पशुपतेः, गुह्यकाल्याश्च समीपे अमुक स्थाने इह पुण्यभूमौ षष्टिसंवत्सराणां मध्ये');
    expect(defaultRes.fullText).toContain('राशिस्थिते चन्द्रमसि,');
    expect(defaultRes.fullText).toContain('राशी स्थिते श्रीसूर्ये,');
    expect(defaultRes.fullText).toContain('राशी स्थिते देवगुरौ, अन्येषु शेषेषु ग्रहेषु यथायथाराशिस्थितेषु सत्सु');
    expect(defaultRes.fullText).toContain('(अमुक) गोत्रः/गोत्रा, (अमुक) प्रवरः/प्रवरा (अमुक) शर्माहं/वर्माहं/गुप्तोऽहं/देव्यहं');
    expect(defaultRes.fullText).toContain('सकलपापक्षयपूर्वकं श्रीपरमेश्वरप्रीतये श्रीकृष्णपूजनं अहं करिष्ये ।');

    // Personalized Gotra, Pravara, Location, and 5 stacked Karmas
    const customInput = createDefaultSankalpaInput();
    customInput.mode = 'sankshipta';
    customInput.provinceNe = 'कोशी';
    customInput.mandalaNe = 'संखुवासभा';
    customInput.gramaNe = 'खाँदबारी';
    customInput.gotra = 'कश्यप';
    customInput.pravara = 'कश्यप, अवत्सार, नैध्रुव';
    customInput.yajamanaName = 'हरिप्रसाद';
    customInput.titleSuffix = 'शर्मणोहं';
    customInput.selectedKarmas = [
      'दीपकलशगणेशादिपूजनं',
      'नवग्रहपूजनं',
      'सत्यनारायणपूजनं',
      'हवनकर्म',
      'वास्तुशान्तिपूजनं',
    ];

    const customRes = buildSankalpaText(panchang, customInput);
    expect(customRes.segments.map((s) => s.text).join('')).toBe(customRes.fullText);
    expect(customRes.fullText).toContain('कोशी प्रदेशे संखुवासभा मण्डले खाँदबारी ग्रामे स्थाने');
    expect(customRes.fullText).toContain('कश्यप गोत्रः, कश्यप, अवत्सार, नैध्रुव प्रवरः हरिप्रसाद शर्माहं');
    expect(customRes.fullText).toContain(
      'दीपकलशगणेशादिपूजनं, नवग्रहपूजनं, सत्यनारायणपूजनं, हवनकर्म, वास्तुशान्तिपूजनं च अहं करिष्ये ।'
    );
  });

  it('supports Pratijna Sankalpa mode with live Panchang, Nepal Palika/Janapada, Gotra/Pravara, and Karma sync', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Sankhuwasabha');
    const input = createDefaultSankalpaInput();
    input.mode = 'pratijna';
    input.provinceNe = 'कोशी';
    input.mandalaNe = 'संखुवासभा';
    input.gramaNe = 'खाँदबारी';
    input.kshetraNe = 'तुम्लिङटार';
    input.gotra = 'कश्यप';
    input.pravara = 'कश्यप, अवत्सार, नैध्रुव';
    input.yajamanaName = 'रामप्रसाद';
    input.ishtaDevata = 'श्रीसाम्बसदाशिव';
    input.nearbyRivers = ['अरुण नदी'];
    input.selectedKarmas = ['रुद्राभिषेकं', 'हवनकर्म'];

    const res = buildSankalpaText(panchang, input);
    expect(res.segments.map((s) => s.text).join('')).toBe(res.fullText);
    expect(res.fullText).toContain('सगरमाथा-गौरीशङ्कराद्यधिष्ठित-हिमालयस्य दक्षिणपार्श्वे नेपालदेशे');
    expect(res.fullText).toContain('कोशी प्रदेशे, संखुवासभा जनपदे, खाँदबारी ग्रामपालिकायां/नगरपालिकायां तुम्लिङटार नगरे/ग्रामे');
    expect(res.fullText).toContain('अरुण नदी नदीतटे/सन्निधौ');
    expect(res.fullText).toContain(`${res.fields.samvatsara} नाम्नि संवत्सरे`);
    expect(res.fullText).toContain('कश्यप गोत्रः, कश्यप, अवत्सार, नैध्रुव प्रवरः');
    expect(res.fullText).toContain('रामप्रसाद नामा अहं सपत्नीकः सपरिवारः अहं');
    expect(res.fullText).toContain('श्रीसाम्बसदाशिव देवताप्रीतये');
    expect(res.fullText).toContain('रुद्राभिषेकं हवनकर्म च ब्राह्मणद्वारा कारयिष्ये/करिष्ये ।');
    expect(res.fullText).toContain('दीपकलशगणेशादीनां पूजनं ब्राह्मणवरणं पुण्याहवाचनञ्च करिष्ये ।');
  });

  it('auto-fills live Tithi/Miti, Panchang, location, and Yajamana fields across all Puja Sankalpa formats with high-contrast segment kinds', () => {
    const panchang = getAstronomicalPanchang(new Date(2026, 10, 16, 12, 0, 0), 'Kathmandu');
    const location = resolvePanchangLocation('Kathmandu');
    const fields = extractPanchangSankalpaFields(panchang);
    const profile = createDefaultSankalpaInput(location);
    profile.gotra = 'भारद्वाज';
    profile.pravara = 'त्र्यार्षेय';
    profile.yajamanaName = 'श्यामप्रसाद';
    profile.kshetraNe = 'पशुपति क्षेत्र';
    profile.nearbyRivers = ['बागमती नदी'];

    // 1. Rudri / Naga / Vastu Sankalpa template
    const rudriSankalpa =
      'नेपालदेशे (अमुक) स्थाने (अमुक) नगरे/ग्रामे (अमुक) नदीतटे/सन्निधौ (अमुक) नाम्नि संवत्सरे श्रीसूर्ये (अमुकायने) (अमुक) ऋतौ (अमुक) मासे (अमुक) पक्षे (अमुक) तिथौ (अमुक) वासरे (अमुक) नक्षत्रे (अमुक) योगे (अमुक) करणे (अमुक) राशिस्थिते श्रीसूर्ये (अमुक) राशिस्थिते देवगुरौ (अमुक) राशिस्थिते चन्द्रमसि, (अमुक) गोत्रः/गोत्रा (अमुक) प्रवरः/प्रवरा (अमुक) नामा/नाम्नी अहं करिष्ये ॥';
    const rudriSegments = resolveLiveSankalpaBlockSegments(rudriSankalpa, panchang, profile, location);
    const rudriResolved = resolveLiveSankalpaBlockText(rudriSankalpa, panchang, profile, location);

    expect(rudriSegments.map((s) => s.text).join('')).toBe(rudriResolved);
    expect(rudriResolved).not.toContain('अमुक');
    expect(rudriResolved).toContain(fields.samvatsara);
    expect(rudriResolved).toContain(fields.chandraMasa);
    expect(rudriResolved).toContain(fields.sunRashi);
    expect(rudriResolved).toContain('पशुपति क्षेत्र नगरे/ग्रामे');
    expect(rudriResolved).toContain('बागमती नदी नदीतटे/सन्निधौ');
    expect(rudriResolved).toContain('भारद्वाज गोत्रः');
    expect(rudriResolved).toContain('त्र्यार्षेय प्रवरः');
    expect(rudriResolved).toContain('श्यामप्रसाद नामा');
    expect(rudriSegments.some((s) => s.kind === 'panchang')).toBe(true);
    expect(rudriSegments.some((s) => s.kind === 'desha')).toBe(true);
    expect(rudriSegments.some((s) => s.kind === 'yajamana')).toBe(true);
    expect(rudriSegments.some((s) => s.kind === 'addedRiver')).toBe(true);

    // 2. Durga Saptashati planetary + Samvatsara Sankalpa template
    const saptashatiSankalpa =
      'यथानामसंवत्सरे अमुकायने अमुकमासे अमुकपक्षे अमुकतिथौ अमुकवासरान्वितायाम् अमुकनक्षत्रे शुभे योगे शुभकरणे अमुकामुकराशिस्थितेषु चन्द्रभौमबुधगुरुशुक्रशनिषु अमुकराशिस्थिते सूर्ये अमुकगोत्रोत्पन्नः अमुकशर्माहं करिष्ये ।';
    const chandiResolved = resolveLiveSankalpaBlockText(saptashatiSankalpa, panchang, profile, location);
    expect(chandiResolved).not.toContain('अमुक');
    expect(chandiResolved).not.toContain('यथानामसंवत्सरे');
    expect(chandiResolved).toContain(`${fields.moonRashi}–`);
    expect(chandiResolved).toContain(`${fields.sunRashi}राशिस्थिते सूर्ये`);
    expect(chandiResolved).toContain('भारद्वाज गोत्रोत्पन्नः');
    expect(chandiResolved).toContain('श्यामप्रसाद शर्माहं');

    // 3. Agnisthapana / Saptah Mandap abbreviated Desha-Kala + Sandhi Gotra/Name
    const mandapSankalpa =
      'ॐ तत्सत् ॐ विष्णुरित्यादि देशकालौ स्मृत्वा अद्येहामुकगोत्रस्यामुकशर्मणो मम गृहे अद्येह अमुकगोत्रः अमुकशर्मा अहं दक्षिणां (अमुक) शर्मणे सम्प्रददे ।';
    const mandapSegments = resolveLiveSankalpaBlockSegments(mandapSankalpa, panchang, profile, location);
    const mandapResolved = mandapSegments.map((s) => s.text).join('');
    expect(mandapResolved).toContain(fields.samvatsara);
    expect(mandapResolved).toContain('भारद्वाज गोत्रस्य श्यामप्रसाद शर्मणो');
    expect(mandapResolved).toContain('भारद्वाज गोत्रः श्यामप्रसाद शर्माहं');
    // Acharya recipient stays visibly highlighted as unfilled for priest to speak live
    expect(mandapSegments.some((s) => s.kind === 'unfilled' && s.text.includes('अमुक'))).toBe(true);
  });

  it('recognizes Devanagari tithiEndApprox transitions and resolves exact-moment live Tithi without stale sunrise Tithi', () => {
    // 1. Exact-moment evening on 2026-11-20 (19:23 NST): Ekadashi prevails and does NOT change again today
    const eveningPanchang = getAstronomicalPanchang(new Date('2026-11-20T13:38:50Z'), 'Kathmandu', undefined, true);
    const eveningFields = extractPanchangSankalpaFields(eveningPanchang);
    expect(eveningFields.currentTithiLoc).toBe('एकादश्याम्');
    expect(eveningFields.hasSameDayTithiChange).toBe(false);
    expect(eveningFields.tithiPhrase).toBe('एकादश्याम्');

    const eveningInput = createDefaultSankalpaInput();
    eveningInput.tithiJoinMode = 'auto';
    const eveningSankalpa = buildSankalpaText(eveningPanchang, eveningInput);
    expect(eveningSankalpa.fullText).toContain('एकादश्याम् शुभपुण्यतिथौ');
    expect(eveningSankalpa.fullText).not.toContain('दशम्याम्');
    expect(eveningSankalpa.fullText).not.toContain('तदुपरि');

    // 2. Exact-moment morning on 2026-11-20 (06:30 NST): Dashami ends at 07:31 AM -> auto tadupari Ekadashi
    const morningPanchang = getAstronomicalPanchang(new Date('2026-11-20T00:45:00Z'), 'Kathmandu', undefined, true);
    const morningFields = extractPanchangSankalpaFields(morningPanchang);
    expect(morningFields.currentTithiLoc).toBe('दशम्याम्');
    expect(morningFields.hasSameDayTithiChange).toBe(true);
    expect(morningFields.tithiPhrase).toBe('दशम्याम् तदनन्तरम् (तदुपरि) एकादश्याम्');

    const morningInput = createDefaultSankalpaInput();
    morningInput.tithiJoinMode = 'auto';
    const morningSankalpa = buildSankalpaText(morningPanchang, morningInput);
    expect(morningSankalpa.fullText).toContain('दशम्याम् तदनन्तरम् (तदुपरि) एकादश्याम् शुभपुण्यतिथौ');

    // 3. Fallback when tithiEndsToday is undefined but tithiEndApprox uses Devanagari digits
    const syntheticMorning = { ...morningPanchang, tithiEndsToday: undefined, tithiEndApprox: '०७:३१ (०७:३१ AM)' };
    expect(extractPanchangSankalpaFields(syntheticMorning).hasSameDayTithiChange).toBe(true);
  });
});

