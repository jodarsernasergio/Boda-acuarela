import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error en la aplicación:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen wc-paper-canvas flex items-center justify-center p-6 text-center">
          <div className="max-w-md border border-[#C9DBD0] wc-stationery-card p-8">
            <h1 className="font-serif text-3xl text-[#142119] mb-2">Algo ha salido mal</h1>
            <p className="text-sm text-[#465B4E] mb-6">
              Por favor recarga la página para continuar viendo la invitación de boda.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#1F4E3D] text-white text-sm font-medium cursor-pointer"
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
