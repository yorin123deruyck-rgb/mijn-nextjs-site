"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, FileText, Download, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { DataService } from "@/app/lib/data-service";
import { DocumentInfo } from "@/app/lib/data-types";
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

export default function AdminDocumentenPage() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadDocs = async () => {
      const data = await DataService.getDocuments();
      setDocuments(data || []);
    };
    loadDocs();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    await DataService.deleteDocument(id);
    const data = await DataService.getDocuments();
    setDocuments(data || []);
    toast({
      title: "Document verwijderd",
      description: `"${title}" is succesvol verwijderd uit de cloud opslag.`,
    });
  };

  const handleDownload = async (doc: DocumentInfo) => {
    setDownloadingId(doc.id);
    try {
      await DataService.downloadExternalFile(doc.fileurl, doc.filename || doc.title);
    } catch (err) {
      toast({
        title: "Download mislukt",
        variant: "destructive"
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const counts = {
    Administratie: Array.isArray(documents) ? documents.filter(d => d.category === 'Administratie').length : 0,
    Kamp: Array.isArray(documents) ? documents.filter(d => d.category === 'Kamp').length : 0,
    Informatie: Array.isArray(documents) ? documents.filter(d => d.category === 'Informatie').length : 0,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">Documentbeheer</h1>
        <Button asChild className="bg-primary">
          <Link href="/admin/documenten/nieuw">
            <Plus className="mr-2 h-4 w-4" /> Upload Nieuw
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-blue-50/50 border-blue-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Administratie</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{counts.Administratie}</div>
            <p className="text-xs text-blue-600 mt-1">Bestanden beschikbaar</p>
          </CardContent>
        </Card>
        <Card className="bg-orange-50/50 border-orange-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-800">Kampen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">{counts.Kamp}</div>
            <p className="text-xs text-orange-600 mt-1">Bestanden beschikbaar</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50/50 border-green-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Informatie</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{counts.Informatie}</div>
            <p className="text-xs text-green-600 mt-1">Bestanden beschikbaar</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alle Documenten</CardTitle>
          <CardDescription>Overzicht van alle bestanden op de documenten pagina.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Naam</TableHead>
                <TableHead>Categorie</TableHead>
                <TableHead className="text-right">Acties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" /> {doc.title}
                  </TableCell>
                  <TableCell>{doc.category}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDownload(doc)}
                        title="Bestand downloaden"
                        disabled={downloadingId === doc.id}
                      >
                        {downloadingId === doc.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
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
                              Document verwijderen?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Weet je zeker dat je <strong>"{doc.title}"</strong> wilt verwijderen? Ouders kunnen dit bestand dan niet meer downloaden.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuleren</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(doc.id, doc.title)}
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
              {documents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-10 text-muted-foreground italic">
                    Geen documenten gevonden.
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