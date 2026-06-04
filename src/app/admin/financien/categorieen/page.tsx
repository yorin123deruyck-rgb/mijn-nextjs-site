"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tag, Plus, Trash2, ArrowLeft, Loader2 } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { SiteSettings } from "@/app/lib/data-types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function AdminFinancienCategoriesPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadSettings = async () => {
      const data = await DataService.getSettings();
      setSettings(data);
    };
    loadSettings();
  }, []);

  const handleAddCategory = () => {
    if (!newCategory.trim() || !settings) return;

    const currentCategories = settings.transactioncategories || [];

    if (currentCategories.includes(newCategory.trim())) {
      toast({ title: "Categorie bestaat al", variant: "destructive" });
      return;
    }

    const updatedCategories = [...currentCategories, newCategory.trim()];
    saveCategories(updatedCategories);
    setNewCategory("");
  };

  const handleDeleteCategory = (cat: string) => {
    if (!settings) return;
    const updatedCategories = (settings.transactioncategories || []).filter(c => c !== cat);
    saveCategories(updatedCategories);
  };

  const saveCategories = async (cats: string[]) => {
    if (!settings) return;
    setIsSaving(true);
    try {
      const newSettings = { ...settings, transactioncategories: cats };
      setSettings(newSettings);
      await DataService.updateSettings(newSettings);
      toast({ title: "Categorieën bijgewerkt" });
    } catch (err) {
      toast({ title: "Fout bij opslaan", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/financien/overzicht"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline text-foreground flex items-center gap-3">
          <Tag className="h-8 w-8 text-primary" /> Categorieën Beheren
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nieuwe Categorie</CardTitle>
          <CardDescription>Voeg een categorie toe om transacties beter te organiseren.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-end gap-4">
          <div className="space-y-2 flex-1">
            <Label htmlFor="categoryName">Naam</Label>
            <Input 
              id="categoryName"
              placeholder="Bv. Transport, Verhuur..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            />
          </div>
          <Button onClick={handleAddCategory} disabled={!newCategory.trim()}>
            <Plus className="h-4 w-4 mr-2" /> Toevoegen
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Huidige Categorieën</CardTitle>
            <CardDescription>Lijst van alle beschikbare labels.</CardDescription>
          </div>
          {isSaving && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Naam</TableHead>
                <TableHead className="w-[100px] text-right">Actie</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(settings.transactioncategories || []).map((cat) => (
                <TableRow key={cat}>
                  <TableCell className="font-medium">{cat}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => handleDeleteCategory(cat)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!settings.transactioncategories || settings.transactioncategories.length === 0) && (
                <TableRow>
                  <TableCell colSpan={2} className="text-center py-10 text-muted-foreground italic">
                    Geen categorieën geconfigureerd.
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
