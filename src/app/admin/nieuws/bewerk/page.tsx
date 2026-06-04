"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, ArrowLeft, Trash2, Image as ImageIcon, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { NewsArticle } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

function BewerkNieuwsContent() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<NewsArticle> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadArticle = async () => {
      if (!id) return;
      setLoading(true);
      const article = await DataService.getArticle(id);
      if (article) {
        setFormData(article);
      }
      setLoading(false);
    };
    loadArticle();
  }, [id]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && id) {
      try {
        const url = await DataService.uploadFile('images', `news/${id}`, file, formData?.imageurl);
        setFormData((prev: any) => ({ ...prev, imageurl: url }));
        toast({ title: "Foto geüpload" });
      } catch (err) {
        toast({ title: "Upload mislukt", variant: "destructive" });
      }
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData && id) {
      await DataService.updateArticle(id, formData);
      toast({ title: "Bericht bijgewerkt" });
      router.push("/admin/nieuws");
    }
  };

  const handleDelete = async () => {
    if (id) {
      await DataService.deleteArticle(id);
      toast({ title: "Verwijderd" });
      router.push("/admin/nieuws");
    }
  };

  if (loading) return <div className="p-10 text-center"><Loader2 className="animate-spin mx-auto" /></div>;
  if (!formData) return <div className="p-10 text-center">Bericht niet gevonden.</div>;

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
            <CardHeader><CardTitle>Inhoud</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Titel</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Bestemd voor Tak</Label>
                <Select value={formData.tak} onValueChange={(val: any) => setFormData({ ...formData, tak: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Algemeen', 'Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin'].map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Inhoud</Label>
                <Textarea className="min-h-[400px]" value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} required />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Afbeelding</CardTitle></CardHeader>
            <CardContent>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*" />
              {formData.imageurl ? (
                <div className="relative aspect-video rounded-lg overflow-hidden border">
                  <img src={formData.imageurl} className="w-full h-full object-cover" alt="" />
                  <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setFormData({ ...formData, imageurl: "" })}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="outline" className="w-full h-24 border-dashed" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon className="mr-2 h-4 w-4" /> Foto wijzigen
                </Button>
              )}
            </CardContent>
          </Card>
          <Button type="submit" className="w-full bg-primary"><Save className="mr-2 h-4 w-4" /> Opslaan</Button>
          <Button type="button" variant="outline" className="w-full text-destructive" onClick={handleDelete}><Trash2 className="mr-2 h-4 w-4" /> Verwijderen</Button>
        </div>
      </form>
    </div>
  );
}

export default function BewerkNieuwsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Laden...</div>}>
      <BewerkNieuwsContent />
    </Suspense>
  );
}