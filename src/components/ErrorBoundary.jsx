import React from 'react';
import { RefreshCw } from 'lucide-react';
import { PREGACARE_BRAND } from '../styles/theme';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
    this.handleReload = this.handleReload.bind(this);
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  handleReload() {
    window.location.reload();
  }

  handleReset() {
    this.setState({ hasError: false, errorMessage: '' });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDFBFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full pc-card p-8 text-center space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#9D4E7B]">
                {PREGACARE_BRAND.shortName}
              </p>
              <h1 className="font-display text-2xl font-semibold text-[#24192C]">
                Something went wrong
              </h1>
              <p className="text-sm text-[#5C4C68] leading-relaxed">
                {this.state.errorMessage}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="pc-btn-secondary w-full sm:w-auto"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="pc-btn-primary w-full sm:w-auto"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
