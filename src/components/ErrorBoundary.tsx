import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('PACKORA ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isQuota = this.state.message.toLowerCase().includes('quota exceeded');
      return (
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#E5E1D8] rounded-xl p-8">
            <div className="w-11 h-11 rounded-lg bg-[#F7F5EF] border border-[#E5E1D8] flex items-center justify-center text-[#202522] mb-5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-[#202522] mb-2">
              {isQuota ? 'Temporary Service Limit Reached' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-[#5C615A] leading-relaxed mb-6">
              {isQuota
                ? 'Our database free-tier daily quota has been reached for today and resets tomorrow. Please try again shortly.'
                : 'We encountered an unexpected error while rendering this page. Please reload to continue.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202522] text-white text-sm font-semibold hover:bg-[#2E3430] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
