"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { NewsArticle } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminNieuwsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [newsList, setNewsList] = useState<NewsArticle[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const loadNews = async () => {
      const data = await DataService.getArticles();
      setNewsList(data);
    };
    loadNews();
  }, []);

  const filteredNews = newsList.filter(n => 
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    n.tak.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string, title: string) => {
    await DataService.deleteArticle(id);
    const data = await DataService.getArticles();
    setNewsList(data);
    toast({
      title: "Bericht verwijderd",
      description: `"${title}" is definitief verwijderd.`,
    });
  };

  const toggleVisibility = async (id: string) => {
    const article = newsList.find(n => n.id === id);
    if (!article) return;
    
    const newStatus = !article.published;
    await DataService.updateArticle(id, { published: newStatus });
    const data = await DataService.getArticles();
    setNewsList(data);
    
    toast({
      title: newStatus ? "Bericht zichtbaar" : "Bericht verborgen",
      description: `De status is aangepast naar ${newStatus ? 'gepubliceerd' : 'concept'}.`,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">Nieuwsbeheer</h1>
        <Button asChild className="bg-primary">
          <Link href="/admin/nieuws/nieuw">
            <Plus className="mr-2 h-4 w-4" /> Nieuw Bericht
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>Recente Nieuwsberichten</CardTitle>
              <CardDescription>Beheer de berichten die op de homepagina verschijnen.</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Zoek bericht..."
                className="pl-8 w-[250px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Datum</TableHead>
                <TableHead>Titel</TableHead>
                <TableHead>Tak</TableHead>
                <TableHead className="text-right">Acties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredNews.map((article) => (
                <TableRow key={article.id} className={!article.published ? "opacity-60 bg-muted/30" : ""}>
                  <TableCell>
                    <Badge variant={article.published ? "default" : "outline"} className={article.published ? "bg-green-600" : ""}>
                      {article.published ? "Zichtbaar" : "Verborgen"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{article.date}</TableCell>
                  <TableCell className="max-w-[300px] truncate font-bold">{article.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{article.tak}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        className="p-2 hover:bg-muted rounded-md transition-colors"
                        title={article.published ? "Verbergen" : "Zichtbaar maken"}
                        onClick={() => toggleVisibility(article.id)}
                      >
                        {article.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                      </button>
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/nieuws/bewerk?id=${article.id}`}><Edit2 className="h-4 w-4" /></Link>
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2">
                              <AlertTriangle className="h-5 w-5 text-destructive" />
                              Bericht verwijderen?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Weet je zeker dat je het bericht <strong>"{article.title}"</strong> wilt verwijderen?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuleren</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(article.id, article.title)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Verwijderen
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredNews.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground italic">
                    Geen berichten gevonden.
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