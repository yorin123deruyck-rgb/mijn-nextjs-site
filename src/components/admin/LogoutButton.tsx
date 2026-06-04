"use client";

import { SidebarMenuButton } from "@/components/ui/sidebar";
import { Home } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const supabase = createClient();
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <SidebarMenuButton 
      onClick={handleSignOut}
      tooltip="Uitloggen"
      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
    >
      <div className="flex items-center gap-3 cursor-pointer">
        <Home className="h-4 w-4" />
        <span>Publieke Site (Log uit)</span>
      </div>
    </SidebarMenuButton>
  );
}
