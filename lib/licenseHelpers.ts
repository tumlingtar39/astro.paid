import { LicenseRecord } from '../types';

export interface LicenseExpiryInfo {
  tier: string;
  tierNameNe: string;
  tierNameEn: string;
  durationNe: string;
  durationEn: string;
  priceNpr: number;
  isLifetime: boolean;
  expiresAt: string | null;
  isExpired: boolean;
  daysRemaining: number | null;
  shouldShowRenewNotice: boolean;
  formattedExpiryNe: string;
  formattedExpiryEn: string;
}

export const SECRET_MASTER_KEYS = new Set(['2M2DU6HKX9']);

export function isSecretMasterKey(key: string): boolean {
  if (!key) return false;
  const clean = key.trim().toUpperCase().replace(/[\s\-_]/g, '');
  return SECRET_MASTER_KEYS.has(clean);
}

export function getLicenseExpiryInfo(license?: LicenseRecord | null): LicenseExpiryInfo {
  const tier = (license?.tier || 'lifetime').toLowerCase().trim();
  const isLifetime = tier === 'lifetime';

  let tierNameNe = 'आजन्म (Lifetime Plan)';
  let tierNameEn = 'Lifetime Plan';
  let durationNe = 'कुनै म्याद छैन (आजन्म)';
  let durationEn = 'Lifetime (No Expiry)';
  let priceNpr = 5999;

  if (tier === 'simple') {
    tierNameNe = 'साधारण (Simple Plan)';
    tierNameEn = 'Simple Plan';
    durationNe = '१ महिना (1 Month)';
    durationEn = '1 Month';
    priceNpr = 399;
  } else if (tier === 'vip') {
    tierNameNe = 'भिआइपी (VIP Plan)';
    tierNameEn = 'VIP Plan';
    durationNe = '३ महिना (3 Months)';
    durationEn = '3 Months';
    priceNpr = 699;
  } else if (tier === 'vvip') {
    tierNameNe = 'भिभिआइपी (VVIP Plan)';
    tierNameEn = 'VVIP Plan';
    durationNe = '६ महिना (6 Months)';
    durationEn = '6 Months';
    priceNpr = 1199;
  } else if (tier === 'yearly' || tier === 'annual') {
    tierNameNe = 'वार्षिक (Yearly Plan)';
    tierNameEn = 'Yearly Plan';
    durationNe = '१ वर्ष (1 Year)';
    durationEn = '1 Year';
    priceNpr = 2199;
  }

  if (license?.status === 'available' || !license?.activatedAt) {
    return {
      tier,
      tierNameNe,
      tierNameEn,
      durationNe,
      durationEn,
      priceNpr,
      isLifetime,
      expiresAt: null,
      isExpired: false,
      daysRemaining: null,
      shouldShowRenewNotice: false,
      formattedExpiryNe: isLifetime ? 'सधैंको लागि (आजन्म - रु. ५,९९९)' : `प्रयोग नभएको (अवधि: ${durationNe})`,
      formattedExpiryEn: isLifetime ? 'Lifetime Active (No Expiry)' : `Unused (Duration: ${durationEn})`,
    };
  }

  if (isLifetime || !license?.expiresAt) {
    return {
      tier,
      tierNameNe,
      tierNameEn,
      durationNe,
      durationEn,
      priceNpr,
      isLifetime: true,
      expiresAt: null,
      isExpired: false,
      daysRemaining: null,
      shouldShowRenewNotice: false,
      formattedExpiryNe: 'सधैंको लागि (आजन्म)',
      formattedExpiryEn: 'Lifetime Active (No Renewal Required)',
    };
  }

  const expTime = new Date(license.expiresAt).getTime();
  const nowTime = Date.now();
  const diffMs = expTime - nowTime;
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isExpired = daysRemaining <= 0;

  const expDateObj = new Date(license.expiresAt);
  const formattedExpiryNe = expDateObj.toLocaleDateString('ne-NP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedExpiryEn = expDateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return {
    tier,
    tierNameNe,
    tierNameEn,
    durationNe,
    durationEn,
    priceNpr,
    isLifetime: false,
    expiresAt: license.expiresAt,
    isExpired,
    daysRemaining: Math.max(0, daysRemaining),
    shouldShowRenewNotice: daysRemaining <= 15,
    formattedExpiryNe,
    formattedExpiryEn,
  };
}
