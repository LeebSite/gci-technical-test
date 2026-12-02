"use client";

import { ExclamationCircleIcon, TrashIcon } from "@heroicons/react/24/outline";
import type { Post } from "@/types/post";

interface DeletePostModalProps {
  post: Post | null;
  isDeleting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeletePostModal({
  post,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: DeletePostModalProps) {
  if (!post) {
    return null;
  }

  return (
    <dialog
      className="modal modal-open animate-fade-in"
      aria-modal="true"
      role="dialog"
    >
      <div className="modal-box bg-white rounded-2xl border border-slate-200 shadow-lg animate-fade-in-up">
        <h3 className="font-bold text-lg text-[#0F2A44]">Delete Post</h3>
        <p className="py-3 text-sm text-slate-600 leading-relaxed">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900">
            &ldquo;{post.title}&rdquo;
          </span>{" "}
          by {post.author.name}? This action cannot be undone.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="alert bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-3 flex items-center gap-2.5"
          >
            <ExclamationCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="modal-action">
          <button
            type="button"
            className="btn btn-outline btn-sm border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors duration-150"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-sm bg-red-600 hover:bg-red-700 text-white border-none transition-colors duration-150 gap-1.5"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <TrashIcon className="w-4 h-4" />
            )}
            Delete
          </button>
        </div>
      </div>
      <div
        className="modal-backdrop bg-slate-900/40 animate-fade-in"
        onClick={isDeleting ? undefined : onCancel}
      />
    </dialog>
  );
}
