import { PostCard } from "@/components/posts/PostCard";
import type { Post } from "@/types/post";

interface PostListProps {
  posts: Post[];
  showManageActions?: boolean;
  onDelete?: (post: Post) => void;
}

export function PostList({
  posts,
  showManageActions = false,
  onDelete,
}: PostListProps) {
  const [featuredPost, ...remainingPosts] = posts;

  if (!featuredPost) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PostCard
        post={featuredPost}
        featured
        showManageActions={showManageActions}
        onDelete={onDelete}
      />

      {remainingPosts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {remainingPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              showManageActions={showManageActions}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
