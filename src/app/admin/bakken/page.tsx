"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Beer, Plus, Trash2, Save, Loader2, CheckCircle2, Check, Download } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { UserAccount, SiteSettings } from "@/app/lib/data-types";
import { useToast } from "@/hooks/use-toast";
import { createClient } from "@/utils/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CrateAction = 'add' | 'set' | 'delete';

export default function AdminBakkenPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const supabase = createClient();

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [reason, setReason] = useState("");
  const [actionType, setActionType] = useState<CrateAction>('add');

  useEffect(() => {
    const loadData = async () => {
      const [uData, sData] = await Promise.all([
        DataService.getUsers(),
        DataService.getSettings()
      ]);
      setUsers(uData);
      setSettings(sData);

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const profile = uData.find(p => p.id === user.id);
        setCurrentUser(profile || null);
      }
    };
    loadData();
  }, []);

  const handleUpdateCratePrice = async () => {
    if (settings) {
      setIsSavingSettings(true);
      await DataService.updateSettings({ beercrateprice: settings.beercrateprice });
      setIsSavingSettings(false);
      toast({ title: "Prijs bijgewerkt", description: `Een bak kost nu € ${(settings.beercrateprice ?? 0).toFixed(2)}` });
      window.dispatchEvent(new Event('finance-update'));
    }
  };

  const openActionDialog = (user: UserAccount, type: CrateAction) => {
    setSelectedUser(user);
    setActionType(type);
    
    if (type === 'add') {
      setReason("Bak bier gezet (Reden: ...)");
    } else if (type === 'set') {
      setReason("Bak bier afgeleverd voor de groep");
    } else {
      setReason("Foutieve invoer gecorrigeerd");
    }
    
    setIsDialogOpen(true);
  };

  const confirmCrateAction = async () => {
    if (!selectedUser || !settings || isProcessing) return;
    
    setIsProcessing(true);
    try {
      const currentCount = selectedUser.cratecount || 0;
      const currentSetCount = selectedUser.cratesset || 0;
      
      let newCount = currentCount;
      let newSetCount = currentSetCount;

      if (actionType === 'add') {
        newCount = currentCount + 1;
      } else if (actionType === 'set') {
        newCount = Math.max(0, currentCount - 1);
        newSetCount = currentSetCount + 1;
      } else if (actionType === 'delete') {
        newCount = Math.max(0, currentCount - 1);
      }

      // 1. Update user crate counts in profiles
      await DataService.updateUser(selectedUser.id, { 
        cratecount: newCount,
        cratesset: newSetCount
      });

      // 2. Create financial transaction only for ADD and DELETE (debt adjustment)
      if (actionType === 'add' || actionType === 'delete') {
        const amount = settings.beercrateprice ?? 0;
        const isDelete = actionType === 'delete';

        await DataService.addTransaction({
          description: reason || `Bak bier ${actionType === 'add' ? 'toegevoegd' : 'verwijderd'}`,
          amount: isDelete ? Math.abs(amount) : -Math.abs(amount),
          type: isDelete ? 'teruggave_leiding' : 'kosten_leiding',
          category: 'Drank',
          date: new Date().toISOString().split('T')[0],
          createdby: currentUser?.name || 'Systeem (Bakken)',
          assignedtak: 'Leiding',
          assignedto: [selectedUser.name],
          ispaidviabank: true 
        });
      }

      toast({
        title: actionType === 'add' ? "Bak toegevoegd" : actionType === 'set' ? "Bak afgeleverd" : "Bak verwijderd",
        description: `${selectedUser.name} heeft nu ${newCount} bakken openstaan.`
      });

      // Refresh Sidebar and local table
      window.dispatchEvent(new Event('finance-update'));
      const updatedUsers = await DataService.getUsers();
      setUsers(updatedUsers);
      setIsDialogOpen(false);
      setSelectedUser(null);
      setReason("");
    } catch (err) {
      toast({ title: "Fout bij verwerken", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportCSV = () => {
    if (users.length === 0) return;
    
    const data = users.map(u => ({
      Naam: u.name,
      'Openstaande Bakken': u.cratecount || 0,
      'Totaal Gezet': u.cratesset || 0,
      'Verschuldigd Bedrag (€)': ((u.cratecount || 0) * (settings?.beercrateprice ?? 0)).toFixed(2)
    }));

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(';'),
      ...data.map(row => headers.map(header => JSON.stringify(row[header as keyof typeof row])).join(';'))
    ].join('\n');

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `bakken-status-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!settings) return null;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold font-headline text-foreground flex items-center gap-3">
            <Beer className="h-8 w-8 text-primary" /> Bakken Beheer
          </h1>
          <p className="text-muted-foreground">Hou bij wie er nog een bak moet zetten en wie er al veel getrakteerd heeft.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportCSV}>
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="max-w-xl">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Instellingen</CardTitle>
            <CardDescription>Stel de prijs per bak bier in voor automatische verrekening.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-end gap-4">
            <div className="space-y-2">
              <Label htmlFor="cratePrice">Prijs per bak (€)</Label>
              <Input 
                id="cratePrice"
                type="number"
                step="0.01"
                value={settings.beercrateprice ?? 0}
                onChange={(e) => setSettings({ ...settings, beercrateprice: parseFloat(e.target.value) || 0 })}
                className="w-[200px] bg-white"
              />
            </div>
            <Button onClick={handleUpdateCratePrice} disabled={isSavingSettings}>
              {isSavingSettings ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Opslaan
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overzicht Leiding</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Naam</TableHead>
                <TableHead className="text-center">Moet zetten</TableHead>
                <TableHead className="text-center">Totaal gezet</TableHead>
                <TableHead className="text-right">Acties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-bold">{user.name}</TableCell>
                  <TableCell className="text-center">
                    <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-mono text-lg font-bold ${
                      (user.cratecount || 0) > 0 ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-muted-foreground'
                    }`}>
                      {user.cratecount || 0}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="inline-flex items-center gap-1.5 text-green-600 font-bold">
                      <CheckCircle2 className="h-4 w-4" />
                      {user.cratesset || 0}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-green-600 border-green-200 hover:bg-green-50"
                        onClick={() => openActionDialog(user, 'set')}
                        disabled={(user.cratecount || 0) <= 0 || isProcessing}
                        title="Bak afgeleverd (Voldaan)"
                      >
                        <Check className="h-4 w-4 mr-1" /> Gezet
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-primary border-primary/20 hover:bg-primary/10"
                        onClick={() => openActionDialog(user, 'add')}
                        disabled={isProcessing}
                        title="Bak toevoegen (Schuld)"
                      >
                        <Plus className="h-4 w-4 mr-1" /> Toevoegen
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => openActionDialog(user, 'delete')}
                        disabled={(user.cratecount || 0) <= 0 || isProcessing}
                        title="Foutieve invoer verwijderen"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'add' ? "Bak toevoegen" : actionType === 'set' ? "Bak markeren als gezet" : "Invoer verwijderen"}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'add' 
                ? `Waarom moet ${selectedUser?.name} een bak zetten?` 
                : actionType === 'set' 
                  ? `Bevestig dat ${selectedUser?.name} een bak heeft gezet voor de groep.`
                  : `Corrigeer een foutieve bak-registratie voor ${selectedUser?.name}.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Reden / Omschrijving</Label>
              <Input 
                value={reason} 
                onChange={(e) => setReason(e.target.value)} 
                placeholder="Bv. Te laat op de vergadering, GSM gebruikt..."
              />
            </div>
            <div className="p-3 bg-muted rounded-md text-sm">
              <span className="font-bold">Financiële impact:</span> {
                actionType === 'add' ? `Schuld + € ${(settings.beercrateprice ?? 0).toFixed(2)}` : 
                actionType === 'set' ? 'Geen (Lid betaalt bak zelf)' : 
                `Schuld - € ${(settings.beercrateprice ?? 0).toFixed(2)}`
              }
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} disabled={isProcessing}>Annuleren</Button>
            <Button 
              onClick={confirmCrateAction} 
              disabled={isProcessing}
              className={actionType === 'set' ? "bg-green-600 hover:bg-green-700" : actionType === 'delete' ? "bg-destructive hover:bg-destructive/90" : ""}
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {actionType === 'set' ? "Bevestig Aflevering" : actionType === 'delete' ? "Verwijder Invoer" : "Bevestig Schuld"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
