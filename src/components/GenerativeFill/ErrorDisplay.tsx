import { GenerativeFillError } from '../../types/errors.types'

interface ErrorDisplayProps {
  error: GenerativeFillError
  onRetry?: () => void
  onQueue?: () => void
  onDismiss?: () => void
}

export default function ErrorDisplay({
  error,
  onRetry,
  onQueue,
  onDismiss,
}: ErrorDisplayProps) {
  return (
    <div className="mt-4 p-4 bg-red-900 bg-opacity-50 rounded-lg border border-red-700">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <svg
            className="w-5 h-5 text-red-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-red-200 font-semibold mb-1">Error</h3>
          <p className="text-red-300 text-sm mb-3">{error.message}</p>
          
          {error.recoveryActions && error.recoveryActions.length > 0 && (
            <div className="mb-3">
              <p className="text-red-200 text-xs font-medium mb-2">Suggestions:</p>
              <ul className="list-disc list-inside text-red-300 text-xs space-y-1">
                {error.recoveryActions.map((action, index) => (
                  <li key={index}>{action.label}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-2 flex-wrap">
            {error.canRetry && onRetry && (
              <button
                onClick={onRetry}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded text-white text-sm font-medium transition-colors"
              >
                Retry
              </button>
            )}
            {error.canQueue && onQueue && (
              <button
                onClick={onQueue}
                className="px-3 py-1.5 bg-adobe-light-gray hover:bg-adobe-gray rounded text-white text-sm transition-colors"
              >
                Queue for Later
              </button>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="px-3 py-1.5 bg-transparent hover:bg-red-800 rounded text-red-300 text-sm transition-colors"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
