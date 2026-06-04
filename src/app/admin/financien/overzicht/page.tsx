"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, TrendingDown, Trash2, PlusCircle, Wallet, Search, FilterX, Download, FileText, User, Users, Landmark, CreditCard, Tag, Loader2 } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { Transaction, Tak, SiteSettings, UserAccount } from "@/app/lib/data-types";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const TAKKEN_LIST: Tak[] = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin', 'Leiding', 'Algemeen'];

export default function AdminFinancienOverzichtPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [takFilter, setTakFilter] = useState<string>("all");
  const [bankFilter, setBankFilter] = useState<string>("all");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  
  const { toast } = useToast();

  const loadData = async () => {
    const [tData, sData, uData] = await Promise.all([
      DataService.getTransactions(),
      DataService.getSettings(),
      DataService.getUsers()
    ]);
    setTransactions(tData || []);
    setSettings(sData);
    setUsers(uData || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!Array.isArray(transactions)) return [];
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            t.createdby.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (Array.isArray(t.assignedto) && t.assignedto.some(name => name.toLowerCase().includes(searchTerm.toLowerCase())));
      const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
      const matchesType = typeFilter === "all" || t.type === typeFilter;
      const matchesTak = takFilter === "all" || t.assignedtak === takFilter;
      const matchesBank = bankFilter === "all" || 
                          (bankFilter === "scouts" && t.ispaidviabank) || 
                          (bankFilter === "prive" && !t.ispaidviabank);
      return matchesSearch && matchesCategory && matchesType && matchesTak && matchesBank;
    });
  }, [transactions, searchTerm, categoryFilter, typeFilter, takFilter, bankFilter]);

  const totals = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'inkomst' || t.type === 'teruggave_leiding')
      .reduce((acc, curr) => acc + Math.abs(curr.amount), 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'uitgave' || t.type === 'kosten_leiding')
      .reduce((acc, curr) => acc + Math.abs(curr.amount), 0);
    
    return {
      income,
      expenses,
      balance: income - expenses
    };
  }, [filteredTransactions]);

  const handleDelete = async (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    setIsDeleting(id);
    try {
      if (tx.description.toLowerCase().includes("bak bier") && tx.assignedto && tx.assignedto.length > 0) {
        for (const userName of tx.assignedto) {
          const user = users.find(u => u.name === userName);
          if (user) {
            const currentCount = user.cratecount || 0;
            let newCount = currentCount;
            if (tx.type === 'kosten_leiding') {
              newCount = Math.max(0, currentCount - 1);
            } 
            await DataService.updateUser(user.id, { cratecount: newCount });
          }
        }
      }

      await DataService.deleteTransaction(id);
      await loadData();
      window.dispatchEvent(new Event('finance-update'));
      toast({ title: "Transactie verwijderd", description: "De balansen zijn bijgewerkt." });
    } catch (err) {
      toast({ title: "Fout bij verwijderen", variant: "destructive" });
    } finally {
      setIsDeleting(null);
    }
  };

  const handleDownloadReceipt = async (t: Transaction) => {
    if (!t.receipturl) return;
    setDownloadingId(t.id);
    try {
      // Haal extensie op uit de oorspronkelijke bestandsnaam
      const extension = t.receiptfilename?.includes('.') 
        ? t.receiptfilename.split('.').pop() 
        : 'pdf';
      
      // Bouw de nieuwe naam: Auteur - Datum - Categorie.extensie
      const customName = `${t.createdby} - ${t.date} - ${t.category}.${extension}`;
      
      await DataService.downloadExternalFile(t.receipturl, customName);
    } catch (err) {
      toast({ title: "Download mislukt", variant: "destructive" });
    } finally {
      setDownloadingId(null);
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setCategoryFilter("all");
    setTypeFilter("all");
    setTakFilter("all");
    setBankFilter("all");
  };

  const getTypeText = (type: string) => {
    switch(type) {
      case 'inkomst': return 'Inkomsten (Algemeen)';
      case 'uitgave': return 'Uitgaven (Algemeen)';
      case 'teruggave_leiding': return 'Teruggave leiding';
      case 'kosten_leiding': return 'Kosten leiding';
      default: return type;
    }
  };

  const isPositiveType = (type: string) => type === 'inkomst' || type === 'teruggave_leiding';

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;
    
    const data = filteredTransactions.map(t => ({
      Datum: t.date,
      Beschrijving: t.description,
      Categorie: t.category,
      Auteur: t.createdby,
      Tak: t.assignedtak || 'Algemeen',
      Verantwoordelijken: Array.isArray(t.assignedto) ? t.assignedto.join('; ') : '',
      Type: getTypeText(t.type),
      Bedrag: t.amount.toFixed(2),
      Betaalwijze: t.ispaidviabank ? 'Scoutsrekening' : 'Privé'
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
    link.setAttribute("download", `transacties-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold font-headline text-foreground">Financieel Overzicht</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/financien/categorieen">
              <Tag className="mr-2 h-4 w-4" /> Categorieën
            </Link>
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:flex" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
          <Button asChild className="bg-primary text-white">
            <Link href="/admin/financien">
              <PlusCircle className="mr-2 h-4 w-4" /> Nieuwe Transactie
            </Link>
          </Button>
        </div>
      </div>

      <Card className="border-primary/10 shadow-sm">
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Zoek op tekst, auteur of leiding..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Alle Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Types</SelectItem>
                <SelectItem value="inkomst">Inkomsten (Algemeen)</SelectItem>
                <SelectItem value="uitgave">Uitgaven (Algemeen)</SelectItem>
                <SelectItem value="teruggave_leiding">Teruggave leiding (+)</SelectItem>
                <SelectItem value="kosten_leiding">Kosten leiding (-)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={takFilter} onValueChange={setTakFilter}>
              <SelectTrigger>
                <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Alle Takken" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Takken</SelectItem>
                {TAKKEN_LIST.map(tak => (
                  <SelectItem key={tak} value={tak}>{tak}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={bankFilter} onValueChange={setBankFilter}>
              <SelectTrigger>
                <Landmark className="mr-2 h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Betaalwijze" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle betaalwijzen</SelectItem>
                <SelectItem value="scouts">Scouts</SelectItem>
                <SelectItem value="prive">Privé</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Categorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Categorieën</SelectItem>
                {settings?.transactioncategories?.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="ghost" onClick={resetFilters} className="text-muted-foreground hover:text-primary">
              <FilterX className="mr-2 h-4 w-4" /> Wis filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/20 relative overflow-hidden group">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resultaat Selectie</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${totals.balance >= 0 ? 'text-primary' : 'text-destructive'}`}>
              € {totals.balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Saldo van de huidige filters</p>
          </CardContent>
          <div className="absolute -right-2 -bottom-2 opacity-5 group-hover:opacity-10 transition-opacity">
            <Wallet size={80} />
          </div>
        </Card>

        <Card className="bg-green-50/50 border-green-100 relative overflow-hidden group">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Totale Inkomsten (Selectie)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">€ {totals.income.toFixed(2)}</div>
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Som van gefilterde inkomsten
            </p>
          </CardContent>
          <div className="absolute -right-2 -bottom-2 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp size={80} className="text-green-800" />
          </div>
        </Card>

        <Card className="bg-destructive/5 border-destructive/10 relative overflow-hidden group">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Totale Kosten (Selectie)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">€ {Math.abs(totals.expenses).toFixed(2)}</div>
            <p className="text-xs text-destructive/80 mt-1 flex items-center gap-1">
              <TrendingDown className="h-3 w-3" /> Som van gefilterde kosten
            </p>
          </CardContent>
          <div className="absolute -right-2 -bottom-2 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingDown size={80} className="text-destructive" />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Wallet className="h-5 w-5 text-primary" /> Volledig Transactieoverzicht
          </CardTitle>
          <CardDescription>
            Totaal {filteredTransactions.length} transacties gevonden.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[100px]">Datum</TableHead>
                  <TableHead>Beschrijving & Auteur</TableHead>
                  <TableHead>Tak / Verantwoordelijken</TableHead>
                  <TableHead>Type & Betaalwijze</TableHead>
                  <TableHead className="text-right">Bedrag</TableHead>
                  <TableHead className="w-[100px] text-right">Bijlage</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((t) => (
                  <TableRow key={t.id} className="group transition-colors">
                    <TableCell className="text-xs font-mono text-muted-foreground">{t.date}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{t.description}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <User className="h-2 w-2" /> Auteur: {t.createdby}
                        </span>
                        <span className="text-[10px] text-primary/70 font-bold">{t.category}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant="outline" className="text-[9px] w-fit px-1 py-0">{t.assignedtak || 'Algemeen'}</Badge>
                        {Array.isArray(t.assignedto) && t.assignedto.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {t.assignedto.map(name => (
                              <span key={name} className="text-[9px] bg-primary/5 border rounded px-1">{name}</span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] italic text-muted-foreground">Geen leiding</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant="secondary" className="text-[9px] w-fit">
                          {getTypeText(t.type)}
                        </Badge>
                        {t.ispaidviabank ? (
                          <span className="text-[9px] text-blue-600 font-bold flex items-center gap-0.5">
                            <Landmark className="h-2 w-2" /> Scouts
                          </span>
                        ) : (
                          <span className="text-[9px] text-orange-600 font-bold flex items-center gap-0.5">
                            <CreditCard className="h-2 w-2" /> Privé
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className={`text-right font-bold ${isPositiveType(t.type) ? 'text-green-600' : 'text-destructive'}`}>
                      {isPositiveType(t.type) ? '+' : ''} € {Math.abs(t.amount).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {t.receipturl ? (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-primary" 
                          onClick={() => handleDownloadReceipt(t)}
                          disabled={downloadingId === t.id}
                          title="Download bonnetje"
                        >
                          {downloadingId === t.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileText className="h-4 w-4" />
                          )}
                        </Button>
                      ) : (
                        <span className="text-[10px] text-muted-foreground italic">Geen</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-destructive transition-all" 
                        onClick={() => handleDelete(t.id)}
                        disabled={isDeleting === t.id}
                      >
                        {isDeleting === t.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredTransactions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-20 text-muted-foreground italic">
                      Geen transacties gevonden.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
