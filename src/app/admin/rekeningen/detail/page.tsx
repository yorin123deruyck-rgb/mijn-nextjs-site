"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Wallet, Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { UserAccount, Transaction } from "@/app/lib/data-types";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

function RekeningDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<UserAccount | null>(null);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
          router.push("/login");
          return;
        }

        const users = await DataService.getUsers();
        const currentUserProfile = users.find(u => u.id === authUser.id);
        
        const isAdmin = currentUserProfile?.roles.includes('Groepsleider') || currentUserProfile?.roles.includes('Financien');
        const isSelf = authUser.id === id;

        // Beveiliging: als je geen admin bent en niet jezelf bekijkt, word je teruggestuurd
        if (!isAdmin && !isSelf) {
          router.push("/admin/rekeningen");
          return;
        }

        const foundUser = users.find(u => u.id === id);
        if (!foundUser) {
          router.push("/admin/rekeningen");
          return;
        }

        setUser(foundUser);
        const transactions = await DataService.getTransactions();
        setAllTransactions(transactions || []);
      } catch (err) {
        console.error("Fout bij laden details:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, router, supabase.auth]);

  const userHistory = useMemo(() => {
    if (!user || !Array.isArray(allTransactions)) return [];

    return allTransactions
      .map(t => {
        const amount = Math.abs(t.amount);
        const assignedTo = Array.isArray(t.assignedto) ? t.assignedto : [];
        const assignedCount = assignedTo.length;
        const isAssigned = assignedTo.includes(user.name);
        const isCreator = t.createdby === user.email || t.createdby === user.name;
        
        let impact = 0;
        let reason = "";

        // 1. Impact voor wie het bedrag privé heeft betaald of ontvangen (Creator)
        if (isCreator && !t.ispaidviabank) {
          if (t.type === 'uitgave' || t.type === 'kosten_leiding') {
            impact += amount;
            reason = "Voorgeschoten (Privé)";
          } else if (t.type === 'inkomst' || t.type === 'teruggave_leiding') {
            impact -= amount;
            reason = "Ontvangen (Privé)";
          }
        }

        // 2. Impact voor wie deel uitmaakt van de groepskosten (Assigned)
        if (isAssigned) {
          const share = assignedCount > 0 ? amount / assignedCount : 0;
          if (t.type === 'kosten_leiding') {
            impact -= share;
            const shareReason = "Jouw aandeel in kosten";
            reason = reason ? `${reason} + ${shareReason}` : shareReason;
          } else if (t.type === 'teruggave_leiding') {
            impact += share;
            const shareReason = "Jouw aandeel in teruggave";
            reason = reason ? `${reason} + ${shareReason}` : shareReason;
          }
        }

        return { ...t, impact, reason };
      })
      .filter(t => t.impact !== 0);
  }, [user, allTransactions]);

  const totalBalance = useMemo(() => userHistory.reduce((acc, curr) => acc + curr.impact, 0), [userHistory]);

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-primary" /><p className="mt-4 text-muted-foreground">Transacties ophalen...</p></div>;
  if (!user) return null;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild><Link href="/admin/rekeningen"><ArrowLeft className="h-4 w-4" /></Link></Button>
        <div>
          <h1 className="text-3xl font-bold font-headline">{user.name}</h1>
          <p className="text-muted-foreground text-sm">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/10">
          <CardHeader><CardTitle className="text-xs uppercase text-muted-foreground font-bold tracking-wider">Persoonlijke Balans</CardTitle></CardHeader>
          <CardContent>
            <div className={`text-4xl font-bold ${totalBalance > 0 ? 'text-green-600' : totalBalance < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
              € {totalBalance.toFixed(2)}
            </div>
            <div className="mt-4">
              {totalBalance > 0 ? (
                <p className="text-xs text-green-700 flex items-center gap-2">
                  <ArrowUpCircle className="h-4 w-4" /> De scouts moeten dit bedrag aan jou terugbetalen.
                </p>
              ) : totalBalance < 0 ? (
                <p className="text-xs text-destructive flex items-center gap-2">
                  <ArrowDownCircle className="h-4 w-4" /> Jij moet dit bedrag nog afrekenen met de scouts.
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">Alle rekeningen zijn momenteel effen.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" /> Transactiegeschiedenis
          </CardTitle>
          <CardDescription>Gefilterd op transacties die jouw balans beïnvloeden.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Datum</TableHead>
                <TableHead>Beschrijving & Reden</TableHead>
                <TableHead className="text-right">Impact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userHistory.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="text-xs font-mono text-muted-foreground">{t.date}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{t.description}</span>
                      <span className="text-[10px] text-muted-foreground italic">{t.reason}</span>
                    </div>
                  </TableCell>
                  <TableCell className={`text-right font-bold ${t.impact > 0 ? 'text-green-600' : 'text-destructive'}`}>
                    {t.impact > 0 ? '+' : ''} € {t.impact.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
              {userHistory.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-20 text-muted-foreground italic">
                    Geen relevante transacties gevonden.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminRekeningDetailPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>}>
      <RekeningDetailContent />
    </Suspense>
  );
}
