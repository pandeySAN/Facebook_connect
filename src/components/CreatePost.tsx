import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CreatePostProps {
  userId: string;
  userName: string;
  userPhoto?: string | null;
  onPostCreated: () => void;
}

/**
 * Composer for creating a new post.
 */
const CreatePost = ({ userId, userName, userPhoto, onPostCreated }: CreatePostProps) => {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const initials = userName?.charAt(0)?.toUpperCase();

  const submitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;

    setSubmitting(true);

    const { error } = await supabase.from("posts").insert({
      user_id: userId,
      content: text,
    });

    setSubmitting(false);

    if (error) {
      toast.error("Could not create post");
      return;
    }

    setContent("");
    toast.success("Post published");
    onPostCreated();
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={submitPost} className="space-y-4">
          <div className="flex gap-3">
            <Avatar>
              <AvatarImage src={userPhoto || ""} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>

            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share something..."
              className="min-h-[80px] resize-none"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitting || !content.trim()}
          >
            {submitting ? "Posting…" : "Post"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreatePost;
