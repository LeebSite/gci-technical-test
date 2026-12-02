import type { PaginationMeta } from "@/types/post";

interface PaginationProps {
  meta: PaginationMeta;
  perPage: 5 | 10;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: 5 | 10) => void;
  // My Posts filters the page client-side, so its range text would
  // describe all posts, not just the user's. Hide it there.
  showRange?: boolean;
}

function getVisiblePages(currentPage: number, lastPage: number): number[] {
  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(lastPage, currentPage + 2);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return pages;
}

export function Pagination({
  meta,
  perPage,
  onPageChange,
  onPerPageChange,
  showRange = true,
}: PaginationProps) {
  const pages = getVisiblePages(meta.current_page, meta.last_page);
  const rangeStart = meta.from ?? 0;
  const rangeEnd = meta.to ?? 0;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-200">
      {showRange && (
        <div className="text-sm text-slate-600 space-y-0.5">
          <p>
            Showing <span className="font-medium text-slate-900">{rangeStart}&ndash;{rangeEnd}</span>{" "}
            of <span className="font-medium text-slate-900">{meta.total}</span> posts
          </p>
          <p className="text-xs text-slate-500">
            Page {meta.current_page} of {meta.last_page}
          </p>
        </div>
      )}
      {!showRange && (
        <p className="text-xs text-slate-500">
          Page {meta.current_page} of {meta.last_page}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">Per page:</span>
          <select
            aria-label="Posts per page"
            className="select select-bordered select-sm w-20 bg-white border-slate-300 text-slate-900 focus:border-[#E31E24] focus:outline-none"
            value={perPage}
            onChange={(event) => {
              const nextValue = Number(event.target.value) === 5 ? 5 : 10;
              onPerPageChange(nextValue);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>

        <div className="join">
          <button
            type="button"
            className="join-item btn btn-sm bg-white border-slate-300 text-[#0F2A44] hover:bg-slate-100 disabled:bg-slate-100 disabled:text-slate-400 transition-colors duration-150"
            disabled={meta.current_page <= 1}
            onClick={() => onPageChange(meta.current_page - 1)}
          >
            Previous
          </button>

          {pages.map((pageNumber) => {
            const isActive = pageNumber === meta.current_page;
            return (
              <button
                key={pageNumber}
                type="button"
                className={`join-item btn btn-sm transition-colors duration-150 ${
                  isActive
                    ? "bg-[#0F2A44] text-white border-[#0F2A44] hover:bg-[#0F2A44]"
                    : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            type="button"
            className="join-item btn btn-sm bg-white border-slate-300 text-[#0F2A44] hover:bg-slate-100 disabled:bg-slate-100 disabled:text-slate-400 transition-colors duration-150"
            disabled={meta.current_page >= meta.last_page}
            onClick={() => onPageChange(meta.current_page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
