export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Typed representation of the public Supabase schema.
 * Keep this in sync with your database structure.
 */
export type Database = {
  public: {
    Tables: {
      comments: {
        Row: {
          content: string;
          created_at: string | null;
          id: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          content: string;
          created_at?: string | null;
          id?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string | null;
          id?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      friends: {
        Row: {
          created_at: string | null;
          friend_id: string;
          id: string;
          status: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          friend_id: string;
          id?: string;
          status: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          friend_id?: string;
          id?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      likes: {
        Row: {
          created_at: string | null;
          id: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      posts: {
        Row: {
          content: string;
          created_at: string | null;
          id: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          content: string;
          created_at?: string | null;
          id?: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string | null;
          id?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          bio: string | null;
          contact_info: string | null;
          created_at: string | null;
          id: string;
          is_private: boolean | null;
          name: string;
          profile_photo: string | null;
          updated_at: string | null;
        };
        Insert: {
          bio?: string | null;
          contact_info?: string | null;
          created_at?: string | null;
          id: string;
          is_private?: boolean | null;
          name: string;
          profile_photo?: string | null;
          updated_at?: string | null;
        };
        Update: {
          bio?: string | null;
          contact_info?: string | null;
          created_at?: string | null;
          id?: string;
          is_private?: boolean | null;
          name?: string;
          profile_photo?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Convenience helpers for typed access

type PublicSchema = Database["public"];

export type Tables<
  TName extends keyof (PublicSchema["Tables"] & PublicSchema["Views"])
> = (PublicSchema["Tables"] & PublicSchema["Views"])[TName] extends {
  Row: infer R;
}
  ? R
  : never;

export type TablesInsert<
  TName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TName] extends {
  Insert: infer I;
}
  ? I
  : never;

export type TablesUpdate<
  TName extends keyof PublicSchema["Tables"]
> = PublicSchema["Tables"][TName] extends {
  Update: infer U;
}
  ? U
  : never;

export type Enums<TName extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][TName];

export type CompositeTypes<
  TName extends keyof PublicSchema["CompositeTypes"]
> = PublicSchema["CompositeTypes"][TName];
