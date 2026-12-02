import Link from "next/link";
import { InboxIcon, PlusIcon } from "@heroicons/react/24/outline";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="card bg-white border border-slate-200/80 rounded-2xl shadow-sm animate-fade-in">
      <div className="card-body items-center text-center py-14 px-6">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-1">
          <InboxIcon className="w-7 h-7 text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-600 max-w-md leading-relaxed">
          {description}
        </p>
        {actionLabel && actionHref && (
          <div className="card-actions mt-4">
            <Link
              href={actionHref}
              className="btn btn-primary btn-sm text-white bg-[#E31E24] hover:bg-[#B91C1C] border-none transition-colors duration-150 gap-1.5"
            >
              <PlusIcon className="w-4 h-4" />
              {actionLabel}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
