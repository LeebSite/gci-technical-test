import Link from "next/link";
import { EyeIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import type { Post } from "@/types/post";

interface PostCardProps {
  post: Post;
  featured?: boolean;
  // Read-only by default. Only My Posts passes true, so Edit/Delete
  // never appear on the home feed.
  showManageActions?: boolean;
  onDelete?: (post: Post) => void;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function summarizeContent(content: string, maxLength: number): string {
  if (content.length <= maxLength) {
    return content;
  }

  return `${content.slice(0, maxLength).trimEnd()}...`;
}

export function PostCard({
  post,
  featured = false,
  showManageActions = false,
  onDelete,
}: PostCardProps) {
  const excerpt = summarizeContent(post.content, featured ? 280 : 150);

  return (
    <article
      className={`card bg-white border border-slate-200/80 shadow-sm transition-all duration-200 hover:shadow-md hover:border-slate-300/90 animate-fade-in-up ${
        featured ? "rounded-2xl" : "rounded-xl h-full"
      }`}
    >
      <div
        className={`card-body justify-between gap-4 ${
          featured ? "p-6 sm:p-8" : "p-6"
        }`}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="badge bg-slate-100 text-[#0F2A44] border border-slate-200 font-medium">
                {post.author.name}
              </span>
              <span>{formatDate(post.created_at)}</span>
            </div>

            <div className="flex items-center gap-2">
              {featured && (
                <span className="badge bg-red-50 text-[#E31E24] border border-red-200 badge-sm font-medium">
                  Latest
                </span>
              )}
              {showManageActions && post.is_owner && (
                <span className="badge bg-[#0F2A44]/10 text-[#0F2A44] border border-[#0F2A44]/20 badge-sm font-medium">
                  Your Post
                </span>
              )}
            </div>
          </div>

          <h2
            className={`font-bold text-slate-900 leading-snug ${
              featured ? "text-2xl sm:text-3xl" : "text-xl"
            }`}
          >
            <Link
              href={`/posts/${post.id}`}
              className="hover:text-[#E31E24] transition-colors duration-150"
            >
              {post.title}
            </Link>
          </h2>

          <p
            className={`text-slate-600 leading-relaxed whitespace-pre-line ${
              featured ? "text-base" : "text-sm"
            }`}
          >
            {excerpt}
          </p>
        </div>

        <div className="card-actions items-center justify-between pt-4 border-t border-slate-100">
          <Link
            href={`/posts/${post.id}`}
            className="btn btn-sm bg-slate-50 border border-slate-200 text-[#0F2A44] hover:bg-[#E31E24] hover:text-white hover:border-[#E31E24] transition-colors duration-150 gap-1.5"
          >
            <EyeIcon className="w-4 h-4" />
            Detail
          </Link>

          {showManageActions && post.is_owner && onDelete && (
            <div className="flex items-center gap-2">
              <Link
                href={`/posts/${post.id}/edit`}
                className="btn btn-sm bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors duration-150 gap-1.5"
              >
                <PencilIcon className="w-4 h-4 text-slate-600" />
                Edit
              </Link>
              <button
                type="button"
                className="btn btn-sm bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300 transition-colors duration-150 gap-1.5"
                onClick={() => onDelete(post)}
              >
                <TrashIcon className="w-4 h-4 text-red-600" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
