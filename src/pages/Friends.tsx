import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Check, X } from "lucide-react";
import { toast } from "sonner";

interface FriendRequest {
  id: string;
  user_id: string;
  friend_id: string;
  profiles: {
    id: string;
    name: string;
    profile_photo: string | null;
  };
}

interface Friend {
  id: string; // friend user_id
  name: string;
  profile_photo: string | null;
  friendshipId: string; // row ID in `friends` table
}

const Friends = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<any>(null);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  // -----------------------------
  // AUTH CHECK
  // -----------------------------
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;

      if (!session) return navigate("/auth");

      setUser(session.user);
      loadFriendRequests(session.user.id);
      loadFriends(session.user.id);
      setLoading(false);
    };

    init();
  }, []);

  // -----------------------------
  // LOAD FRIEND REQUESTS
  // -----------------------------
  const loadFriendRequests = async (userId: string) => {
    const { data } = await supabase
      .from("friends")
      .select(
        `
        id,
        user_id,
        friend_id,
        profiles:user_id (id, name, profile_photo)
      `
      )
      .eq("friend_id", userId)
      .eq("status", "pending");

    if (data) setRequests(data as FriendRequest[]);
  };

  // -----------------------------
  // LOAD ACCEPTED FRIENDS
  // -----------------------------
  const loadFriends = async (userId: string) => {
    // Sent requests (user → friend)
    const { data: sent } = await supabase
      .from("friends")
      .select(
        `
        id,
        friend_id,
        profiles!friends_friend_id_fkey (id, name, profile_photo)
      `
      )
      .eq("user_id", userId)
      .eq("status", "accepted");

    // Received requests (friend → user)
    const { data: received } = await supabase
      .from("friends")
      .select(
        `
        id,
        user_id,
        profiles!friends_user_id_fkey (id, name, profile_photo)
      `
      )
      .eq("friend_id", userId)
      .eq("status", "accepted");

    const combined: Friend[] = [];

    sent?.forEach((row: any) => {
      if (row.profiles) {
        combined.push({
          id: row.profiles.id,
          name: row.profiles.name,
          profile_photo: row.profiles.profile_photo,
          friendshipId: row.id,
        });
      }
    });

    received?.forEach((row: any) => {
      if (row.profiles) {
        combined.push({
          id: row.profiles.id,
          name: row.profiles.name,
          profile_photo: row.profiles.profile_photo,
          friendshipId: row.id,
        });
      }
    });

    setFriends(combined);
  };

  // -----------------------------
  // ACTIONS
  // -----------------------------
  const acceptRequest = async (id: string) => {
    const { error } = await supabase
      .from("friends")
      .update({ status: "accepted" })
      .eq("id", id);

    if (!error && user) {
      toast.success("Friend request accepted");
      loadFriendRequests(user.id);
      loadFriends(user.id);
    }
  };

  const rejectRequest = async (id: string) => {
    const { error } = await supabase.from("friends").delete().eq("id", id);

    if (!error && user) {
      toast.success("Request rejected");
      loadFriendRequests(user.id);
    }
  };

  const removeFriend = async (friendshipId: string) => {
    if (!confirm("Remove this friend?")) return;

    const { error } = await supabase
      .from("friends")
      .delete()
      .eq("id", friendshipId);

    if (!error && user) {
      toast.success("Friend removed");
      loadFriends(user.id);
    }
  };

  // -----------------------------
  // LOADING SCREEN
  // -----------------------------
  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-b-transparent" />
      </div>
    );
  }

  // -----------------------------
  // MAIN UI
  // -----------------------------
  return (
    <div className="min-h-screen bg-background">
      <Header userId={user.id} />

      <main className="container mx-auto max-w-4xl py-6 px-4">
        <Tabs defaultValue="friends" className="space-y-4">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="friends">Friends ({friends.length})</TabsTrigger>
            <TabsTrigger value="requests">Requests ({requests.length})</TabsTrigger>
          </TabsList>

          {/* FRIENDS LIST */}
          <TabsContent value="friends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Friends</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {friends.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    You haven’t added any friends yet.
                  </p>
                ) : (
                  friends.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between"
                    >
                      <Link
                        to={`/profile/${f.id}`}
                        className="flex items-center gap-3 hover:opacity-80"
                      >
                        <Avatar>
                          <AvatarImage src={f.profile_photo || ""} />
                          <AvatarFallback>
                            {f.name?.[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <p className="font-medium">{f.name}</p>
                      </Link>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeFriend(f.friendshipId)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* REQUESTS LIST */}
          <TabsContent value="requests" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Friend Requests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {requests.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">
                    No pending requests.
                  </p>
                ) : (
                  requests.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={r.profiles?.profile_photo || ""} />
                          <AvatarFallback>
                            {r.profiles?.name?.[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <p className="font-medium">{r.profiles?.name}</p>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => acceptRequest(r.id)}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rejectRequest(r.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Friends;
