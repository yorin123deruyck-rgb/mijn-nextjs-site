"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Newspaper, Calendar, FileText, Loader2, PlusCircle, Users2, Beer, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { DataService } from "@/app/lib/data-service";
import { UserAccount } from "@/app/lib/data-types";
import { useToast } from "@/hooks/use-toast";
import { createClient } from "@/utils/supabase/client";

export default function AdminDashboard() {
  const { toast } = useToast();
  const supabase = createClient();
  const [counts, setCounts] = useState({ news: 0, events: 0, docs: 0 });
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isProcessingBak, setIsProcessingBak] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [news, events, docs, users] = await Promise.all([
        DataService.getArticles(),
        DataService.getEvents(),
        DataService.getDocuments(),
        DataService.getUsers()
      ]);
      
      setCounts({
        news: news.length,
        events: events.length,
        docs: docs.length
      });

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const profile = users.find(u => u.id === user.id);
        if (profile) {
          setCurrentUser(profile);
        }
      }
      setIsLoadingUser(false);
    };

    fetchData();
  }, [supabase.auth]);

  const handleBakGezet = async () => {
    if (!currentUser || (currentUser.cratecount || 0) <= 0) return;
    
    setIsProcessingBak(true);
    const newCrateCount = Math.max(0, (currentUser.cratecount || 0) - 1);
    const newCratesSet = (currentUser.cratesset || 0) + 1;
    
    try {
      await DataService.updateUser(currentUser.id, { 
        cratecount: newCrateCount,
        cratesset: newCratesSet 
      });

      setCurrentUser({ ...currentUser, cratecount: newCrateCount, cratesset: newCratesSet });
      
      toast({
        title: "Bak geregistreerd!",
        description: `Je hebt een bak afgeleverd. Je moet er nu nog ${newCrateCount} zetten.`,
      });

      // Update sidebar immediately
      window.dispatchEvent(new Event('finance-update'));
    } catch (e) {
      toast({ title: "Fout bij opslaan", variant: "destructive" });
    } finally {
      setIsProcessingBak(false);
    }
  };

  const stats = [
    { label: "Nieuwsberichten", value: counts.news.toString(), icon: Newspaper, color: "text-blue-500" },
    { label: "Geplande Events", value: counts.events.toString(), icon: Calendar, color: "text-green-500" },
    { label: "Documenten", value: counts.docs.toString(), icon: FileText, color: "text-orange-500" },
  ];

  const hasCrateDebt = (currentUser?.cratecount || 0) > 0;

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold font-headline">Welkom terug, {currentUser?.name.split(' ')[0] || 'Leiding'}!</h1>
        <p className="text-muted-foreground">Hier kun je de website van Scouts Heule beheren.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Snelkoppelingen</CardTitle>
            <CardDescription>Directe acties voor veelvoorkomende taken.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button asChild className="w-full justify-start h-16 bg-primary hover:bg-primary/90 rounded-xl">
              <Link href="/admin/nieuws/nieuw">
                <Newspaper className="mr-3 h-5 w-5" />
                <span className="font-bold">Nieuw bericht</span>
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full justify-start h-16 border-primary/20 text-primary hover:bg-primary/5 rounded-xl">
              <Link href="/admin/kalender">
                <Calendar className="mr-3 h-5 w-5" />
                <span className="font-bold">Kalender</span>
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full justify-start h-16 border-primary/20 text-primary hover:bg-primary/5 rounded-xl">
              <Link href="/admin/financien">
                <PlusCircle className="mr-3 h-5 w-5" />
                <span className="font-bold">Transactie</span>
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full justify-start h-16 border-primary/20 text-primary hover:bg-primary/5 rounded-xl">
              <Link href="/admin/rekeningen">
                <Users2 className="mr-3 h-5 w-5" />
                <span className="font-bold">Rekeningen</span>
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className={`border-orange-200 shadow-sm overflow-hidden border-dashed ${!hasCrateDebt ? 'opacity-60 bg-muted/5' : 'bg-orange-50/40'}`}>
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${hasCrateDebt ? 'bg-orange-100' : 'bg-muted'}`}>
                  <Beer className={`h-6 w-6 ${hasCrateDebt ? 'text-orange-600' : 'text-muted-foreground'}`} />
                </div>
                <div>
                  <h3 className={`font-bold ${hasCrateDebt ? 'text-orange-900' : 'text-muted-foreground'}`}>Bak bier getrakteerd?</h3>
                  <p className="text-xs text-muted-foreground">
                    {hasCrateDebt 
                      ? `Je moet momenteel nog ${currentUser?.cratecount} bakken zetten.` 
                      : "Je hebt momenteel geen openstaande bakken."}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="hidden md:block text-right">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground">Totaal gezet</p>
                  <p className={`font-bold ${hasCrateDebt ? 'text-orange-900' : 'text-muted-foreground'}`}>{currentUser?.cratesset || 0} bakken</p>
                </div>
                <Button 
                  onClick={handleBakGezet} 
                  disabled={isLoadingUser || isProcessingBak || !currentUser || !hasCrateDebt}
                  className={`flex-1 sm:flex-none h-12 px-8 font-bold rounded-full shadow-lg transition-all active:scale-95 ${
                    hasCrateDebt 
                    ? 'bg-orange-600 hover:bg-orange-700 text-white' 
                    : 'bg-muted text-muted-foreground cursor-not-allowed shadow-none'
                  }`}
                >
                  {isProcessingBak ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-5 w-5" />
                      Bak Gezet 🍻
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
