import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ThumbsUp, MessageCircle, Trash2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface ProfileInfo {
  name: string;
  profile_photo: string | null;
}

interface CommentRecord {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles: ProfileInfo;
}

interface LikeRecord {
  id: string;
  user_id: string;
  post_id: string;
}

interface PostProps {
  post: {
    id: string;
    content: string;
    created_at: string;
    user_id: string;
    profiles: ProfileInfo;
  };
  currentUserId: string;
  onDelete?: () => void;
}

const Post = ({ post, currentUserId, onDelete }: PostProps) => {
  const [likes, setLikes] = useState<LikeRecord[]>([]);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [savingComment, setSavingComment] = useState(false);

  // -------------------------------------------
  // LOAD POST DATA (likes + comments)
  // -------------------------------------------
  useEffect(() => {
    loadLikes();
    loadComments();
  }, [post.id]);

  const loadLikes = async () => {
    const { data } = await supabase
      .from("likes")
      .select("*")
      .eq("post_id", post.id);

    if (data) setLikes(data as LikeRecord[]);
  };

  const loadComments = async () => {
    const { data } = await supabase
      .from("comments")
      .select(
        `
        id,
        content,
        created_at,
        user_id,
        profiles:user_id (name, profile_photo)
      `
      )
      .eq("post_id", post.id)
      .order("created_at", { ascending: true });

    if (data) setComments(data as CommentRecord[]);
  };

  // -------------------------------------------
  // LIKE / UNLIKE
  // -------------------------------------------
  const isLiked = likes.some((l) => l.user_id === currentUserId);

  const toggleLike = async () => {
    const existing = likes.find((l) => l.user_id === currentUserId);

    if (existing) {
      await supabase.from("likes").delete().eq("id", existing.id);
    } else {
      await supabase.from("likes").insert({
        post_id: post.id,
        user_id: currentUserId,
      });
    }

    loadLikes();
  };

  // -------------------------------------------
  // COMMENT
  // -------------------------------------------
  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content) return;

    setSavingComment(true);

    const { error } = await supabase.from("comments").insert({
      content,
      post_id: post.id,
      user_id: currentUserId,
    });

    if (!error) {
      setNewComment("");
      loadComments();
    }

    setSavingComment(false);
  };

  // -------------------------------------------
  // DELETE POST
  // -------------------------------------------
  const removePost = async () => {
    const ok = window.confirm("Delete this post?");
    if (!ok) return;

    const { error } = await supabase.from("posts").delete().eq("id", post.id);

    if (error) {
      toast.error("Unable to delete post");
    } else {
      toast.success("Post deleted");
      onDelete?.();
    }
  };

  const canDelete = post.user_id === currentUserId;

  // -------------------------------------------
  // UI
  // -------------------------------------------
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={post.profiles?.profile_photo || ""} />
              <AvatarFallback>
                {post.profiles?.name?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div>
              <p className="font-semibold">{post.profiles?.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>

          {canDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={removePost}
              className="text-muted-foreground"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="whitespace-pre-wrap">{post.content}</p>

        {/* ACTION BAR */}
        <div className="flex items-center gap-4 border-t pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLike}
            className={isLiked ? "text-primary" : ""}
          >
            <ThumbsUp className="h-4 w-4 mr-2" />
            {likes.length || ""}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments((v) => !v)}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            {comments.length || ""}
          </Button>
        </div>

        {/* COMMENTS */}
        {showComments && (
          <div className="space-y-4 border-t pt-4">
            {comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={c.profiles?.profile_photo || ""} />
                  <AvatarFallback>
                    {c.profiles?.name?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 bg-muted rounded-lg p-3">
                  <p className="font-semibold text-sm">{c.profiles?.name}</p>
                  <p className="text-sm mt-1">{c.content}</p>
                </div>
              </div>
            ))}

            {/* COMMENT INPUT */}
            <form onSubmit={submitComment} className="flex gap-2">
              <Textarea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[60px]"
              />
              <Button
                type="submit"
                disabled={savingComment || !newComment.trim()}
              >
                Post
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Post;
