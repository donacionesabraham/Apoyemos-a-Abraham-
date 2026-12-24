import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable =
      'Ocurrió un inconveniente inesperado al cargar la información. Por favor, recarga la página.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.includes('insufficient permissions')) {
        readable =
          'No cuentas con permisos suficientes para realizar esa acción en este momento.';
      }
    } catch {
      // keep default user-friendly message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9F8F4] text-[#1B1C1A] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#DFDDD5] bg-white p-8 rounded-lg">
            <h1 className="font-serif text-2xl font-medium text-[#1B1C1A] mb-3">
              No pudimos mostrar esta sección
            </h1>
            <p className="text-sm leading-relaxed text-[#5C5F5A] mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1E4D3B] hover:bg-[#163A2C] rounded-md transition-colors cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
