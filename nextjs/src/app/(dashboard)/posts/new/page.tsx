"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { PostForm } from "@/components/posts/PostForm";
import { setFlashToast } from "@/components/ui/Toast";
import { apiPost } from "@/lib/api-client";
import type { PostMutationResponse, PostPayload } from "@/types/post";

export default function NewPostPage() {
  const router = useRouter();

  async function handleCreate(payload: PostPayload) {
    const response = await apiPost<PostMutationResponse>("/posts", payload);
    setFlashToast("Post berhasil dibuat");
    router.replace(`/posts/${response.data.id}`);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2A44] tracking-tight">
          Create New Post
        </h1>
        <Link
          href="/posts"
          className="btn btn-outline btn-sm border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors duration-150 gap-1.5"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Posts
        </Link>
      </div>

      <PostForm
        submitLabel="Save Post"
        cancelHref="/posts"
        onSubmit={handleCreate}
      />
    </div>
  );
}
