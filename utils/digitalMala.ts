export const BEADS_PER_MALA = 108;

export type MalaMaterialId =
  | 'rudraksha'
  | 'sphatik'
  | 'chandan'
  | 'tulsi'
  | 'haldi';

export interface MalaMaterialSpec {
  id: MalaMaterialId;
  nameNe: string;
  nameEn: string;
  suitableNe: string;
  beadColor: string;
  beadStroke: string;
  activeGlow: string;
  doneColor: string;
  sumeruColor: string;
}

export const MALA_MATERIALS: MalaMaterialSpec[] = [
  {
    id: 'rudraksha',
    nameNe: 'रुद्राक्ष माला',
    nameEn: 'Rudraksha Mala',
    suitableNe: 'शिव, महामृत्युञ्जय, सूर्य, शनि, राहु–केतु र योगिनी',
    beadColor: '#6b3416',
    beadStroke: '#3b1b0a',
    activeGlow: '#f59e0b',
    doneColor: '#d97706',
    sumeruColor: '#fbbf24',
  },
  {
    id: 'sphatik',
    nameNe: 'स्फटिक माला',
    nameEn: 'Sphatik (Crystal)',
    suitableNe: 'चन्द्र, शुक्र, देवी, सिद्धा र शान्ति कर्म',
    beadColor: '#cbd5e1',
    beadStroke: '#64748b',
    activeGlow: '#38bdf8',
    doneColor: '#7dd3fc',
    sumeruColor: '#e0f2fe',
  },
  {
    id: 'chandan',
    nameNe: 'रक्तचन्दन माला',
    nameEn: 'Red Sandalwood',
    suitableNe: 'गायत्री, मङ्गल, दुर्गा, भ्रामरी र शक्ति साधना',
    beadColor: '#991b1b',
    beadStroke: '#450a0a',
    activeGlow: '#fb7185',
    doneColor: '#e11d48',
    sumeruColor: '#fda4af',
  },
  {
    id: 'tulsi',
    nameNe: 'तुलसी माला',
    nameEn: 'Tulsi Mala',
    suitableNe: 'विष्णु, कृष्ण, बुध र भद्रिका योगिनी',
    beadColor: '#a16207',
    beadStroke: '#422006',
    activeGlow: '#34d399',
    doneColor: '#10b981',
    sumeruColor: '#fde047',
  },
  {
    id: 'haldi',
    nameNe: 'हल्दी / कमलगट्टा',
    nameEn: 'Turmeric / Lotus Seed',
    suitableNe: 'बृहस्पति (गुरु), महालक्ष्मी र धान्या योगिनी',
    beadColor: '#ca8a04',
    beadStroke: '#713f12',
    activeGlow: '#fde047',
    doneColor: '#eab308',
    sumeruColor: '#fef08a',
  },
];

export interface DigitalMalaState {
  totalCount: number;
  targetJapa: number;
  completedMalas: number;
  currentBead: number; // 0..107
  displayBeadsLit: number; // 0..108 (shows 108 on exact completion boundary if totalCount > 0)
  justCompletedMala: boolean;
  remainingInCurrentMala: number;
  targetMalas: number;
  remainingToTarget: number;
  progressPct: number;
  isTargetReached: boolean;
}

export function computeDigitalMalaState(
  totalCount: number,
  targetJapa: number = 108
): DigitalMalaState {
  const safeCount = Math.max(0, Math.floor(totalCount) || 0);
  const safeTarget = Math.max(1, Math.floor(targetJapa) || BEADS_PER_MALA);
  const completedMalas = Math.floor(safeCount / BEADS_PER_MALA);
  const mod = safeCount % BEADS_PER_MALA;
  const justCompletedMala = safeCount > 0 && mod === 0;
  const displayBeadsLit = justCompletedMala ? BEADS_PER_MALA : mod;
  const remainingInCurrentMala = mod === 0 ? BEADS_PER_MALA : BEADS_PER_MALA - mod;

  return {
    totalCount: safeCount,
    targetJapa: safeTarget,
    completedMalas,
    currentBead: mod,
    displayBeadsLit,
    justCompletedMala,
    remainingInCurrentMala,
    targetMalas: Math.ceil(safeTarget / BEADS_PER_MALA),
    remainingToTarget: Math.max(0, safeTarget - safeCount),
    progressPct: Math.min(100, Math.round((safeCount / safeTarget) * 100)),
    isTargetReached: safeCount >= safeTarget,
  };
}

export function stepDigitalMala(
  prevCount: number,
  delta: number
): {
  nextCount: number;
  completedNewMala: boolean;
  malasAdded: number;
} {
  const safePrev = Math.max(0, Math.floor(prevCount) || 0);
  const nextCount = Math.max(0, safePrev + Math.trunc(delta));
  const prevMalas = Math.floor(safePrev / BEADS_PER_MALA);
  const nextMalas = Math.floor(nextCount / BEADS_PER_MALA);
  const malasAdded = Math.max(0, nextMalas - prevMalas);

  return {
    nextCount,
    completedNewMala: delta > 0 && malasAdded > 0,
    malasAdded,
  };
}

let sharedAudioCtx: AudioContext | null = null;

export function playMalaFeedbackSound(kind: 'bead' | 'malaComplete'): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    if (kind === 'malaComplete') {
      // Resonant temple bell / Sumeru chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(396, now + 0.9);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    } else {
      // Soft wooden bead click
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }
  } catch {
    // Ignore audio context restrictions
  }
}
