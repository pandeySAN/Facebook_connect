import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

import Header from "@/components/Header";
import Post from "@/components/Post";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import { UserPlus, UserCheck, X } from "lucide-react";
import { toast } from "sonner";

interface UserProfile {
  id: string;
  name: string;
  bio: string | null;
  profile_photo: string | null;
  contact_info: string | null;
}

interface PostRecord {
  id: string;
  content: string;
  created_at: string;
  profiles: {
    name: string;
    profile_photo: string | null;
  };
}

const Profile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [friendStatus, setFriendStatus] = useState<"accepted" | "pending" | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    bio: "",
    contact_info: "",
  });

  // ----------------------------------
  // INITIAL LOAD
  // ----------------------------------
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;

      if (!session) return navigate("/auth");

      setCurrentUser(session.user);

      await loadProfile();
      await loadPosts();

      if (userId !== session.user.id) {
        await loadFriendship(session.user.id);
      }
    };

    init();
  }, [userId]);

  // ----------------------------------
  // LOAD PROFILE
  // ----------------------------------
  const loadProfile = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("id, name, bio, profile_photo, contact_info")
      .eq("id", userId)
      .single();

    if (data) {
      setProfile(data);
      setEditForm({
        name: data.name || "",
        bio: data.bio || "",
        contact_info: data.contact_info || "",
      });
    }
  };

  // ----------------------------------
  // LOAD POSTS
  // ----------------------------------
  const loadPosts = async () => {
    const { data } = await supabase
      .from("posts")
      .select(`
        id,
        content,
        created_at,
        profiles:user_id (name, profile_photo)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (data) setPosts(data as PostRecord[]);
  };

  // ----------------------------------
  // FRIENDSHIP STATUS
  // ----------------------------------
  const loadFriendship = async (currentId: string) => {
    const { data } = await supabase
      .from("friends")
      .select("id, user_id, friend_id, status")
      .or(`and(user_id.eq.${currentId},friend_id.eq.${userId}),and(user_id.eq.${userId},friend_id.eq.${currentId})`)
      .maybeSingle();

    if (data) setFriendStatus(data.status as "accepted" | "pending");
  };

  // ----------------------------------
  // SEND FRIEND REQUEST
  // ----------------------------------
  const sendFriendRequest = async () => {
    if (!currentUser) return;

    const { error } = await supabase.from("friends").insert({
      user_id: currentUser.id,
      friend_id: userId,
      status: "pending",
    });

    if (!error) {
      toast.success("Request sent");
      setFriendStatus("pending");
    }
  };

  // ----------------------------------
  // UPDATE PROFILE (SELF)
  // ----------------------------------
  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase
      .from("profiles")
      .update(editForm)
      .eq("id", userId);

    if (!error) {
      toast.success("Profile updated");
      setIsEditing(false);
      loadProfile();
    } else {
      toast.error("Update failed");
    }
  };

  // ----------------------------------
  // LOADING SCREEN
  // ----------------------------------
  if (!profile || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-b-transparent" />
      </div>
    );
  }

  const isOwnProfile = currentUser.id === userId;

  // ----------------------------------
  // MAIN UI
  // ----------------------------------
  return (
    <div className="min-h-screen bg-background">
      <Header userId={currentUser.id} />

      <main className="container mx-auto max-w-4xl py-6 px-4">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              {/* LEFT: Avatar + Info */}
              <div className="flex items-center gap-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profile.profile_photo || ""} />
                  <AvatarFallback className="text-2xl">
                    {profile.name?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <CardTitle className="text-2xl">{profile.name}</CardTitle>

                  {profile.bio && (
                    <p className="text-muted-foreground mt-1">{profile.bio}</p>
                  )}

                  {profile.contact_info && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {profile.contact_info}
                    </p>
                  )}
                </div>
              </div>

              {/* RIGHT: Action Buttons */}
              {!isOwnProfile && (
                <div>
                  {friendStatus === "accepted" ? (
                    <Button disabled>
                      <UserCheck className="h-4 w-4 mr-2" />
                      Friends
                    </Button>
                  ) : friendStatus === "pending" ? (
                    <Button disabled>
                      <X className="h-4 w-4 mr-2" />
                      Pending
                    </Button>
                  ) : (
                    <Button onClick={sendFriendRequest}>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Friend
                    </Button>
                  )}
                </div>
              )}

              {isOwnProfile && !isEditing && (
                <Button onClick={() => setIsEditing(true)}>Edit</Button>
              )}
            </div>
          </CardHeader>

          {/* EDIT FORM */}
          {isOwnProfile && isEditing && (
            <CardContent>
              <form onSubmit={updateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={editForm.bio}
                    onChange={(e) =>
                      setEditForm({ ...editForm, bio: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Info</Label>
                  <Input
                    id="contact"
                    value={editForm.contact_info}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        contact_info: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit">Save</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          )}
        </Card>

        {/* POSTS */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Posts</h2>

          {posts.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No posts yet
              </CardContent>
            </Card>
          ) : (
            posts.map((p) => (
              <Post
                key={p.id}
                post={p}
                currentUserId={currentUser.id}
                onDelete={loadPosts}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Profile;
