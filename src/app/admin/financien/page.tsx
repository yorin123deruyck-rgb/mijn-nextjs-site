"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Banknote, ArrowLeft, Upload, FileText, X, User, Users, Tag, CheckSquare, Square, Loader2 } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Tak, UserAccount, TransactionType, SiteSettings } from "@/app/lib/data-types";
import { createClient } from "@/utils/supabase/client";

const TAKKEN_LIST: Tak[] = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin', 'Leiding', 'Algemeen'];

export default function AdminFinancienAddPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const supabase = createClient();
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [currentAuthor, setCurrentAuthor] = useState("Systeem");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        setCurrentAuthor(profile?.name || user.email || "Ingelogde Gebruiker");
      }
    };
    loadData();
  }, [supabase.auth]);

  const [newTransaction, setNewTransaction] = useState({
    description: "",
    amount: "",
    type: "kosten_leiding" as TransactionType,
    category: "Andere",
    date: new Date().toISOString().split('T')[0],
    receiptUrl: "",
    receiptFileName: "",
    assignedTak: "Algemeen" as Tak,
    assignedTo: [] as string[],
    isPaidViaBank: true
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const pathName = `${Date.now()}-${file.name}`;
        const url = await DataService.uploadFile('receipts', pathName, file);
        setNewTransaction(prev => ({
          ...prev,
          receiptUrl: url,
          receiptFileName: file.name
        }));
        toast({ title: "Bewijs geüpload" });
      } catch (err) {
        toast({ title: "Upload mislukt", variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const toggleAssignedUser = (userName: string) => {
    setNewTransaction(prev => {
      const current = prev.assignedTo;
      if (current.includes(userName)) {
        return { ...prev, assignedTo: current.filter(n => n !== userName) };
      } else {
        return { ...prev, assignedTo: [...current, userName] };
      }
    });
  };

  const selectAllUsers = () => {
    setNewTransaction(prev => ({
      ...prev,
      assignedTo: users.map(u => u.name)
    }));
  };

  const deselectAllUsers = () => {
    setNewTransaction(prev => ({
      ...prev,
      assignedTo: []
    }));
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTransaction.description || !newTransaction.amount) return;

    setIsSubmitting(true);
    try {
      const amountValue = parseFloat(newTransaction.amount);
      const isExpense = newTransaction.type === 'uitgave' || newTransaction.type === 'kosten_leiding';
      const finalAmount = isExpense ? -Math.abs(amountValue) : Math.abs(amountValue);

      const isGeneral = newTransaction.type === 'inkomst' || newTransaction.type === 'uitgave';
      const finalAssignedTo = isGeneral ? [] : newTransaction.assignedTo;

      await DataService.addTransaction({
        description: newTransaction.description,
        amount: finalAmount,
        type: newTransaction.type,
        category: newTransaction.category,
        date: newTransaction.date,
        receipturl: newTransaction.receiptUrl,
        receiptfilename: newTransaction.receiptFileName,
        assignedtak: newTransaction.assignedTak,
        assignedto: finalAssignedTo.length > 0 ? finalAssignedTo : undefined,
        ispaidviabank: newTransaction.isPaidViaBank,
        createdby: currentAuthor
      });

      window.dispatchEvent(new Event('finance-update'));

      toast({ 
        title: "Transactie toegevoegd",
        description: "De gegevens zijn opgeslagen en balansen bijgewerkt."
      });
      
      setNewTransaction(prev => ({
        ...prev,
        description: "",
        amount: "",
        receiptUrl: "",
        receiptFileName: "",
        assignedTo: []
      }));
    } catch (err) {
      toast({ title: "Fout bij opslaan", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLeidingType = newTransaction.type === 'kosten_leiding' || newTransaction.type === 'teruggave_leiding';

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/financien/overzicht"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <h1 className="text-3xl font-bold font-headline text-foreground">Transactie Toevoegen</h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="h-5 w-5 text-primary" /> Nieuwe registratie
          </CardTitle>
          <CardDescription>Vul de gegevens in. Alles wordt direct gesynchroniseerd met de cloud.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddTransaction} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type Transactie</Label>
                <Select 
                  value={newTransaction.type} 
                  onValueChange={(val: any) => setNewTransaction({ ...newTransaction, type: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inkomst">Inkomsten (Algemeen)</SelectItem>
                    <SelectItem value="uitgave">Uitgaven (Algemeen)</SelectItem>
                    <SelectItem value="teruggave_leiding">Teruggave leiding (+)</SelectItem>
                    <SelectItem value="kosten_leiding">Kosten leiding (-)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Datum</Label>
                <Input 
                  type="date" 
                  value={newTransaction.date}
                  onChange={e => setNewTransaction({ ...newTransaction, date: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Beschrijving</Label>
              <Input 
                placeholder="Bv. Huur lokalen, Lidgeld, Aankoop tent..." 
                value={newTransaction.description}
                onChange={e => setNewTransaction({ ...newTransaction, description: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bedrag (€)</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00" 
                  value={newTransaction.amount}
                  onChange={e => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Categorie</Label>
                <Select 
                  value={newTransaction.category} 
                  onValueChange={(val: string) => setNewTransaction({ ...newTransaction, category: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {settings?.transactioncategories?.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                    {(!settings?.transactioncategories || settings.transactioncategories.length === 0) && <SelectItem value="Andere">Andere</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="flex items-center gap-2"><Users className="h-4 w-4" /> Bestemd voor Tak</Label>
              <Select 
                value={newTransaction.assignedTak} 
                onValueChange={(val: any) => setNewTransaction({ ...newTransaction, assignedTak: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TAKKEN_LIST.map(tak => (
                    <SelectItem key={tak} value={tak}>{tak}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isLeidingType && (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-primary font-bold">
                    <User className="h-4 w-4" /> Toegewezen Leiding (Verdeel bedrag over:)
                  </Label>
                  <div className="flex gap-2">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 text-[10px] uppercase font-bold text-muted-foreground hover:text-primary"
                      onClick={selectAllUsers}
                    >
                      <CheckSquare className="h-3 w-3 mr-1" /> Alle leiding
                    </Button>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 text-[10px] uppercase font-bold text-muted-foreground hover:text-destructive"
                      onClick={deselectAllUsers}
                    >
                      <Square className="h-3 w-3 mr-1" /> Wis selectie
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 p-4 border rounded-xl bg-muted/10">
                  {users.length > 0 ? users.map(u => (
                    <div key={u.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`user-${u.id}`} 
                        checked={newTransaction.assignedTo.includes(u.name)}
                        onCheckedChange={() => toggleAssignedUser(u.name)}
                      />
                      <label htmlFor={`user-${u.id}`} className="text-sm font-medium cursor-pointer truncate">
                        {u.name}
                      </label>
                    </div>
                  )) : (
                    <p className="text-xs text-muted-foreground italic col-span-2">Laden van leidingleden...</p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border border-dashed">
              <div className="space-y-0.5">
                <Label htmlFor="bank-switch" className="text-base">Via scoutsrekening?</Label>
                <p className="text-xs text-muted-foreground">Is dit bedrag via de scoutsrekening verwerkt of privé?</p>
              </div>
              <Switch 
                id="bank-switch" 
                checked={newTransaction.isPaidViaBank} 
                onCheckedChange={(checked) => setNewTransaction({...newTransaction, isPaidViaBank: checked})} 
              />
            </div>

            <div className="space-y-2">
              <Label>Bonnetje / Factuur (Cloud Upload)</Label>
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg"
              />
              
              {!newTransaction.receiptFileName ? (
                <div 
                  onClick={() => !isUploading && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer border-primary/20 ${isUploading ? 'bg-muted/50 cursor-not-allowed' : 'hover:bg-muted/50'}`}
                >
                  {isUploading ? <Loader2 className="h-6 w-6 mx-auto mb-2 animate-spin text-primary" /> : <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />}
                  <p className="text-sm text-muted-foreground">{isUploading ? "Bestand wordt beveiligd geüpload..." : "Klik om een bewijs te uploaden"}</p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium truncate max-w-[250px]">{newTransaction.receiptFileName}</span>
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setNewTransaction(prev => ({ ...prev, receiptFileName: "", receiptUrl: "" }))}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            <Button type="submit" className="w-full bg-primary h-12 text-lg" disabled={isSubmitting || isUploading}>
              {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Banknote className="mr-2 h-5 w-5" />}
              {isSubmitting ? "Opslaan in cloud..." : "Transactie Opslaan"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
