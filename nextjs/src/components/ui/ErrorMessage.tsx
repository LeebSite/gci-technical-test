import { ExclamationCircleIcon } from "@heroicons/react/24/outline";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="alert bg-red-50 border border-red-200 text-red-700 rounded-xl shadow-sm flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5">
        <ExclamationCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
        <span className="text-sm font-medium">{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          className="btn btn-sm bg-white border border-red-200 text-red-700 hover:bg-red-100 transition-colors duration-150"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}
