"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PlusIcon } from "@heroicons/react/24/outline";
import { Pagination } from "@/components/posts/Pagination";
import { PostList } from "@/components/posts/PostList";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Loading } from "@/components/ui/Loading";
import { Toast, consumeFlashToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { apiGet, ApiClientError } from "@/lib/api-client";
import type {
  PaginatedPostsResponse,
  PaginationMeta,
  Post,
} from "@/types/post";

function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11) {
    return "Selamat pagi";
  }
  if (hour >= 11 && hour < 15) {
    return "Selamat siang";
  }
  if (hour >= 15 && hour < 19) {
    return "Selamat sore";
  }

  return "Selamat malam";
}

export default function PostsPage() {
  const { user } = useAuth();
  const [greeting] = useState(() => getTimeBasedGreeting());
  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<5 | 10>(10);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(() =>
    consumeFlashToast()
  );

  const fetchPosts = useCallback(async () => {
    try {
      const response = await apiGet<PaginatedPostsResponse>(
        `/posts?page=${page}&per_page=${perPage}`
      );
      setPosts(response.data);
      setMeta(response.meta);
      setErrorMessage(null);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Failed to load posts.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [page, perPage]);

  useEffect(() => {
    let isActive = true;

    async function loadPosts() {
      try {
        const response = await apiGet<PaginatedPostsResponse>(
          `/posts?page=${page}&per_page=${perPage}`
        );
        if (isActive) {
          setPosts(response.data);
          setMeta(response.meta);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isActive) {
          if (error instanceof ApiClientError) {
            setErrorMessage(error.message);
          } else {
            setErrorMessage("Failed to load posts.");
          }
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      isActive = false;
    };
  }, [page, perPage]);

  function handlePageChange(nextPage: number) {
    setIsLoading(true);
    setPage(nextPage);
  }

  function handlePerPageChange(nextPerPage: 5 | 10) {
    setIsLoading(true);
    setPerPage(nextPerPage);
    setPage(1);
  }

  function handleRetry() {
    setIsLoading(true);
    void fetchPosts();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 animate-fade-in">
        <p className="text-lg sm:text-xl font-bold text-[#0F2A44]">
          Hi, {greeting}, {user?.name}
        </p>
        <p className="text-sm text-slate-600 mt-1">
          {meta
            ? `Ada ${meta.total} postingan hari ini. Mau tulis sesuatu yang baru?`
            : "Memuat daftar postingan hari ini..."}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-[#0F2A44] tracking-tight">
            Posts
          </h1>
          {meta && (
            <span className="badge bg-white text-[#0F2A44] border border-slate-200 shadow-xs font-medium">
              {meta.total} total
            </span>
          )}
        </div>

        <Link
          href="/posts/new"
          className="btn btn-primary btn-sm bg-[#E31E24] hover:bg-[#B91C1C] text-white border-none rounded-lg font-semibold transition-colors duration-150 gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          Create New Post
        </Link>
      </div>

      {isLoading ? (
        <Loading label="Loading posts..." />
      ) : errorMessage ? (
        <ErrorMessage message={errorMessage} onRetry={handleRetry} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="There are no posts published yet. Create the first post to get started."
          actionLabel="Create New Post"
          actionHref="/posts/new"
        />
      ) : (
        <>
          <PostList posts={posts} />

          {meta && (
            <Pagination
              meta={meta}
              perPage={perPage}
              onPageChange={handlePageChange}
              onPerPageChange={handlePerPageChange}
            />
          )}
        </>
      )}

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}
