"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Save, ArrowLeft, Image as ImageIcon, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { DataService } from "@/app/lib/data-service";
import { Tak } from "@/app/lib/data-types";

const TAKKEN_LIST: Tak[] = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin', 'Leiding', 'Algemeen'];

export default function NieuwEventPage() {
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    takken: [] as Tak[],
    date: "",
    time: "14:00",
    location: "Scoutsterrein",
    description: "",
    imageUrl: ""
  });

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const fileName = `${Date.now()}-${file.name}`;
        const url = await DataService.uploadFile('images', `events/${fileName}`, file);
        setFormData(prev => ({ ...prev, imageUrl: url }));
        toast({ title: "Event afbeelding geüpload" });
      } catch (err) {
        toast({ title: "Upload mislukt", variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const toggleTak = (tak: Tak) => {
    setFormData(prev => {
      const isSelected = prev.takken.includes(tak);
      return {
        ...prev,
        takken: isSelected 
          ? prev.takken.filter(t => t !== tak)
          : [...prev.takken, tak]
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.takken.length === 0) {
      toast({
        title: "Geen tak geselecteerd",
        description: "Selecteer ten minste één tak voor dit event.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await DataService.addEvent({
        title: formData.title,
        takken: formData.takken,
        date: `${formData.date}T${formData.time}:00`,
        location: formData.location,
        description: formData.description,
        imageurl: formData.imageUrl
      });

      toast({
        title: "Event opgeslagen",
        description: "De activiteit is toegevoegd aan de cloud kalender.",
      });
      router.push("/admin/kalender");
    } catch (err) {
      toast({ title: "Opslaan mislukt", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/kalender"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-3xl font-bold font-headline">Event inplannen</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details (Supabase Cloud)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titel van de activiteit</Label>
              <Input 
                id="title" 
                placeholder="Bv. Bosspel, Zwemmen, ..." 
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
                      checked={formData.takken.includes(tak)}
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
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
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
                placeholder="Wat gaan we doen?" 
                className="h-32"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Afbeelding (Optioneel)</Label>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleImageChange} accept="image/*" />
              {formData.imageUrl ? (
                <div className="relative aspect-video rounded-lg overflow-hidden border">
                  <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setFormData(prev => ({ ...prev, imageUrl: "" }))}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <Button type="button" variant="outline" className="w-full h-20 border-dashed" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                  {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ImageIcon className="mr-2 h-4 w-4" />}
                  {isUploading ? "Bezig met uploaden..." : "Foto toevoegen"}
                </Button>
              )}
            </div>

            <Button type="submit" className="w-full bg-primary" disabled={!formData.title || isSubmitting || isUploading}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
              Opslaan in kalender
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}