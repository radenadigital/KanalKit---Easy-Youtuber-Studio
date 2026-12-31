import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let message = 'Terjadi kendala tak terduga saat memuat studio.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) message = parsed.error;
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error('KanalKit ErrorBoundary:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7F5] p-6">
        <div className="max-w-md w-full rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 text-center">
          <div className="w-10 h-10 rounded-full bg-[#FEF2F2] text-[#8E0E14] flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-lg font-bold text-[#111110]">Studio Perlu Dimuat Ulang</h1>
            <p className="text-xs text-[#575752] leading-relaxed break-words">{this.state.message}</p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8E0E14] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5C060B] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Muat Ulang Halaman</span>
          </button>
        </div>
      </div>
    );
  }
}
