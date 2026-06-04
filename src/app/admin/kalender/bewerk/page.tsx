"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Save, ArrowLeft, Trash2, Image as ImageIcon, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { ScoutsEvent, Tak } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

const TAKKEN_LIST: Tak[] = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin', 'Leiding', 'Algemeen'];

function BewerkEventContent() {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvent = async () => {
      if (!id) return;
      setLoading(true);
      const event = await DataService.getEvent(id);
      if (event) {
        const fullDate = new Date(event.date);
        setFormData({
          ...event,
          dateOnly: event.date.split('T')[0],
          time: fullDate.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })
        });
      }
      setLoading(false);
    };
    loadEvent();
  }, [id]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && id) {
      try {
        const url = await DataService.uploadFile('images', `events/${id}`, file, formData.imageurl);
        setFormData((prev: any) => ({ ...prev, imageurl: url }));
        toast({ title: "Foto geüpload" });
      } catch (err) {
        toast({ title: "Upload mislukt", variant: "destructive" });
      }
    }
  };

  const toggleTak = (tak: Tak) => {
    if (!formData) return;
    const currentTakken = formData.takken || [];
    const isSelected = currentTakken.includes(tak);
    setFormData({
      ...formData,
      takken: isSelected 
        ? currentTakken.filter((t: string) => t !== tak)
        : [...currentTakken, tak]
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData && id) {
      await DataService.updateEvent(id, {
        title: formData.title,
        takken: formData.takken,
        location: formData.location,
        description: formData.description,
        date: `${formData.dateOnly}T${formData.time}:00`,
        imageurl: formData.imageurl
      });
      toast({ title: "Opgeslagen" });
      router.push("/admin/kalender");
    }
  };

  const handleDelete = async () => {
    if (id) {
      await DataService.deleteEvent(id);
      toast({ title: "Verwijderd" });
      router.push("/admin/kalender");
    }
  };

  if (loading) return <div className="p-10 text-center"><Loader2 className="animate-spin mx-auto" /></div>;
  if (!formData) return <div className="p-10 text-center">Event niet gevonden.</div>;

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/kalender"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Event Bewerken</h1>
      </div>

      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
            </div>

            <div className="space-y-3">
              <Label>Bestemd voor Tak(ken)</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border p-4 rounded-lg bg-muted/20">
                {TAKKEN_LIST.map((tak) => (
                  <div key={tak} className="flex items-center space-x-2">
                    <Checkbox id={`tak-${tak}`} checked={formData.takken?.includes(tak)} onCheckedChange={() => toggleTak(tak)} />
                    <label htmlFor={`tak-${tak}`} className="text-sm font-medium cursor-pointer">{tak}</label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Datum</Label>
                <Input type="date" value={formData.dateOnly} onChange={(e) => setFormData({ ...formData, dateOnly: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Uur</Label>
                <Input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Locatie</Label>
              <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Beschrijving</Label>
              <Textarea className="h-32" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Afbeelding</Label>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*" />
              {formData.imageurl ? (
                <div className="relative aspect-video rounded-lg overflow-hidden border">
                  <img src={formData.imageurl} className="w-full h-full object-cover" alt="" />
                  <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setFormData({ ...formData, imageurl: "" })}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="outline" className="w-full h-20 border-dashed" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon className="mr-2 h-4 w-4" /> Foto wijzigen
                </Button>
              )}
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <Button type="submit" className="w-full bg-primary">Opslaan</Button>
              <Button type="button" variant="outline" className="text-destructive border-destructive/20" onClick={handleDelete}>Verwijderen</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function BewerkEventPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Laden...</div>}>
      <BewerkEventContent />
    </Suspense>
  );
}