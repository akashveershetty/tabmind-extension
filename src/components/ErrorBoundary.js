import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('[TabMind] Error caught by boundary:', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 text-center">
                    <div className="text-4xl mb-4">😵</div>
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">Something went wrong</h2>
                    <p className="text-sm text-gray-500 mb-4 max-w-xs">
                        Wren AI ran into an unexpected error. Try refreshing.
                    </p>
                    <button
                        onClick={this.handleReset}
                        className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Try Again
                    </button>
                    {this.state.error && (
                        <p className="text-xs text-gray-400 mt-3 font-mono max-w-xs truncate">
                            {this.state.error.message}
                        </p>
                    )}
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
