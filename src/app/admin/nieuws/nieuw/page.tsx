"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, ArrowLeft, Image as ImageIcon, CheckCircle2, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { DataService } from "@/app/lib/data-service";

export default function NieuwBerichtPage() {
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    tak: "Algemeen",
    content: "",
    imageUrl: ""
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const fileName = `${Date.now()}-${file.name}`;
        const url = await DataService.uploadFile('images', `news/${fileName}`, file);
        setFormData(prev => ({ ...prev, imageUrl: url }));
        toast({ title: "Afbeelding geüpload naar storage" });
      } catch (err) {
        toast({ title: "Upload mislukt", variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      toast({
        title: "Incomplete info",
        description: "Vul een titel en de inhoud van het bericht in.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await DataService.addArticle({
        title: formData.title,
        tak: formData.tak as any,
        content: formData.content,
        imageurl: formData.imageUrl,
        date: new Date().toISOString().split('T')[0],
        author: "Leiding",
        published: true
      });

      toast({
        title: "Bericht gepubliceerd!",
        description: "Het bericht is nu zichtbaar op de website.",
      });
      router.push("/admin/nieuws");
    } catch (err) {
      toast({ title: "Publiceren mislukt", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/nieuws"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Nieuw Bericht Plaatsen</h1>
      </div>

      <form onSubmit={handlePublish} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inhoud</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel van het bericht</Label>
                <Input 
                  id="title" 
                  placeholder="Bv. Inschrijvingsavond 2024" 
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="tak">Bestemd voor Tak</Label>
                <Select 
                  value={formData.tak} 
                  onValueChange={(val) => setFormData({ ...formData, tak: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Kies een tak" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Algemeen">Algemeen (Alle takken)</SelectItem>
                    <SelectItem value="Kapoenen">Kapoenen</SelectItem>
                    <SelectItem value="Wekab">Wekab</SelectItem>
                    <SelectItem value="Jojo's">Jojo's</SelectItem>
                    <SelectItem value="Givers">Givers</SelectItem>
                    <SelectItem value="Jin">Jin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Het eigenlijke bericht</Label>
                <Textarea 
                  id="content" 
                  className="min-h-[400px] leading-relaxed" 
                  placeholder="Schrijf hier je tekst..." 
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Afbeelding</CardTitle>
              <CardDescription>Wordt opgeslagen in Supabase Storage.</CardDescription>
            </CardHeader>
            <CardContent>
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                onChange={handleImageChange}
                accept="image/*"
              />
              {formData.imageUrl ? (
                <div className="relative aspect-video rounded-lg overflow-hidden border shadow-sm">
                  <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  <Button 
                    type="button" 
                    variant="destructive" 
                    size="icon" 
                    className="absolute top-2 right-2 h-6 w-6"
                    onClick={async () => {
                      await DataService.deleteFile('images', formData.imageUrl);
                      setFormData(prev => ({ ...prev, imageUrl: "" }));
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full h-24 border-dashed"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ImageIcon className="mr-2 h-4 w-4" />}
                  {isUploading ? "Bezig met uploaden..." : "Foto toevoegen"}
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Publicatie</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Wordt direct zichtbaar</span>
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isSubmitting || isUploading}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
                Bericht publiceren
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
