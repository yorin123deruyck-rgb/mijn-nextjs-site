"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileDown, FileText, Info, ShieldCheck, Loader2 } from "lucide-react";
import { DocumentInfo, SiteSettings } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";
import { useToast } from "@/hooks/use-toast";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      const [dData, sData] = await Promise.all([
        DataService.getDocuments(),
        DataService.getSettings()
      ]);
      setDocuments(dData);
      setSettings(sData);
    };
    loadData();
  }, []);

  const handleDownload = async (doc: DocumentInfo) => {
    setDownloadingId(doc.id);
    try {
      await DataService.downloadExternalFile(doc.fileurl, doc.filename || doc.title);
    } catch (err) {
      toast({
        title: "Download mislukt",
        description: "Kon het bestand niet ophalen. Probeer het later opnieuw.",
        variant: "destructive"
      });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-20 bg-accent text-white">
          <div className="container mx-auto px-4 max-w-7xl">
            <h1 className="text-5xl font-headline font-bold mb-4">Documenten</h1>
            <p className="text-white/80 max-w-2xl text-lg">
              Hier vind je alle downloads die handig zijn voor ouders en leden. 
              Van medische fiches tot informatie over Scouting op maat.
            </p>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-8 max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {documents.map((doc) => (
                <Card key={doc.id} className="group hover:shadow-lg transition-all border-none shadow-sm">
                  <CardHeader className="flex flex-row items-start justify-between">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-primary uppercase tracking-widest">{doc.category}</div>
                      <CardTitle className="text-xl font-headline">{doc.title}</CardTitle>
                    </div>
                    <div className="bg-primary/10 p-3 rounded-xl group-hover:scale-110 transition-transform">
                      <FileText className="text-primary h-6 w-6" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <p className="text-sm text-muted-foreground">{doc.description}</p>
                    <Button 
                      onClick={() => handleDownload(doc)}
                      className="w-full bg-primary hover:bg-primary/90 rounded-full" 
                      disabled={downloadingId === doc.id}
                    >
                      {downloadingId === doc.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FileDown className="mr-2 h-4 w-4" />
                      )}
                      {downloadingId === doc.id ? "Bezig..." : "Download Bestand"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
              {documents.length === 0 && (
                <div className="col-span-full text-center py-20 text-muted-foreground italic">
                  Er zijn momenteel geen documenten beschikbaar voor download.
                </div>
              )}
            </div>

            {settings && (
              <div className="mt-20 p-12 bg-secondary/20 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-2 text-accent font-bold uppercase tracking-widest text-sm">
                    <Info className="h-4 w-4" /> Belangrijke Info
                  </div>
                  <h2 className="text-3xl font-headline font-bold">Privacy bij Scouts Heule</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                    {settings.privacystatement}
                  </p>
                  <Button variant="outline" className="border-accent text-accent hover:bg-accent/10">
                    Privacyverklaring lezen
                  </Button>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border space-y-4">
                  <div className="flex items-center gap-3 text-primary font-bold">
                    <ShieldCheck className="h-6 w-6" />
                    <span>Veilig op weg</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Al onze leden zijn verzekerd via Scouts & Gidsen Vlaanderen. Meer informatie over de verzekering bij ongevallen vind je terug in onze infobrochure voor nieuwe leden.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}