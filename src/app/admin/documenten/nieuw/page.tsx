"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, ArrowLeft, Upload, FileText, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { DataService } from "@/app/lib/data-service";

export default function NieuwDocumentPage() {
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    category: "Informatie" as const,
    description: "",
    fileUrl: "",
    fileName: ""
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        // Als er al een bestand was geüpload, verwijder deze dan eerst uit de cloud
        const oldUrl = formData.fileUrl;
        
        const pathName = `uploads`;
        const url = await DataService.uploadFile('documents', pathName, file, oldUrl);
        
        setFormData(prev => ({
          ...prev,
          fileUrl: url,
          fileName: file.name
        }));
        toast({ title: "Bestand bijgewerkt in de cloud" });
      } catch (err) {
        toast({ title: "Upload mislukt", variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleRemoveFile = async () => {
    if (formData.fileUrl) {
      try {
        await DataService.deleteFile('documents', formData.fileUrl);
        setFormData(prev => ({ ...prev, fileName: "", fileUrl: "" }));
        toast({ title: "Bestand verwijderd uit cloud" });
      } catch (err) {
        console.error("Fout bij verwijderen:", err);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fileUrl) {
      toast({
        title: "Geen bestand",
        description: "Selecteer eerst een document om te uploaden.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await DataService.addDocument({
        title: formData.title,
        category: formData.category,
        description: formData.description,
        fileurl: formData.fileUrl,
        filename: formData.fileName
      });

      toast({
        title: "Document toegevoegd",
        description: "Het bestand is nu beschikbaar voor iedereen.",
      });
      router.push("/admin/documenten");
    } catch (err) {
      toast({ title: "Fout bij opslaan", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/documenten"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Document uploaden</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bestandsinformatie</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Naam van het document</Label>
              <Input 
                id="title" 
                placeholder="Bv. Kampboekje 2025" 
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categorie</Label>
              <Select 
                value={formData.category} 
                onValueChange={(val: any) => setFormData({ ...formData, category: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Kies een categorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Administratie">Administratie</SelectItem>
                  <SelectItem value="Kamp">Kamp</SelectItem>
                  <SelectItem value="Informatie">Informatie</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Korte uitleg</Label>
              <Input 
                id="description" 
                placeholder="Waarvoor dient dit document?" 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Bestand selecteren</Label>
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              />
              
              {!formData.fileName ? (
                <div 
                  onClick={() => !isUploading && fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-10 text-center transition-colors cursor-pointer border-primary/20 ${isUploading ? 'bg-muted/50 cursor-not-allowed' : 'hover:bg-muted/50'}`}
                >
                  {isUploading ? <Loader2 className="h-8 w-8 mx-auto mb-2 animate-spin text-primary" /> : <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />}
                  <p className="text-sm text-muted-foreground">{isUploading ? "Bestand wordt geüpload naar cloud..." : "Klik om een bestand te kiezen"}</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, Word of Afbeelding</p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-primary" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium truncate max-w-[200px]">{formData.fileName}</span>
                      <span className="text-[10px] text-green-600 font-bold">Klaar voor publicatie</span>
                    </div>
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleRemoveFile}
                    disabled={isUploading}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            <Button type="submit" className="w-full bg-primary" disabled={!formData.fileUrl || isSubmitting || isUploading}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
              Document publiceren
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}