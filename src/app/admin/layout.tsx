"use client";

import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { LayoutDashboard, Newspaper, Calendar, FileText, Settings, Wallet, PlusCircle, Users2, Beer, Tag, Ticket, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/admin/LogoutButton";
import ChangePasswordButton from "@/components/admin/ChangePasswordButton";
import PersonalFinanceBalance from "@/components/admin/PersonalFinanceBalance";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { DataService } from "@/app/lib/data-service";
import { UserAccount } from "@/app/lib/data-types";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }
      
      setUser(session.user);
      
      // Haal profiel op voor rol-controle
      try {
        const users = await DataService.getUsers();
        const userProfile = users.find(u => u.id === session.user.id);
        setProfile(userProfile || null);
      } catch (e) {
        console.error("Fout bij laden profiel:", e);
      }
      
      setLoading(false);
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push("/login");
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [router, supabase.auth]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  // Controleer rechten
  const roles = profile?.roles || [];
  const isAdmin = roles.includes('Groepsleider') || roles.includes('Financien');

  const allMenuItems = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/admin", restricted: false },
    { title: "Nieuws", icon: Newspaper, url: "/admin/nieuws", restricted: false },
    { title: "Kalender", icon: Calendar, url: "/admin/kalender", restricted: false },
    { title: "Documenten", icon: FileText, url: "/admin/documenten", restricted: true },
    { title: "Financiën Overzicht", icon: Wallet, url: "/admin/financien/overzicht", restricted: true },
    { title: "Transactie Toevoegen", icon: PlusCircle, url: "/admin/financien", restricted: false },
    { title: "Categorieën", icon: Tag, url: "/admin/financien/categorieen", restricted: true },
    { title: "Rekeningen", icon: Users2, url: "/admin/rekeningen", restricted: false },
    { title: "Bakken", icon: Beer, url: "/admin/bakken", restricted: true },
    { title: "Stickers", icon: Ticket, url: "/admin/stickers", restricted: true },
    { title: "Instellingen", icon: Settings, url: "/admin/instellingen", restricted: true },
  ];

  // Filter de items voor de zijbalk
  const visibleMenuItems = allMenuItems.filter(item => !item.restricted || isAdmin);

  // Controleer of de huidige route verboden is
  const isCurrentPathRestricted = allMenuItems.some(item => 
    pathname.startsWith(item.url) && item.restricted && !isAdmin
  );

  const displayEmail = user.email || "leiding@scoutsheule.be";

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="p-4 md:p-6">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="font-headline font-bold text-lg md:text-xl text-primary truncate">Scouts Heule</span>
              <span className="text-[9px] md:text-[10px] text-muted-foreground uppercase tracking-[0.2em]">Portaal</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-2 md:px-4">
          <SidebarMenu>
            {visibleMenuItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton 
                  asChild 
                  isActive={pathname === item.url || (item.url !== '/admin' && pathname.startsWith(item.url))} 
                  tooltip={item.title}
                >
                  <Link href={item.url} className="flex items-center gap-3">
                    <item.icon className="h-4 w-4" />
                    <span className="font-medium">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>

          <div className="mt-auto pb-4 pt-4 border-t border-dashed">
            <PersonalFinanceBalance />
            <SidebarMenu>
              <SidebarMenuItem>
                <ChangePasswordButton />
              </SidebarMenuItem>
              <SidebarMenuItem>
                <LogoutButton />
              </SidebarMenuItem>
            </SidebarMenu>
          </div>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background/50 backdrop-blur sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex-1 overflow-hidden">
             <h2 className="font-bold text-base md:text-lg px-2 text-foreground/80 truncate">Beheer Portaal</h2>
          </div>
          <div className="text-[10px] md:text-xs text-muted-foreground hidden lg:block whitespace-nowrap">
            {profile ? `${profile.name} (${roles.join(', ')})` : displayEmail}
          </div>
        </header>
        <div className="p-4 md:p-8 overflow-x-hidden">
          {isCurrentPathRestricted ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
              <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center text-destructive">
                <ShieldAlert size={40} />
              </div>
              <h1 className="text-3xl font-bold font-headline">Toegang Geweigerd</h1>
              <p className="text-muted-foreground max-w-md">
                Je hebt onvoldoende rechten om deze pagina te bekijken. 
                Enkel de Groepsleiding en Financiën hebben hier toegang toe.
              </p>
              <Button asChild className="mt-4" variant="outline">
                <Link href="/admin">Terug naar Dashboard</Link>
              </Button>
            </div>
          ) : (
            children
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
