export interface UserPublic {
  id: string;
  name: string;
  username: string;
  email?: string;
  bio: string;
  avatar_color: string;
  created_at: string;
}

export interface AuthorSummary extends UserPublic {
  post_count: number;
  comment_count: number;
}

export interface CategorySummary {
  name: string;
  description: string;
  count: number;
}

export interface PostSummary {
  id: string;
  author_id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  cover_theme: string;
  published: boolean;
  created_at: string;
  updated_at: string;
  reading_time_minutes: number;
  comment_count: number;
  author: {
    id: string;
    name: string;
    username: string;
    avatar_color: string;
  };
}

export interface PostDetail extends PostSummary {
  content: string;
  author: UserPublic;
}

export interface CommentItem {
  id: string;
  post_id: string;
  author_id: string;
  parent_id: string | null;
  body: string;
  created_at: string;
  updated_at: string;
  author: {
    id: string;
    name: string;
    username: string;
    avatar_color: string;
  };
  replies?: CommentItem[];
}
