import React, { useMemo, useState } from 'react';
import { Globe, MapPin, RefreshCw, Search, X } from 'lucide-react';
import { Language } from '../../types';
import {
  detectBrowserTimezoneSync,
  formatUtcOffsetLabel,
  PANCHANG_INTERNATIONAL_GROUPS,
  PANCHANG_PROVINCE_GROUPS,
  resolvePanchangLocation,
} from '../../utils/panchang';

export interface AutoTimezoneSyncPayload {
  locationKey: string;
  tzHours: number;
  ianaTimeZone: string;
}

interface DistrictLocationSelectProps {
  value: string;
  onChange: (locationKey: string) => void;
  lang: Language;
  className?: string;
  showInternational?: boolean;
  customTzHours?: number | null;
  onAutoSync?: (sync: AutoTimezoneSyncPayload) => void;
}

export const DistrictLocationSelect: React.FC<DistrictLocationSelectProps> = ({
  value,
  onChange,
  lang,
  className = '',
  showInternational = true,
  customTzHours = null,
  onAutoSync,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const resolvedLocation = useMemo(
    () => resolvePanchangLocation(value, customTzHours ?? undefined),
    [value, customTzHours]
  );

  const filteredDistrictGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PANCHANG_PROVINCE_GROUPS;

    return PANCHANG_PROVINCE_GROUPS.map((group) => ({
      ...group,
      districts: group.districts.filter(
        (d) =>
          d.districtNe.toLowerCase().includes(q) ||
          d.districtEn.toLowerCase().includes(q) ||
          d.nameNe.toLowerCase().includes(q) ||
          d.nameEn.toLowerCase().includes(q) ||
          d.provinceNe.toLowerCase().includes(q) ||
          d.provinceEn.toLowerCase().includes(q)
      ),
    })).filter((group) => group.districts.length > 0);
  }, [searchQuery]);

  const filteredInternationalGroups = useMemo(() => {
    if (!showInternational) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PANCHANG_INTERNATIONAL_GROUPS;

    return PANCHANG_INTERNATIONAL_GROUPS.map((group) => ({
      ...group,
      locations: group.locations.filter(
        (loc) =>
          loc.nameNe.toLowerCase().includes(q) ||
          loc.nameEn.toLowerCase().includes(q) ||
          loc.countryNe.toLowerCase().includes(q) ||
          loc.countryEn.toLowerCase().includes(q) ||
          group.groupNe.toLowerCase().includes(q) ||
          group.groupEn.toLowerCase().includes(q)
      ),
    })).filter((group) => group.locations.length > 0);
  }, [searchQuery, showInternational]);

  const handleSearchChange = (nextQuery: string) => {
    setSearchQuery(nextQuery);
    const q = nextQuery.trim().toLowerCase();
    if (!q) return;

    const matchedDistricts = PANCHANG_PROVINCE_GROUPS.flatMap((g) => g.districts).filter(
      (d) =>
        d.districtNe.toLowerCase().includes(q) ||
        d.districtEn.toLowerCase().includes(q) ||
        d.nameNe.toLowerCase().includes(q) ||
        d.nameEn.toLowerCase().includes(q) ||
        d.provinceNe.toLowerCase().includes(q) ||
        d.provinceEn.toLowerCase().includes(q)
    );

    const matchedIntl = showInternational
      ? PANCHANG_INTERNATIONAL_GROUPS.flatMap((g) => g.locations).filter(
          (loc) =>
            loc.nameNe.toLowerCase().includes(q) ||
            loc.nameEn.toLowerCase().includes(q) ||
            loc.countryNe.toLowerCase().includes(q) ||
            loc.countryEn.toLowerCase().includes(q)
        )
      : [];

    const allMatched = [...matchedDistricts, ...matchedIntl];
    if (allMatched.length > 0 && !allMatched.some((d) => d.key === resolvedLocation.key)) {
      onChange(allMatched[0].key);
    }
  };

  const handleAutoSyncClick = () => {
    const sync = detectBrowserTimezoneSync(new Date());
    setSearchQuery('');
    if (onAutoSync) {
      onAutoSync({
        locationKey: sync.locationKey,
        tzHours: sync.tzHours,
        ianaTimeZone: sync.ianaTimeZone,
      });
    } else {
      onChange(sync.locationKey);
    }
  };

  const hasMatches =
    filteredDistrictGroups.length > 0 || filteredInternationalGroups.length > 0;

  return (
    <div className={`flex items-center gap-1.5 flex-wrap justify-center ${className}`}>
      {/* Quick Search Box for 77 Districts & International Cities */}
      <div className="flex items-center gap-1 bg-amber-900/50 border border-amber-700/60 rounded-xl px-2.5 py-1.5 shadow-inner">
        <Search className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder={
            showInternational
              ? lang === 'ne'
                ? 'जिल्ला वा विदेश शहर...'
                : 'District or city...'
              : lang === 'ne'
                ? '७७ जिल्ला खोज्नुहोस्...'
                : 'Search 77 districts...'
          }
          aria-label={
            showInternational
              ? lang === 'ne'
                ? '७७ जिल्ला वा अन्तर्राष्ट्रिय शहर खोज्नुहोस्'
                : 'Search 77 districts or international cities'
              : lang === 'ne'
                ? '७७ जिल्ला खोज्नुहोस्'
                : 'Search 77 districts'
          }
          className="bg-transparent text-amber-100 placeholder-amber-300/60 text-xs w-32 sm:w-36 focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={lang === 'ne' ? 'खोज खाली गर्नुहोस्' : 'Clear search'}
            className="text-amber-300/80 hover:text-amber-100"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Province-grouped 77 Districts + International Cities Select */}
      <div className="flex items-center gap-1.5 bg-amber-900/60 border border-amber-700/60 rounded-xl px-2.5 py-1.5 shadow-inner">
        {resolvedLocation.isInternational ? (
          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        ) : (
          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        )}
        <select
          value={resolvedLocation.key}
          onChange={(e) => onChange(e.target.value)}
          aria-label={
            showInternational
              ? lang === 'ne'
                ? 'स्थान छान्नुहोस् (७७ जिल्ला र विदेश)'
                : 'Select Location (77 Districts & International)'
              : lang === 'ne'
                ? 'जिल्ला छान्नुहोस् (७७ जिल्ला)'
                : 'Select District (77 Districts)'
          }
          className="bg-transparent text-amber-100 text-xs focus:outline-none cursor-pointer max-w-[210px] sm:max-w-[260px]"
        >
          {!hasMatches ? (
            <option value={resolvedLocation.key} className="bg-amber-950 text-amber-100">
              {lang === 'ne' ? 'कुनै स्थान फेला परेन' : 'No matching location'}
            </option>
          ) : (
            <>
              {filteredDistrictGroups.map((group) => (
                <optgroup
                  key={group.provinceEn}
                  label={`${group.provinceNe} (${group.districts.length})`}
                  className="bg-amber-950 text-amber-300 font-bold"
                >
                  {group.districts.map((dist) => (
                    <option
                      key={dist.key}
                      value={dist.key}
                      className="bg-amber-950 text-amber-100 font-normal"
                    >
                      {lang === 'ne' ? dist.nameNe : dist.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}

              {filteredInternationalGroups.map((group) => (
                <optgroup
                  key={group.groupKey}
                  label={`${lang === 'ne' ? group.groupNe : group.groupEn} (${group.locations.length})`}
                  className="bg-amber-950 text-emerald-300 font-bold"
                >
                  {group.locations.map((loc) => (
                    <option
                      key={loc.key}
                      value={loc.key}
                      className="bg-amber-950 text-amber-100 font-normal"
                    >
                      {lang === 'ne'
                        ? `${loc.nameNe} (${formatUtcOffsetLabel(loc.tz)})`
                        : `${loc.nameEn}, ${loc.countryEn} (${formatUtcOffsetLabel(loc.tz)})`}
                    </option>
                  ))}
                </optgroup>
              ))}
            </>
          )}
        </select>
      </div>

      {/* Auto-Sync Device Timezone Button */}
      {onAutoSync && (
        <button
          type="button"
          onClick={handleAutoSyncClick}
          title={
            lang === 'ne'
              ? 'तपाईँको हालको देश र टाइमजोन (DST सहित) स्वतः सिंक गर्नुहोस्'
              : 'Auto-detect your device timezone (including DST)'
          }
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-600/60 text-emerald-200 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
        >
          <RefreshCw className="w-3 h-3 text-emerald-400" />
          <span>{lang === 'ne' ? 'अटो-सिंक' : 'Auto-Sync'}</span>
        </button>
      )}
    </div>
  );
};
