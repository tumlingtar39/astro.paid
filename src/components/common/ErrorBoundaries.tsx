import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw, Home } from 'lucide-react';
import { Language } from '../../types';
import { isDynamicImportError, resetFailedLazyImports } from '../../utils/lazyWithRetry';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
  error: Error | null;
  retryKey: number;
}

export class ErrorBoundary extends Component<AppErrorBoundaryProps, BoundaryState> {
  // @ts-ignore
  state: BoundaryState = {
    hasError: false,
    error: null,
    retryKey: 0,
  };

  static getDerivedStateFromError(error: Error): Partial<BoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  handleRetryInPlace = () => {
    resetFailedLazyImports();
    // @ts-ignore
    this.setState((prev: BoundaryState) => ({
      hasError: false,
      error: null,
      retryKey: prev.retryKey + 1,
    }));
  };

  handleReset = () => {
    try {
      sessionStorage.clear();
    } catch (e) {
      console.warn(e);
    }
    resetFailedLazyImports();
    // @ts-ignore
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    // @ts-ignore
    if (this.state.hasError) {
      // @ts-ignore
      const isModuleFetchError = isDynamicImportError(this.state.error);
      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      return (
        <div className="min-h-screen bg-[#1c130b] text-amber-50 flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-amber-950/90 border-2 border-amber-600/80 rounded-2xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 bg-amber-900/80 rounded-full border border-amber-500/50 flex items-center justify-center mx-auto text-amber-300 font-serif text-2xl font-bold">
              ॐ
            </div>
            <h2 className="text-xl font-bold text-amber-100 font-serif">
              {isModuleFetchError && isOffline
                ? 'अफलाइन मोड: यो भाग सुरक्षित छैन'
                : 'केही प्राविधिक समस्या आयो (System Error)'}
            </h2>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              {isModuleFetchError
                ? isOffline
                  ? 'तपाईं अहिले अफलाइन हुनुहुन्छ। यो खण्ड पहिलो पटक इन्टरनेट हुँदा खोल्नुभयो भने पछि अफलाइनमा पनि खुल्नेछ।'
                  : 'मोड्युल लोड गर्दा अस्थायी जडान समस्या आएको छ। कृपया पुन: प्रयास गर्नुहोस् वा एप रिफ्रेस गर्नुहोस्।'
                : 'डाटा लोड गर्दा वा गणना गर्दा त्रुटि भएको छ। कृपया पुन: प्रयास गर्नुहोस्।'}
            </p>
            {/* @ts-ignore */}
            {this.state.error && (
              <div className="bg-black/50 p-2.5 rounded-lg text-[10px] text-red-300 font-mono text-left overflow-x-auto max-h-24">
                {/* @ts-ignore */}
                {this.state.error.message}
              </div>
            )}
            <div className="space-y-2">
              <button
                type="button"
                onClick={this.handleRetryInPlace}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold py-3 rounded-xl shadow-lg transition-transform active:scale-95 text-sm cursor-pointer"
              >
                पुन: प्रयास गर्नुहोस् (Try Again)
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full bg-amber-900/70 hover:bg-amber-800/80 border border-amber-500/40 text-amber-100 font-semibold py-2.5 rounded-xl transition-transform active:scale-95 text-xs cursor-pointer"
              >
                🔄 एप पुनः लोड गर्नुहोस् (Reload Application)
              </button>
            </div>
          </div>
        </div>
      );
    }

    // @ts-ignore
    return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
  }
}

interface SectionErrorBoundaryProps {
  children: ReactNode;
  lang: Language;
  onBackHome?: () => void;
}

export class SectionErrorBoundary extends Component<SectionErrorBoundaryProps, BoundaryState> {
  // @ts-ignore
  state: BoundaryState = {
    hasError: false,
    error: null,
    retryKey: 0,
  };

  static getDerivedStateFromError(error: Error): Partial<BoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SectionErrorBoundary caught error:', error, errorInfo);
  }

  handleRetry = () => {
    resetFailedLazyImports();
    // @ts-ignore
    this.setState((prev: BoundaryState) => ({
      hasError: false,
      error: null,
      retryKey: prev.retryKey + 1,
    }));
  };

  render() {
    // @ts-ignore
    if (this.state.hasError) {
      // @ts-ignore
      const { lang, onBackHome } = this.props;
      // @ts-ignore
      const isNetworkOrChunk = isDynamicImportError(this.state.error);
      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;

      return (
        <div className="max-w-lg mx-auto my-12 px-4">
          <div className="bg-amber-950/85 border border-amber-600/60 rounded-2xl p-6 text-center space-y-4 shadow-xl text-amber-50">
            <div className="w-12 h-12 rounded-full bg-amber-900/80 border border-amber-500/40 flex items-center justify-center mx-auto text-xl font-serif text-amber-300">
              ॐ
            </div>
            <h3 className="text-lg font-bold text-amber-100 font-serif">
              {isNetworkOrChunk
                ? isOffline
                  ? lang === 'ne'
                    ? 'अफलाइन मोड: यो खण्ड सुरक्षित छैन'
                    : 'Offline: Section not cached yet'
                  : lang === 'ne'
                  ? 'मोड्युल लोड गर्न अस्थायी समस्या आयो'
                  : 'Temporary issue loading section'
                : lang === 'ne'
                ? 'यस खण्डमा प्राविधिक समस्या आयो'
                : 'Something went wrong in this section'}
            </h3>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              {isNetworkOrChunk
                ? isOffline
                  ? lang === 'ne'
                    ? 'तपाईं अहिले अफलाइन हुनुहुन्छ। यो भाग/अध्याय एक पटक इन्टरनेट हुँदा खोल्नुभयो भने पछि अफलाइनमा पनि सधैं खुल्नेछ।'
                    : 'You are currently offline. Open this section once while online and it will remain available offline.'
                  : lang === 'ne'
                  ? 'नेटवर्क वा सर्भर जडानमा अस्थायी अवरोध भएकोले यो खण्ड खुल्न सकेन। कृपया पुन: प्रयास गर्नुहोस्।'
                  : 'A temporary network or server interruption prevented this module from loading. Please retry.'
                : lang === 'ne'
                ? 'डाटा लोड गर्दा त्रुटि भएको छ। कृपया पुन: प्रयास गर्नुहोस्।'
                : 'An unexpected error occurred while rendering this section.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-amber-950 font-bold text-sm shadow-md cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{lang === 'ne' ? 'पुन: प्रयास गर्नुहोस्' : 'Retry'}</span>
              </button>
              {onBackHome && (
                <button
                  type="button"
                  onClick={() => {
                    this.handleRetry();
                    onBackHome();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-900/70 hover:bg-amber-800/80 border border-amber-500/40 text-amber-100 font-semibold text-sm cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{lang === 'ne' ? 'गृहपृष्ठ' : 'Home'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    // @ts-ignore
    return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
  }
}
