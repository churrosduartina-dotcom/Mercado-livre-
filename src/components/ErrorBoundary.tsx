import * as React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
  }
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let message = 'Ocorreu um erro inesperado.';
      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error) {
            message = `Erro no Firestore: ${parsed.error} (${parsed.operationType} em ${parsed.path})`;
          }
        }
      } catch {
        message = this.state.error?.message || message;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f] text-white p-4">
          <div className="bg-[#1c1c1c] p-8 rounded-2xl border border-red-500/30 max-w-md w-full text-center">
            <h2 className="text-2xl font-bold mb-4 text-red-500">Ops! Algo deu errado</h2>
            <p className="text-gray-400 mb-6">{message}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#ff6a00] hover:bg-[#ff8533] text-white px-6 py-2 rounded-lg transition-colors"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    // @ts-ignore
    return (this.props as any).children;
  }
}
