import { describe, it, expect } from 'vitest';
import {
  NAVAGRAHA_MANTRAS,
  NAVAGRAHA_MANDALA_LAYOUT,
  YOGINI_MANTRAS,
  calculateJapaPlan,
  calculateYoginiJapaPlan,
  getNavagrahaMantraByNameNe,
  getYoginiMantraByNameNe,
} from '../data/navagrahaMantras';

describe('Navagraha Tantric & Vedic Mantras + Japa Count Logic', () => {
  it('provides all 9 planets with distinct Tantric and Vedic mantras and accurate Japa counts', () => {
    expect(NAVAGRAHA_MANTRAS).toHaveLength(9);

    const expectedCounts: Record<string, { mool: number; kaliyuga: number }> = {
      sun: { mool: 7000, kaliyuga: 28000 },
      moon: { mool: 11000, kaliyuga: 44000 },
      mars: { mool: 10000, kaliyuga: 40000 },
      mercury: { mool: 9000, kaliyuga: 36000 },
      jupiter: { mool: 19000, kaliyuga: 76000 },
      venus: { mool: 16000, kaliyuga: 64000 },
      saturn: { mool: 23000, kaliyuga: 92000 },
      rahu: { mool: 18000, kaliyuga: 72000 },
      ketu: { mool: 17000, kaliyuga: 68000 },
    };

    const uniqueTantrik = new Set(NAVAGRAHA_MANTRAS.map((g) => g.tantrikMantra));
    const uniqueVaidik = new Set(NAVAGRAHA_MANTRAS.map((g) => g.vaidikMantra));
    expect(uniqueTantrik.size).toBe(9);
    expect(uniqueVaidik.size).toBe(9);

    for (const g of NAVAGRAHA_MANTRAS) {
      expect(g.japaCountMool).toBe(expectedCounts[g.id].mool);
      expect(g.japaCountKaliyuga).toBe(expectedCounts[g.id].kaliyuga);
      expect(g.japaCountKaliyuga).toBe(g.japaCountMool * 4);
    }
  });

  it('arranges all 9 planets in the classical East-facing 3x3 Navagraha Vedi chart', () => {
    expect(NAVAGRAHA_MANDALA_LAYOUT).toHaveLength(9);
    const ids = new Set(NAVAGRAHA_MANDALA_LAYOUT.map((c) => c.grahaId));
    expect(ids.size).toBe(9);

    const byPos = (r: number, c: number) =>
      NAVAGRAHA_MANDALA_LAYOUT.find((cell) => cell.row === r && cell.col === c)?.grahaId;

    expect(byPos(0, 0)).toBe('mercury'); // ईशाने बुधः (Top-Left)
    expect(byPos(0, 1)).toBe('venus');   // पूर्वे शुक्रः (Top-Center / पू.)
    expect(byPos(0, 2)).toBe('moon');    // आग्नेये चन्द्रमा (Top-Right)
    expect(byPos(1, 0)).toBe('jupiter'); // उत्तरे वृहस्पतिः (Mid-Left / उ.)
    expect(byPos(1, 1)).toBe('sun');     // मध्ये सूर्यः (Center)
    expect(byPos(1, 2)).toBe('mars');    // दक्षिणे मङ्गलः (Mid-Right / द.)
    expect(byPos(2, 0)).toBe('ketu');    // वायव्ये केतुः (Bottom-Left)
    expect(byPos(2, 1)).toBe('saturn');  // पश्चिमे शनिः (Bottom-Center / प.)
    expect(byPos(2, 2)).toBe('rahu');    // नैऋत्ये राहुः (Bottom-Right)
  });

  it('computes Dashansh Havan, Tarpan, Marjan, and daily Mala plan cleanly', () => {
    const sunMool = calculateJapaPlan('sun', 'mool', 7);
    expect(sunMool.targetJapa).toBe(7000);
    expect(sunMool.havanCount).toBe(700);
    expect(sunMool.tarpanCount).toBe(70);
    expect(sunMool.marjanCount).toBe(7);
    expect(sunMool.totalMalas).toBe(Math.ceil(7000 / 108));
    expect(sunMool.dailyJapa).toBe(1000);
    expect(sunMool.dailyMalas).toBe(Math.ceil(1000 / 108));

    const saturnKaliyuga = calculateJapaPlan('saturn', 'kaliyuga', 40);
    expect(saturnKaliyuga.targetJapa).toBe(92000);
    expect(saturnKaliyuga.havanCount).toBe(9200);
    expect(saturnKaliyuga.tarpanCount).toBe(920);
  });

  it('resolves exact planet Tantric mantra and Trayakshari Beej mantra by Nepali Graha name', () => {
    expect(getNavagrahaMantraByNameNe('सूर्य').tantrikMantra).toBe('ॐ घृणीं सूर्याय नमः॥');
    expect(getNavagrahaMantraByNameNe('चन्द्रमा').tantrikMantra).toBe('ॐ सों सोमाय नमः॥');
    expect(getNavagrahaMantraByNameNe('मङ्गल').tantrikMantra).toBe('ॐ अं अङ्गारकाय नमः॥');
    expect(getNavagrahaMantraByNameNe('बुध').tantrikMantra).toBe('ॐ बुं बुधाय नमः॥');
    expect(getNavagrahaMantraByNameNe('बृहस्पति').tantrikMantra).toBe('ॐ बृं बृहस्पतये नमः॥');
    expect(getNavagrahaMantraByNameNe('शुक्र').tantrikMantra).toBe('ॐ शुं शुक्राय नमः॥');
    expect(getNavagrahaMantraByNameNe('शनि').tantrikMantra).toBe('ॐ शं शनैश्चराय नमः॥');
    expect(getNavagrahaMantraByNameNe('राहु').tantrikMantra).toBe('ॐ रां राहवे नमः॥');
    expect(getNavagrahaMantraByNameNe('केतु').tantrikMantra).toBe('ॐ कें केतवे नमः॥');

    expect(getNavagrahaMantraByNameNe('सूर्य').beejLaghupadMantra).toContain('ह्रां ह्रीं ह्रौं');
    expect(getNavagrahaMantraByNameNe('चन्द्रमा').beejLaghupadMantra).toContain('श्रां श्रीं श्रौं');
  });

  it('provides all 9 Tantric Yogini Mantras (36-yr Dasha cycle + Vikata) with Japa & Dashansh calculations', () => {
    expect(YOGINI_MANTRAS).toHaveLength(9);
    const totalYears = YOGINI_MANTRAS.reduce((sum, y) => sum + y.years, 0);
    expect(totalYears).toBe(36);

    const uniqueBeej = new Set(YOGINI_MANTRAS.map((y) => y.beejMantra));
    const uniqueSadhana = new Set(YOGINI_MANTRAS.map((y) => y.tantrikSadhanaMantra));
    expect(uniqueBeej.size).toBe(9);
    expect(uniqueSadhana.size).toBe(9);

    expect(getYoginiMantraByNameNe('मङ्गला').beejMantra).toBe('ॐ ह्रीं मंगले मंगलायै स्वाहा ।');
    expect(getYoginiMantraByNameNe('पिङ्गला').beejMantra).toBe('ॐ ग्लौं पिंगले वैरिकारिणि प्रसीद फट् स्वाहा ।');
    expect(getYoginiMantraByNameNe('धान्या').beejMantra).toBe('ॐ श्रींधनदे धान्यै स्वाहा ।');
    expect(getYoginiMantraByNameNe('भ्रामरी').beejMantra).toBe('ॐ भ्रामरि जगतामधीश्वरि भ्रामरि क्लीं स्वाहा ।');
    expect(getYoginiMantraByNameNe('भद्रिका').beejMantra).toBe('ॐ भद्रिके भद्रं देहि अभद्रं नाशय स्वाहा ।');
    expect(getYoginiMantraByNameNe('उल्का').beejMantra).toBe('ॐ उल्के मम रोगं नाशय जृम्भय स्वाहा ।');
    expect(getYoginiMantraByNameNe('सिद्धा').beejMantra).toBe('ॐ ह्रीं सिद्धे मे सर्वमानसं साधय स्वाहा ।');
    expect(getYoginiMantraByNameNe('सङ्कटा').beejMantra).toBe('ॐ ह्रीं संकटे मम रोगं नाशय स्वाहा ।');
    expect(getYoginiMantraByNameNe('विकटा').beejMantra).toBe('ॐ नमो भगवति विकटे वीरपालिके प्रसीद, प्रसीद ।');

    const sankataPlan = calculateYoginiJapaPlan('sankata', 'kaliyuga', 11);
    expect(sankataPlan.targetJapa).toBe(32000);
    expect(sankataPlan.havanCount).toBe(3200);
    expect(sankataPlan.tarpanCount).toBe(320);
  });
});
