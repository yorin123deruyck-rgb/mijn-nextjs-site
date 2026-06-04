"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, Loader2 } from "lucide-react";
import { UserAccount, TakInfo } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

export default function LeidingPage() {
  const [leadership, setLeadership] = useState<UserAccount[]>([]);
  const [takken, setTakken] = useState<TakInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [allUsers, tData] = await Promise.all([
        DataService.getUsers(),
        DataService.getTakken()
      ]);
      const activeLeiding = allUsers.filter(u => 
        u.roles?.some(r => r === 'Leider' || r === 'Groepsleider' || r === 'Financien')
      );
      setLeadership(activeLeiding);
      setTakken(tData || []);
      setLoading(false);
    };
    loadData();
  }, []);

  const getTakEmail = (takName: string) => {
    return takName.toLowerCase().replace(/['\s]/g, '') + "@scoutsheule.be";
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-20 bg-secondary/20">
          <div className="container mx-auto px-4 text-center space-y-6 max-w-4xl">
            <h1 className="text-5xl font-headline font-bold text-primary">Wie is de Leiding?</h1>
            <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
              Onze groep draait op het enthousiasme van een fantastische ploeg vrijwilligers. 
              Hieronder vind je de gezichten achter Scouts Heule.
            </p>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-4 max-w-7xl">
            <h2 className="text-3xl font-headline font-bold mb-16 text-center">Onze Leidingploeg</h2>
            
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 mb-24">
                {leadership.map((person) => (
                  <Card key={person.id} className="overflow-hidden border-none shadow-sm group hover:shadow-lg transition-all flex flex-col rounded-[2rem]">
                    <div className="aspect-square overflow-hidden relative">
                      <img 
                        src={person.imageurl || `https://picsum.photos/seed/${person.id}/400/400`} 
                        alt={person.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                        <a href={`mailto:${person.email}`} className="p-3 bg-white rounded-full text-primary hover:bg-primary hover:text-white transition-colors shadow-lg">
                          <Mail className="h-5 w-5" />
                        </a>
                        {person.phone && (
                          <a href={`tel:${person.phone}`} className="p-3 bg-white rounded-full text-primary hover:bg-primary hover:text-white transition-colors shadow-lg">
                            <Phone className="h-5 w-5" />
                          </a>
                        )}
                      </div>
                    </div>
                    <CardContent className="p-8 text-center flex-grow flex flex-col gap-2">
                      <h3 className="font-bold text-xl">{person.name}</h3>
                      <p className="text-sm text-primary font-bold uppercase tracking-wider">
                        {person.roles?.join(' & ') || 'Leiding'}
                      </p>
                      <p className="text-sm text-muted-foreground italic mb-4 line-clamp-3">"{person.bio || 'Altijd klaar voor een scouts-avontuur!'}"</p>
                      <div className="mt-auto pt-6 border-t border-dashed flex flex-col gap-2">
                        <div className="flex flex-wrap justify-center gap-1">
                          {person.takken?.map(tak => (
                            <span key={tak} className="text-[10px] font-bold bg-secondary py-1 px-3 rounded-full">
                              {tak}
                            </span>
                          ))}
                        </div>
                        <span className="text-sm font-medium text-muted-foreground">
                          {person.phone}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {leadership.length === 0 && (
                  <div className="col-span-full text-center py-20 text-muted-foreground italic">
                    Nog geen leiding geconfigureerd in het portaal.
                  </div>
                )}
              </div>
            )}

            <div className="bg-primary p-12 md:p-20 rounded-[4rem] text-white text-center space-y-12 max-w-6xl mx-auto shadow-xl">
              <div className="space-y-4">
                <h2 className="text-4xl font-headline font-bold">Contacteer onze takken</h2>
                <p className="max-w-2xl mx-auto text-white/80 text-lg">
                  Heb je een specifieke vraag voor de leiding van een tak? Stuur hen gerust een mailtje.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {takken.map((tak) => (
                  <div key={tak.id} className="bg-white/10 p-6 rounded-3xl backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-colors group">
                    <h4 className="font-bold text-xl mb-2 group-hover:scale-105 transition-transform">{tak.name}</h4>
                    <a href={`mailto:${getTakEmail(tak.name)}`} className="text-sm font-medium hover:underline text-white/90">
                      {getTakEmail(tak.name)}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}