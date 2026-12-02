"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import { DeletePostModal } from "@/components/posts/DeletePostModal";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Loading } from "@/components/ui/Loading";
import { Toast, consumeFlashToast, setFlashToast } from "@/components/ui/Toast";
import { apiDelete, apiGet, ApiClientError } from "@/lib/api-client";
import type { DeletePostResponse, Post, PostDetailResponse } from "@/types/post";

function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const postId = params.id;

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(() =>
    consumeFlashToast()
  );

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchPost = useCallback(async () => {
    try {
      const response = await apiGet<PostDetailResponse>(`/posts/${postId}`);
      setPost(response.data);
      setErrorMessage(null);
      setIsNotFound(false);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) {
        setIsNotFound(true);
      } else if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Failed to load post detail.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    let isActive = true;

    async function loadPost() {
      try {
        const response = await apiGet<PostDetailResponse>(`/posts/${postId}`);
        if (isActive) {
          setPost(response.data);
          setErrorMessage(null);
          setIsNotFound(false);
        }
      } catch (error) {
        if (isActive) {
          if (error instanceof ApiClientError && error.status === 404) {
            setIsNotFound(true);
          } else if (error instanceof ApiClientError) {
            setErrorMessage(error.message);
          } else {
            setErrorMessage("Failed to load post detail.");
          }
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadPost();

    return () => {
      isActive = false;
    };
  }, [postId]);

  function handleRetry() {
    setIsLoading(true);
    void fetchPost();
  }

  async function handleConfirmDelete() {
    if (!post) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      await apiDelete<DeletePostResponse>(`/posts/${post.id}`);
      setFlashToast("Post berhasil dihapus");
      router.replace("/posts");
    } catch (error) {
      if (error instanceof ApiClientError) {
        setDeleteError(error.message);
      } else {
        setDeleteError("Failed to delete post.");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <Loading label="Loading post..." />;
  }

  if (isNotFound) {
    return (
      <div className="max-w-3xl mx-auto card bg-white border border-slate-200/80 rounded-2xl shadow-sm animate-fade-in">
        <div className="card-body items-center text-center py-14">
          <h1 className="text-2xl font-bold text-[#0F2A44]">Post Not Found</h1>
          <p className="text-sm text-slate-600">
            The post you are looking for does not exist or has been deleted.
          </p>
          <div className="card-actions mt-4">
            <Link
              href="/posts"
              className="btn btn-primary btn-sm bg-[#E31E24] hover:bg-[#B91C1C] text-white border-none transition-colors duration-150 gap-1.5"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to Posts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (errorMessage || !post) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <ErrorMessage
          message={errorMessage ?? "Unable to load post."}
          onRetry={handleRetry}
        />
        <Link
          href="/posts"
          className="btn btn-outline btn-sm border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors duration-150 gap-1.5"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Posts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/posts"
          className="btn btn-outline btn-sm border-slate-300 text-[#0F2A44] hover:bg-slate-100 transition-colors duration-150 gap-1.5"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Posts
        </Link>

        {post.is_owner && (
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
              onClick={() => {
                setDeleteError(null);
                setIsDeleteOpen(true);
              }}
            >
              <TrashIcon className="w-4 h-4 text-red-600" />
              Delete
            </button>
          </div>
        )}
      </div>

      <article className="card bg-white border border-slate-200/80 rounded-2xl shadow-sm animate-fade-in-up">
        <div className="card-body p-6 sm:p-10 space-y-6">
          <header className="space-y-4 border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="badge bg-slate-100 text-[#0F2A44] border border-slate-200 font-medium">
                {post.author.name}
              </span>
              {post.is_owner && (
                <span className="badge bg-[#0F2A44]/10 text-[#0F2A44] border border-[#0F2A44]/20 badge-sm font-medium">
                  Your Post
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2A44] leading-tight tracking-tight">
              {post.title}
            </h1>

            <p className="text-xs text-slate-500">
              Published {formatDateTime(post.created_at)} &middot; Updated{" "}
              {formatDateTime(post.updated_at)}
            </p>
          </header>

          <div className="text-slate-600 text-base sm:text-lg leading-relaxed whitespace-pre-line">
            {post.content}
          </div>
        </div>
      </article>

      <DeletePostModal
        post={isDeleteOpen ? post : null}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
