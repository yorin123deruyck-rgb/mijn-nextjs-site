"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Save, ArrowLeft, Trash2, Image as ImageIcon, X } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useParams } from "next/navigation";
import { ScoutsEvent, Tak } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

const TAKKEN_LIST: Tak[] = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin', 'Leiding', 'Algemeen'];

export default function BewerkEventPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<ScoutsEvent> & { time: string, dateOnly: string } | null>(null);

  useEffect(() => {
    const loadEvent = async () => {
      const event = await DataService.getEvent(params.id as string);
      if (event) {
        const fullDate = new Date(event.date);
        setFormData({
          ...event,
          dateOnly: event.date.split('T')[0],
          time: fullDate.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })
        });
      } else {
        toast({
          title: "Niet gevonden",
          description: "Dit event bestaat niet meer.",
          variant: "destructive"
        });
        router.push("/admin/kalender");
      }
    };
    loadEvent();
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

  const toggleTak = (tak: Tak) => {
    if (!formData) return;
    const currentTakken = formData.takken || [];
    const isSelected = currentTakken.includes(tak);
    setFormData({
      ...formData,
      takken: isSelected 
        ? currentTakken.filter(t => t !== tak)
        : [...currentTakken, tak]
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData && params.id) {
      if (!formData.takken || formData.takken.length === 0) {
        toast({
          title: "Geen tak geselecteerd",
          description: "Selecteer ten minste één tak voor dit event.",
          variant: "destructive"
        });
        return;
      }

      await DataService.updateEvent(params.id as string, {
        title: formData.title,
        takken: formData.takken,
        location: formData.location,
        description: formData.description,
        date: `${formData.dateOnly}T${formData.time}:00`,
        imageUrl: formData.imageUrl
      });
      toast({
        title: "Wijzigingen opgeslagen",
        description: "De activiteit is bijgewerkt.",
      });
      router.push("/admin/kalender");
    }
  };

  const handleDelete = async () => {
    if (params.id) {
      await DataService.deleteEvent(params.id as string);
      toast({ title: "Verwijderd", description: "Event is verwijderd." });
      router.push("/admin/kalender");
    }
  };

  if (!formData) return <div className="p-10 text-center">Event laden...</div>;

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/kalender"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Event Bewerken</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input 
                id="title" 
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-3">
              <Label>Bestemd voor Tak(ken)</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border p-4 rounded-lg bg-muted/20">
                {TAKKEN_LIST.map((tak) => (
                  <div key={tak} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`tak-${tak}`} 
                      checked={formData.takken?.includes(tak) || false}
                      onCheckedChange={() => toggleTak(tak)}
                    />
                    <label htmlFor={`tak-${tak}`} className="text-sm font-medium leading-none cursor-pointer">
                      {tak}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Datum</Label>
                <Input 
                  id="date" 
                  type="date" 
                  value={formData.dateOnly}
                  onChange={(e) => setFormData({ ...formData, dateOnly: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Uur</Label>
                <Input 
                  id="time" 
                  type="time" 
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Locatie</Label>
              <Input 
                id="location" 
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Beschrijving</Label>
              <Textarea 
                id="description" 
                className="h-32"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Afbeelding</Label>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*" />
              {formData.imageUrl ? (
                <div className="relative aspect-video rounded-lg overflow-hidden border">
                  <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setFormData(prev => prev ? ({ ...prev, imageUrl: "" }) : null)}>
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
              <Button type="submit" className="w-full bg-primary">
                <Save className="mr-2 h-4 w-4" /> Wijzigingen opslaan
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="w-full text-destructive border-destructive/20 hover:bg-destructive/10"
                onClick={handleDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Event verwijderen
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
