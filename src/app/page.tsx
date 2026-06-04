"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Calendar, Info, MapPin } from "lucide-react";
import Link from "next/link";
import { NewsArticle, SiteSettings } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

export default function Home() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [newsList, setNewsList] = useState<NewsArticle[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [sData, aData] = await Promise.all([
          DataService.getSettings(),
          DataService.getArticles()
        ]);
        setSettings(sData);
        setNewsList(aData.filter(a => a.published).slice(0, 2));
      } catch (err) {
        console.error("Fout bij laden homepage data:", err);
      }
    };
    loadData();
    
    const handleBrandingUpdate = () => loadData();
    window.addEventListener('branding-update', handleBrandingUpdate);
    return () => window.removeEventListener('branding-update', handleBrandingUpdate);
  }, []);

  if (!settings) return <div className="p-10 text-center">Laden...</div>;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src={settings.heroimageurl} 
              alt="Scouts Heule Hero"
              className="w-full h-full object-cover brightness-50"
              key={settings.heroimageurl}
            />
          </div>
          <div className="container relative z-10 mx-auto px-8 max-w-7xl text-center text-white space-y-6">
            <Badge className="bg-primary text-white border-none px-4 py-1 text-sm font-headline tracking-wider">
              VAN KAMPVUUR TOT AVONTUUR
            </Badge>
            <h1 className="text-5xl md:text-7xl font-headline font-bold leading-tight">
              Welkom bij <span className="text-primary-foreground">Scouts Heule</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-white/90">
              Beleef elke week de zotste avonturen, maak vrienden voor het leven en ontdek de natuur in al zijn glorie. 
              Klaar om de wereld te ontdekken?
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-8">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 text-lg font-headline">
                <Link href="/lid-worden">Lid worden</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 border-white text-white rounded-full px-8 text-lg font-headline">
                <Link href="/takken">Onze Takken</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Intro & CTAs Grid */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-8 max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="bg-white border-none shadow-sm hover:shadow-md transition-shadow group rounded-3xl overflow-hidden">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Calendar className="text-primary w-6 h-6" />
                  </div>
                  <CardTitle className="font-headline font-bold">Kalender</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-sm">Blijf op de hoogte van alle werkingen, weekends en kampen.</p>
                  <Button variant="link" className="p-0 text-primary font-bold" asChild>
                    <Link href="/kalender">Bekijk de agenda <ArrowRight className="ml-2 w-4 h-4" /></Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white border-none shadow-sm hover:shadow-md transition-shadow group rounded-3xl overflow-hidden">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Info className="text-accent w-6 h-6" />
                  </div>
                  <CardTitle className="font-headline font-bold">Documenten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-sm">Download hier alle belangrijke documenten, kampboekjes en medische fiches.</p>
                  <Button variant="link" className="p-0 text-accent font-bold" asChild>
                    <Link href="/documenten">Naar de downloads <ArrowRight className="ml-2 w-4 h-4" /></Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white border-none shadow-sm hover:shadow-md transition-shadow group rounded-3xl overflow-hidden">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <MapPin className="text-primary w-6 h-6" />
                  </div>
                  <CardTitle className="font-headline font-bold">Locatie</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-sm">Je vindt ons elke zondag op ons terrein in Heule. Kom gerust eens langs!</p>
                  <Button variant="link" className="p-0 text-primary font-bold" asChild>
                    <Link href="/contact">Routebeschrijving <ArrowRight className="ml-2 w-4 h-4" /></Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Recent Updates / News */}
        <section className="py-20 bg-secondary/20">
          <div className="container mx-auto px-8 max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div className="space-y-2">
                <Badge variant="outline" className="text-primary border-primary">NIEUWS</Badge>
                <h2 className="text-4xl font-headline font-bold">Laatste Berichten</h2>
              </div>
              <Button asChild variant="outline" className="rounded-full px-6">
                <Link href="/nieuws">Alle berichten</Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {newsList.map((article) => (
                <article key={article.id} className="bg-white rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row h-full group hover:shadow-md transition-all">
                  <div className="w-full md:w-2/5 relative h-48 md:h-auto overflow-hidden">
                    <img 
                      src={article.imageurl || `https://picsum.photos/seed/news${article.id}/400/300`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      alt={article.title} 
                    />
                  </div>
                  <div className="p-8 md:w-3/5 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-none">{article.tak}</Badge>
                      <span className="text-xs text-muted-foreground">{article.date}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{article.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-6">
                      {article.content}
                    </p>
                    <div className="mt-auto">
                      <Button variant="ghost" className="p-0 h-auto text-primary font-bold hover:bg-transparent" asChild>
                        <Link href={`/nieuws/bericht?id=${article.id}`}>Lees meer <ArrowRight className="ml-2 w-4 h-4" /></Link>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
              {newsList.length === 0 && (
                <div className="col-span-2 text-center py-20 text-muted-foreground italic bg-white/50 rounded-3xl border-2 border-dashed">
                  Er zijn momenteel geen nieuwsberichten beschikbaar.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}