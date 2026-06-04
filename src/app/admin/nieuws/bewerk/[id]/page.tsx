"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, ArrowLeft, Trash2, CheckCircle2, Image as ImageIcon, X } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useParams } from "next/navigation";
import { NewsArticle } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

export default function BewerkBerichtPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<NewsArticle> | null>(null);

  useEffect(() => {
    const article = DataService.getArticle(params.id as string);
    if (article) {
      setFormData(article);
    } else {
      toast({
        title: "Niet gevonden",
        description: "Dit bericht bestaat niet meer.",
        variant: "destructive"
      });
      router.push("/admin/nieuws");
    }
  }, [params.id, router, toast]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => prev ? ({ ...prev, imageUrl: reader.result as string }) : null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData && params.id) {
      DataService.updateArticle(params.id as string, formData);
      toast({
        title: "Wijzigingen opgeslagen",
        description: "Het bericht is succesvol bijgewerkt.",
      });
      router.push("/admin/nieuws");
    }
  };

  const handleDelete = () => {
    if (params.id) {
      DataService.deleteArticle(params.id as string);
      toast({ title: "Verwijderd", description: "Bericht is definitief verwijderd." });
      router.push("/admin/nieuws");
    }
  };

  if (!formData) return <div className="p-10 text-center">Bericht laden...</div>;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/nieuws"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Bericht Bewerken</h1>
      </div>

      <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inhoud</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titel</Label>
                <Input 
                  id="title" 
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="tak">Bestemd voor Tak</Label>
                <Select 
                  value={formData.tak} 
                  onValueChange={(val) => setFormData({ ...formData, tak: val as any })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Kies een tak" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Algemeen">Algemeen</SelectItem>
                    <SelectItem value="Kapoenen">Kapoenen</SelectItem>
                    <SelectItem value="Wekab">Wekab</SelectItem>
                    <SelectItem value="Jojo's">Jojo's</SelectItem>
                    <SelectItem value="Givers">Givers</SelectItem>
                    <SelectItem value="Jin">Jin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Inhoud</Label>
                <Textarea 
                  id="content" 
                  className="min-h-[400px]" 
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
                <div className="relative aspect-video rounded-lg overflow-hidden border">
                  <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  <Button 
                    type="button" 
                    variant="destructive" 
                    size="icon" 
                    className="absolute top-2 right-2 h-6 w-6"
                    onClick={() => setFormData(prev => prev ? ({ ...prev, imageUrl: "" }) : null)}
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
                >
                  <ImageIcon className="mr-2 h-4 w-4" /> Foto toevoegen
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">Opslaan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Laatst aangepast: {formData.date}</span>
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                <Save className="mr-2 h-4 w-4" /> Wijzigingen opslaan
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full text-destructive border-destructive/20 hover:bg-destructive/10"
                onClick={handleDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Bericht verwijderen
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}