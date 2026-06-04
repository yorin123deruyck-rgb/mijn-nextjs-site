"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar as CalendarIcon, MapPin, Filter, Loader2 } from "lucide-react";
import Link from "next/link";
import { Tak, ScoutsEvent } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

export default function KalenderPage() {
  const [filter, setFilter] = useState<Tak | 'Alle'>('Alle');
  const [events, setEvents] = useState<ScoutsEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      const data = await DataService.getEvents();
      setEvents(data);
      setLoading(false);
    };
    loadEvents();
  }, []);

  const filteredEvents = filter === 'Alle' 
    ? events 
    : events.filter(e => e.takken?.includes(filter));

  const categories: (Tak | 'Alle')[] = ['Alle', 'Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin', 'Algemeen'];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 max-w-7xl">
            <h1 className="text-5xl font-headline font-bold mb-4">Kalender</h1>
            <p className="text-primary-foreground/80 max-w-xl">
              Bekijk hier alle geplande activiteiten. Gebruik de filters om specifiek voor jouw tak te zoeken.
            </p>
          </div>
        </section>

        <section className="py-12 bg-background">
          <div className="container mx-auto px-8 max-w-7xl">
            <div className="flex flex-wrap gap-2 mb-12">
              <div className="flex items-center gap-2 mr-4 text-sm font-bold text-muted-foreground uppercase tracking-widest">
                <Filter className="h-4 w-4" /> Filter:
              </div>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                    filter === cat 
                      ? 'bg-accent border-accent text-white shadow-md' 
                      : 'bg-white border-border text-muted-foreground hover:border-primary/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-6">
                {filteredEvents.length > 0 ? (
                  filteredEvents.map((event) => {
                    const date = new Date(event.date);
                    return (
                      <Card key={event.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-0 flex flex-col md:flex-row">
                          <div className="bg-secondary/30 p-8 flex flex-col items-center justify-center text-center min-w-[140px] border-b md:border-b-0 md:border-r">
                            <span className="text-primary font-bold text-3xl">{date.getDate()}</span>
                            <span className="text-muted-foreground font-bold uppercase text-xs">{date.toLocaleString('nl-BE', { month: 'short' })}</span>
                            <span className="text-muted-foreground text-xs mt-1">{date.getFullYear()}</span>
                          </div>
                          
                          {event.imageurl && (
                            <div className="w-full md:w-48 h-48 md:h-auto relative shrink-0">
                              <img src={event.imageurl} className="w-full h-full object-cover" alt={event.title} />
                            </div>
                          )}

                          <div className="p-8 flex-grow space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex flex-wrap gap-1 mr-2">
                                {event.takken?.map(tak => (
                                  <Badge key={tak} variant="outline" className="text-primary border-primary">{tak}</Badge>
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" /> {date.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <span className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {event.location}
                              </span>
                            </div>
                            <h3 className="text-2xl font-bold">{event.title}</h3>
                            <p className="text-muted-foreground whitespace-pre-line">{event.description}</p>
                          </div>
                          <div className="p-8 flex items-center justify-end md:justify-center border-t md:border-t-0 md:border-l">
                            <Button className="bg-primary hover:bg-primary/90" asChild>
                               <Link href="/contact">Vragen?</Link>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                ) : (
                  <div className="text-center py-20 border-2 border-dashed rounded-3xl text-muted-foreground bg-white/50">
                    Geen activiteiten gevonden voor deze filter.
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}