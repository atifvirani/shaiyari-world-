
export interface Profile {
  id: string;
  username: string | null;
  avatar_url: string | null;
}

export interface Shayari {
  id: string;
  user_id: string;
  content: string;
  likes_count: number;
  created_at: string;
  profiles: Profile;
  user_has_liked?: boolean;
}

export interface Like {
  user_id: string;
  shayari_id: string;
}
