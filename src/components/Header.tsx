import { Link, useNavigate } from "react-router-dom";
import { Home, User, Users, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface HeaderProps {
  userId?: string;
}

/**
 * Simple top navigation bar for authenticated users.
 */
const Header = ({ userId }: HeaderProps) => {
  const navigate = useNavigate();

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Unable to sign out");
      return;
    }
    toast.success("Signed out");
    navigate("/auth");
  };

  const navItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: `/profile/${userId}`, icon: User, label: "Profile" },
    { to: "/friends", icon: Users, label: "Friends" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="text-2xl font-bold text-primary">
          Connect
        </Link>

        {userId && (
          <nav className="flex items-center gap-2">
            {navItems.map(({ to, icon: Icon, label }) => (
              <Button
                key={to}
                variant="ghost"
                size="icon"
                asChild
                aria-label={label}
              >
                <Link to={to}>
                  <Icon className="h-5 w-5" />
                </Link>
              </Button>
            ))}

            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={signOut}
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
