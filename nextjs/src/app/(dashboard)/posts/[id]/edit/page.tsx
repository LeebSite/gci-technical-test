"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { PostForm } from "@/components/posts/PostForm";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Loading } from "@/components/ui/Loading";
import { setFlashToast } from "@/components/ui/Toast";
import { apiGet, apiPut, ApiClientError } from "@/lib/api-client";
import type {
  Post,
  PostDetailResponse,
  PostMutationResponse,
  PostPayload,
} from "@/types/post";

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const postId = params.id;

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);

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
        setErrorMessage("Failed to load post.");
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
            setErrorMessage("Failed to load post.");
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

  async function handleUpdate(payload: PostPayload) {
    await apiPut<PostMutationResponse>(`/posts/${postId}`, payload);
    setFlashToast("Post berhasil diubah");
    router.replace(`/posts/${postId}`);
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
            The post you are trying to edit does not exist.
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

  if (!post.is_owner) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <ErrorMessage message="Access denied. You can only edit your own posts." />
        <Link
          href={`/posts/${post.id}`}
          className="btn btn-outline btn-sm border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors duration-150 gap-1.5"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Post
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A44] tracking-tight">
          Edit Post
        </h1>
        <Link
          href={`/posts/${post.id}`}
          className="btn btn-outline btn-sm border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors duration-150 gap-1.5"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Post
        </Link>
      </div>

      <PostForm
        initialValues={{ title: post.title, content: post.content }}
        submitLabel="Save Changes"
        cancelHref={`/posts/${post.id}`}
        onSubmit={handleUpdate}
      />
    </div>
  );
}
