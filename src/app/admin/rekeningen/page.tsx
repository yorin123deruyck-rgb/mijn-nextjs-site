"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users2, ArrowRight, Download, Loader2 } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { UserAccount, Transaction } from "@/app/lib/data-types";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function AdminRekeningenPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const [uData, tData] = await Promise.all([
          DataService.getUsers(),
          DataService.getTransactions()
        ]);
        
        setUsers(uData || []);
        setTransactions(tData || []);
        
        if (authUser) {
          const profile = uData.find(u => u.id === authUser.id);
          setCurrentUser(profile || null);
        }
      } catch (err) {
        console.error("Fout bij laden rekeningen:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const userBalances = useMemo(() => {
    if (!Array.isArray(users) || !currentUser) return [];
    
    const isAdmin = currentUser.roles.includes('Groepsleider') || currentUser.roles.includes('Financien');
    
    // Filter de lijst: admin ziet iedereen, gewone leiding enkel zichzelf
    const listToProcess = isAdmin ? users : users.filter(u => u.id === currentUser.id);
    
    return listToProcess.map(user => {
      let balance = 0;
      const userName = user.name;
      const userEmail = user.email;

      transactions.forEach(t => {
        const amount = Math.abs(t.amount);
        const assignedTo = Array.isArray(t.assignedto) ? t.assignedto : [];
        const assignedCount = assignedTo.length;
        const isAssigned = assignedTo.includes(userName);
        const isCreator = t.createdby === userEmail || t.createdby === userName;

        // 1. Impact voor de persoon die het bedrag privé heeft voorgeschoten of ontvangen
        if (isCreator && !t.ispaidviabank) {
          if (t.type === 'uitgave' || t.type === 'kosten_leiding') {
            balance += amount; // Geld voorgeschoten, krijgt het terug (+)
          } else if (t.type === 'inkomst' || t.type === 'teruggave_leiding') {
            balance -= amount; // Geld ontvangen, moet het afgeven (-)
          }
        }

        // 2. Impact voor de personen aan wie de kosten zijn toegewezen (verdeelsleutel)
        if (isAssigned) {
          const share = assignedCount > 0 ? amount / assignedCount : 0;
          if (t.type === 'kosten_leiding') {
            balance -= share; // Aandeel in de kosten schuld (-)
          } else if (t.type === 'teruggave_leiding') {
            balance += share; // Aandeel in de terugbetaling (+)
          }
        }
      });

      return { ...user, balance };
    });
  }, [users, transactions, currentUser]);

  const totals = useMemo(() => {
    const toReceive = userBalances.filter(u => u.balance > 0).reduce((acc, curr) => acc + curr.balance, 0);
    const toPay = Math.abs(userBalances.filter(u => u.balance < 0).reduce((acc, curr) => acc + curr.balance, 0));
    return { toReceive, toPay };
  }, [userBalances]);

  const handleExportCSV = () => {
    if (userBalances.length === 0) return;
    const data = userBalances.map(u => ({
      Naam: u.name,
      Email: u.email,
      Balans: u.balance.toFixed(2),
      Status: u.balance > 0 ? 'Te ontvangen' : u.balance < 0 ? 'Verschuldigd' : 'Effen'
    }));
    const headers = Object.keys(data[0]);
    // Gebruik puntkomma voor betere Excel compatibiliteit in BE/NL
    const csvContent = [
      headers.join(';'), 
      ...data.map(row => headers.map(header => JSON.stringify(row[header as keyof typeof row])).join(';'))
    ].join('\n');

    // Voeg UTF-8 BOM toe zodat Excel speciale karakters zoals € herkent
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `balans-leiding.csv`;
    link.click();
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /><p className="mt-4 text-muted-foreground">Balansen berekenen...</p></div>;

  const isAdmin = currentUser?.roles.includes('Groepsleider') || currentUser?.roles.includes('Financien');

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold font-headline text-foreground">Rekeningen Leiding</h1>
          <p className="text-muted-foreground text-sm">
            {isAdmin 
              ? "Overzicht van wie nog geld krijgt van de scouts of nog moet afrekenen." 
              : "Overzicht van jouw persoonlijke balans bij de scouts."}
          </p>
        </div>
        {isAdmin && (
          <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-green-50/50 border-green-100 shadow-sm">
          <CardHeader><CardTitle className="text-sm font-medium text-green-800 uppercase">Totaal te ontvangen {isAdmin ? "door leiding" : "door jou"}</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-green-700">€ {totals.toReceive.toFixed(2)}</div></CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/10 shadow-sm">
          <CardHeader><CardTitle className="text-sm font-medium text-destructive uppercase">Totaal verschuldigd aan scouts</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-destructive">€ {totals.toPay.toFixed(2)}</div></CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/20">
          <CardTitle className="flex items-center gap-2">
            <Users2 className="h-5 w-5 text-primary" /> {isAdmin ? "Balans per persoon" : "Jouw Balans"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Naam</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Balans</TableHead><TableHead className="w-[120px]"></TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {userBalances.map((user) => (
                <TableRow key={user.id} className="group">
                  <TableCell className="font-bold py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full overflow-hidden border bg-white">
                        <img src={user.imageurl || `https://picsum.photos/seed/${user.id}/100/100`} className="w-full h-full object-cover" alt="" />
                      </div>
                      {user.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.balance > 0 ? <Badge variant="outline" className="text-green-600 bg-green-50">Krijgt geld terug</Badge> : user.balance < 0 ? <Badge variant="outline" className="text-destructive bg-destructive/5">Moet betalen</Badge> : <Badge variant="outline" className="text-muted-foreground">Effen</Badge>}
                  </TableCell>
                  <TableCell className={`text-right font-mono font-bold ${user.balance > 0 ? 'text-green-600' : user.balance < 0 ? 'text-destructive' : ''}`}>
                    {user.balance > 0 ? '+' : ''}€ {user.balance.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild className="opacity-0 group-hover:opacity-100">
                      <Link href={`/admin/rekeningen/detail?id=${user.id}`}>Historiek <ArrowRight className="ml-2 h-3 w-3" /></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {userBalances.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground italic">
                    Geen rekeningen gevonden.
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
