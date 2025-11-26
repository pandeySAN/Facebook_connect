import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

import Header from "@/components/Header";
import CreatePost from "@/components/CreatePost";
import Post from "@/components/Post";

interface Profile {
  id: string;
  name: string;
  profile_photo: string | null;
}

interface PostRecord {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: {
    name: string;
    profile_photo: string | null;
  };
}

const Feed = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // --------------------------
  // SESSION + USER CHECK
  // --------------------------
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;

      if (!session) {
        navigate("/auth");
        return;
      }

      setUser(session.user);
      loadProfile(session.user.id);
      loadPosts();
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) return navigate("/auth");
        setUser(session.user);
        loadProfile(session.user.id);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // --------------------------
  // LOAD USER PROFILE
  // --------------------------
  const loadProfile = async (id: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, profile_photo")
      .eq("id", id)
      .single();

    if (!error && data) setProfile(data);
  };

  // --------------------------
  // LOAD FEED POSTS
  // --------------------------
  const loadPosts = async () => {
    setLoading(true);

    const { data } = await supabase
      .from("posts")
      .select(
        `
        id,
        content,
        user_id,
        created_at,
        profiles:user_id(name, profile_photo)
      `
      )
      .order("created_at", { ascending: false });

    if (data) setPosts(data as PostRecord[]);
    setLoading(false);
  };

  // --------------------------
  // LOADING UI
  // --------------------------
  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-b-transparent" />
      </div>
    );
  }

  // --------------------------
  // MAIN FEED UI
  // --------------------------
  return (
    <div className="min-h-screen bg-background">
      <Header userId={user.id} />

      <main className="container mx-auto max-w-2xl py-6 px-4 space-y-4">
        <CreatePost
          userId={user.id}
          userName={profile.name}
          userPhoto={profile.profile_photo}
          onPostCreated={loadPosts}
        />

        {loading ? (
          <div className="text-center py-6 text-muted-foreground">
            Loading posts…
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            Nothing here yet. Start your first post!
          </div>
        ) : (
          posts.map((p) => (
            <Post
              key={p.id}
              post={p}
              currentUserId={user.id}
              onDelete={loadPosts}
            />
          ))
        )}
      </main>
    </div>
  );
};

export default Feed;
