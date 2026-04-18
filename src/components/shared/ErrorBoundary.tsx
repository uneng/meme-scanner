import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  componentName?: string;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `Uncaught error in ${this.props.componentName || "component"}:`,
      error,
      errorInfo,
    );
  }

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-center">
            <h2 className="text-red-400 font-bold mb-2">
              Gagal memuat {this.props.componentName || "bagian ini"}
            </h2>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="text-xs bg-red-500 text-white px-4 py-1.5 rounded-xl font-bold"
            >
              Coba lagi
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
