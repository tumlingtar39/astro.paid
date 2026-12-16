import React, { createContext, useContext, useState, useEffect } from 'react';
import { RahuKetuVargaMode } from '../types';

export type ThemeMode = 'dark' | 'light';

interface ThemeContextType {
  theme: ThemeMode;
  isDark: boolean;
  isLight: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('jyotish_app_theme');
      if (saved === 'light' || saved === 'dark') {
        return saved as ThemeMode;
      }
    } catch {
      // fallback
    }
    return 'dark';
  });

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem('jyotish_app_theme', mode);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark', 'theme-dark');
      root.classList.add('light', 'theme-light');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light', 'theme-light');
      root.classList.add('dark', 'theme-dark');
      root.style.colorScheme = 'dark';
    }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        isLight: theme === 'light',
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: 'dark',
      isDark: true,
      isLight: false,
      toggleTheme: () => {},
      setTheme: () => {},
    };
  }
  return context;
};

export type FontScaleLevel = 'normal' | 'large' | 'extra-large' | 'ultra-vision';

interface AccessibilityContextType {
  fontScale: FontScaleLevel;
  setFontScale: (scale: FontScaleLevel) => void;
  scaleMultiplier: number;
  highContrast: boolean;
  setHighContrast: (val: boolean | ((prev: boolean) => boolean)) => void;
  chartSingleLetterOnly: boolean;
  setChartSingleLetterOnly: (val: boolean | ((prev: boolean) => boolean)) => void;
  rahuKetuVargaMode: RahuKetuVargaMode;
  setRahuKetuVargaMode: (mode: RahuKetuVargaMode) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

const SCALE_MULTIPLIERS: Record<FontScaleLevel, number> = {
  normal: 1.0,
  large: 1.3,
  'extra-large': 1.65,
  'ultra-vision': 2.1,
};

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fontScale, setFontScaleState] = useState<FontScaleLevel>(() => {
    try {
      const saved = localStorage.getItem('jyotish_font_scale');
      if (saved && (saved === 'normal' || saved === 'large' || saved === 'extra-large' || saved === 'ultra-vision')) {
        return saved as FontScaleLevel;
      }
    } catch {
      // fallback
    }
    return 'large';
  });

  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      return localStorage.getItem('jyotish_high_contrast') === 'true';
    } catch {
      return false;
    }
  });

  const [chartSingleLetterOnly, setChartSingleLetterOnlyState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('jyotish_single_letter_chart');
      if (saved !== null) {
        return saved === 'true';
      }
    } catch {
      // fallback
    }
    return true;
  });

  const [rahuKetuVargaMode, setRahuKetuVargaModeState] = useState<RahuKetuVargaMode>(() => {
    try {
      const saved = localStorage.getItem('jyotish_rahu_ketu_varga_mode');
      if (saved === 'opposite' || saved === 'parashari') {
        return saved;
      }
    } catch {
      // fallback
    }
    return 'parashari';
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const openSettings = () => setIsSettingsOpen(true);
  const closeSettings = () => setIsSettingsOpen(false);

  const setRahuKetuVargaMode = (mode: RahuKetuVargaMode) => {
    setRahuKetuVargaModeState(mode);
    try {
      localStorage.setItem('jyotish_rahu_ketu_varga_mode', mode);
    } catch {
      // ignore
    }
  };

  const setFontScale = (scale: FontScaleLevel) => {
    setFontScaleState(scale);
    try {
      localStorage.setItem('jyotish_font_scale', scale);
    } catch {
      // ignore
    }
  };

  const setChartSingleLetterOnly = (val: boolean | ((prev: boolean) => boolean)) => {
    setChartSingleLetterOnlyState((prev) => {
      const nextVal = typeof val === 'function' ? val(prev) : val;
      try {
        localStorage.setItem('jyotish_single_letter_chart', String(nextVal));
      } catch {
        // ignore
      }
      return nextVal;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem('jyotish_high_contrast', String(highContrast));
    } catch {
      // ignore
    }
  }, [highContrast]);

  const scaleMultiplier = SCALE_MULTIPLIERS[fontScale] || 1.3;

  const increaseFontSize = () => {
    if (fontScale === 'normal') setFontScale('large');
    else if (fontScale === 'large') setFontScale('extra-large');
    else if (fontScale === 'extra-large') setFontScale('ultra-vision');
  };

  const decreaseFontSize = () => {
    if (fontScale === 'ultra-vision') setFontScale('extra-large');
    else if (fontScale === 'extra-large') setFontScale('large');
    else if (fontScale === 'large') setFontScale('normal');
  };

  const resetFontSize = () => setFontScale('normal');

  return (
    <AccessibilityContext.Provider
      value={{
        fontScale,
        setFontScale,
        scaleMultiplier,
        highContrast,
        setHighContrast,
        chartSingleLetterOnly,
        setChartSingleLetterOnly,
        rahuKetuVargaMode,
        setRahuKetuVargaMode,
        increaseFontSize,
        decreaseFontSize,
        resetFontSize,
        isSettingsOpen,
        openSettings,
        closeSettings,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    return {
      fontScale: 'large',
      setFontScale: () => {},
      scaleMultiplier: 1.3,
      highContrast: false,
      setHighContrast: () => {},
      chartSingleLetterOnly: true,
      setChartSingleLetterOnly: () => {},
      rahuKetuVargaMode: 'parashari',
      setRahuKetuVargaMode: () => {},
      increaseFontSize: () => {},
      decreaseFontSize: () => {},
      resetFontSize: () => {},
      isSettingsOpen: false,
      openSettings: () => {},
      closeSettings: () => {},
    };
  }
  return context;
};
