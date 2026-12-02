export interface PostAuthor {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  author: PostAuthor;
  is_owner: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginatedPostsResponse {
  data: Post[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export interface PostDetailResponse {
  data: Post;
}

export interface PostMutationResponse {
  message: string;
  data: Post;
}

export interface DeletePostResponse {
  message: string;
}

export interface PostPayload {
  title: string;
  content: string;
}
