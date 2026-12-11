'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';

interface StudioErrorBoundaryProps {
  children: React.ReactNode;
}

interface StudioErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class StudioErrorBoundary extends React.Component<
  StudioErrorBoundaryProps,
  StudioErrorBoundaryState
> {
  constructor(props: StudioErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): StudioErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected studio runtime error',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ABSURD.AI StudioErrorBoundary caught error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0B0D] px-6 text-[#F4F4F0]">
          <div className="w-full max-w-md rounded-sm border border-[#3A3A44] bg-[#121215] p-6 shadow-2xl">
            <div className="mb-2 font-mono text-[10px] tracking-[0.16em] text-[#A1A1AA] uppercase">
              ABSURD.AI // STUDIO RECOVERY
            </div>
            <h1 className="text-base font-semibold tracking-wide text-[#F4F4F0] uppercase">
              Studio Workspace Interrupted
            </h1>
            <p className="mt-2 font-mono text-xs leading-relaxed text-[#A1A1AA]">
              {this.state.errorMessage ||
                'A client runtime error occurred while rendering the exhibition stage.'}
            </p>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex items-center gap-2 rounded-sm bg-[#F4F4F0] px-4 py-2 text-xs font-semibold tracking-wider text-[#0B0B0D] uppercase transition-colors hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reload Studio</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
