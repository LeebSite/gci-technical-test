"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusIcon } from "@heroicons/react/24/outline";
import { DeletePostModal } from "@/components/posts/DeletePostModal";
import { Pagination } from "@/components/posts/Pagination";
import { PostList } from "@/components/posts/PostList";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Loading } from "@/components/ui/Loading";
import { Toast, consumeFlashToast } from "@/components/ui/Toast";
import { apiDelete, apiGet, ApiClientError } from "@/lib/api-client";
import type {
    PaginatedPostsResponse,
    PaginationMeta,
    Post,
} from "@/types/post";

// Manage-only view. It reuses the same GET /api/posts endpoint as the
// home feed, then keeps only the logged-in user's posts (is_owner).
// No new backend endpoint is needed, and ownership is still enforced
// by PostPolicy on the server.
export default function MyPostsPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState<5 | 10>(10);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [toastMessage, setToastMessage] = useState<string | null>(() =>
        consumeFlashToast()
    );

    const [postToDelete, setPostToDelete] = useState<Post | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const ownPosts = posts.filter((post) => post.is_owner);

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
    }, [page, perPage, reloadKey]);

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
        setReloadKey((previous) => previous + 1);
    }

    async function handleConfirmDelete() {
        if (!postToDelete) {
            return;
        }

        setIsDeleting(true);
        setDeleteError(null);

        try {
            await apiDelete(`/posts/${postToDelete.id}`);
            const deletedLastItemOnPage = ownPosts.length === 1 && page > 1;

            setPostToDelete(null);
            setToastMessage("Post berhasil dihapus");

            if (deletedLastItemOnPage) {
                setIsLoading(true);
                setPage(page - 1);
            } else {
                setIsLoading(true);
                setReloadKey((previous) => previous + 1);
            }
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

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F2A44] tracking-tight">
                        My Posts
                    </h1>
                    <p className="text-sm text-slate-600 mt-1">
                        {meta
                            ? `${ownPosts.length} postinganmu di halaman ini. Hanya kamu yang bisa mengubah atau menghapusnya.`
                            : "Memuat postinganmu..."}
                    </p>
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
                <Loading label="Loading your posts..." />
            ) : errorMessage ? (
                <ErrorMessage message={errorMessage} onRetry={handleRetry} />
            ) : (
                <>
                    {ownPosts.length === 0 ? (
                        <EmptyState
                            title="Belum ada postinganmu di sini"
                            description="Kamu belum menulis post di halaman ini. Buat post pertamamu, atau cek halaman berikutnya kalau postinganmu ada di sana."
                            actionLabel="Create New Post"
                            actionHref="/posts/new"
                        />
                    ) : (
                        <PostList
                            posts={ownPosts}
                            showManageActions
                            onDelete={(post) => {
                                setDeleteError(null);
                                setPostToDelete(post);
                            }}
                        />
                    )}

                    {meta && (
                        <Pagination
                            meta={meta}
                            perPage={perPage}
                            showRange={false}
                            onPageChange={handlePageChange}
                            onPerPageChange={handlePerPageChange}
                        />
                    )}
                </>
            )}

            <DeletePostModal
                post={postToDelete}
                isDeleting={isDeleting}
                errorMessage={deleteError}
                onCancel={() => setPostToDelete(null)}
                onConfirm={handleConfirmDelete}
            />

            <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
        </div>
    );
}
