"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ticket, Plus, Trash2, TrendingUp, Info, User, Users, Download } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { UserAccount, StickerSale } from "@/app/lib/data-types";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

const PRICE_PER_LAT = 7.50;
const STICKERS_PER_LAT = 11;

export default function AdminStickersPage() {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [sales, setSales] = useState<StickerSale[]>([]);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    sellerId: "",
    amountLatten: "1"
  });

  useEffect(() => {
    const loadData = async () => {
      const [uData, sData] = await Promise.all([
        DataService.getUsers(),
        DataService.getStickerSales()
      ]);
      setUsers(uData || []);
      setSales(sData || []);
    };
    loadData();
  }, []);

  const totalStats = useMemo(() => {
    if (!Array.isArray(sales)) return { stickers: 0, price: 0, latten: 0 };
    return sales.reduce((acc, curr) => ({
      stickers: acc.stickers + (curr.totalstickers || 0),
      price: acc.price + (curr.totalprice || 0),
      latten: acc.latten + (curr.amountlatten || 0)
    }), { stickers: 0, price: 0, latten: 0 });
  }, [sales]);

  const summaryPerPerson = useMemo(() => {
    if (!Array.isArray(sales)) return [];
    const summary: Record<string, { name: string, totalLatten: number, totalStickers: number, totalPrice: number }> = {};
    
    sales.forEach(sale => {
      const sid = sale.sellerid;
      if (!summary[sid]) {
        summary[sid] = { 
          name: sale.sellername, 
          totalLatten: 0, 
          totalStickers: 0,
          totalPrice: 0
        };
      }
      summary[sid].totalLatten += (sale.amountlatten || 0);
      summary[sid].totalStickers += (sale.totalstickers || 0);
      summary[sid].totalPrice += (sale.totalprice || 0);
    });

    return Object.values(summary).sort((a, b) => b.totalStickers - a.totalStickers);
  }, [sales]);

  const handleAddSale = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let sellerName = "";
    if (formData.sellerId === "oudleiding") {
      sellerName = "Oudleiding";
    } else {
      const user = users.find(u => u.id === formData.sellerId);
      if (!user) return;
      sellerName = user.name;
    }

    if (!formData.amountLatten) return;

    const latten = parseInt(formData.amountLatten);
    if (latten <= 0) return;

    await DataService.addStickerSale({
      sellerid: formData.sellerId,
      sellername: sellerName,
      amountlatten: latten,
      totalstickers: latten * STICKERS_PER_LAT,
      totalprice: latten * PRICE_PER_LAT,
      date: new Date().toISOString().split('T')[0]
    });

    const updatedSales = await DataService.getStickerSales();
    setSales(updatedSales);
    setFormData({ sellerId: "", amountLatten: "1" });
    toast({ 
      title: "Verkoop geregistreerd", 
      description: `${sellerName} heeft ${latten} latten verkocht.` 
    });
  };

  const handleDeleteSale = async (id: string) => {
    await DataService.deleteStickerSale(id);
    const updatedSales = await DataService.getStickerSales();
    setSales(updatedSales);
    toast({ title: "Registratie verwijderd" });
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    // Gebruik puntkomma voor betere Excel compatibiliteit in BE/NL
    const csvContent = [
      headers.join(';'),
      ...data.map(row => headers.map(header => JSON.stringify(row[header])).join(';'))
    ].join('\n');

    // Voeg UTF-8 BOM toe zodat Excel speciale karakters zoals € herkent
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSummary = () => {
    const data = summaryPerPerson.map(s => ({
      Naam: s.name,
      Totaal_Stickers: s.totalStickers,
      Totaal_Latten: s.totalLatten,
      Totaal_Bedrag: s.totalPrice.toFixed(2)
    }));
    exportToCSV(data, `stickerverkoop-overzicht-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold font-headline text-foreground flex items-center gap-3">
          <Ticket className="h-8 w-8 text-primary" /> Stickers Beheer
        </h1>
        <p className="text-muted-foreground italic">Hou de stickerverkoop bij per lid. Eén lat = 11 stickers voor €7,50.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Totaal Verkocht</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalStats.stickers}</div>
            <p className="text-xs text-muted-foreground mt-1">Over {totalStats.latten} latten</p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-800 uppercase">Totale Opbrengst</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">€ {totalStats.price.toFixed(2)}</div>
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Bruto inkomsten
            </p>
          </CardContent>
        </Card>

        <Card className="bg-muted/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium">€ {PRICE_PER_LAT.toFixed(2)} / lat</div>
            <p className="text-xs text-muted-foreground mt-1">11 stickers per lat</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" /> Nieuwe Verkoop
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddSale} className="space-y-4">
                <div className="space-y-2">
                  <Label>Persoon</Label>
                  <Select 
                    value={formData.sellerId} 
                    onValueChange={(val) => setFormData({ ...formData, sellerId: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecteer lid..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oudleiding" className="font-bold text-primary">
                        -- Oudleiding --
                      </SelectItem>
                      {users.map(u => (
                        <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Aantal latten (11 stickers/lat)</Label>
                  <Input 
                    type="number" 
                    min="1" 
                    value={formData.amountLatten}
                    onChange={(e) => setFormData({ ...formData, amountLatten: e.target.value })}
                  />
                </div>

                <div className="p-4 bg-primary/5 rounded-xl border border-dashed border-primary/20 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Totaal stickers:</span>
                    <span className="font-bold">{(parseInt(formData.amountLatten) || 0) * STICKERS_PER_LAT}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Totaal bedrag:</span>
                    <span className="font-bold text-primary">€ {((parseInt(formData.amountLatten) || 0) * PRICE_PER_LAT).toFixed(2)}</span>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-primary" disabled={!formData.sellerId || !formData.amountLatten}>
                  Registreren
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" /> Overzicht per persoon
                </CardTitle>
                <CardDescription>Totaal verkocht per individu.</CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={handleExportSummary} title="Export CSV">
                <Download className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-[10px] uppercase">Naam</TableHead>
                    <TableHead className="text-center text-[10px] uppercase">Stickers</TableHead>
                    <TableHead className="text-right text-[10px] uppercase">Bedrag</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summaryPerPerson.map((sum) => (
                    <TableRow key={sum.name} className="h-10">
                      <TableCell className="py-2 font-medium text-xs">{sum.name}</TableCell>
                      <TableCell className="py-2 text-center text-xs">
                        <Badge variant="secondary" className="px-1.5 h-5 text-[10px]">{sum.totalStickers}</Badge>
                      </TableCell>
                      <TableCell className="py-2 text-right text-xs font-bold text-green-600">
                        € {sum.totalPrice.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {summaryPerPerson.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6 text-muted-foreground italic text-xs">
                        Geen gegevens
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-lg">Volledige Historiek</CardTitle>
                <CardDescription>Alle individuele stickerregistraties.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Datum</TableHead>
                      <TableHead>Naam</TableHead>
                      <TableHead className="text-center">Latten</TableHead>
                      <TableHead className="text-center">Stickers</TableHead>
                      <TableHead className="text-right">Bedrag</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((sale) => (
                      <TableRow key={sale.id} className="group">
                        <TableCell className="text-xs text-muted-foreground font-mono">{sale.date}</TableCell>
                        <TableCell className="font-medium text-sm">
                          {sale.sellername}
                        </TableCell>
                        <TableCell className="text-center text-sm">{sale.amountlatten}</TableCell>
                        <TableCell className="text-center">
                          <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-bold">
                            {sale.totalstickers}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-bold text-green-600 text-sm">€ {(sale.totalprice || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleDeleteSale(sale.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {sales.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-20 text-muted-foreground italic">
                          Nog geen stickerverkopen geregistreerd.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-start gap-3 p-4 bg-orange-50/50 rounded-2xl border border-dashed border-orange-200">
        <Info className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
        <p className="text-xs text-orange-800 leading-relaxed">
          <strong>Let op:</strong> Deze module dient enkel voor de statistieken. De opbrengst wordt <strong>niet</strong> automatisch verrekend met de persoonlijke balans van de leiding.
        </p>
      </div>
    </div>
  );
}
