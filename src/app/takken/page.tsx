"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { TakInfo, UserAccount } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";
import { Mail, Loader2 } from "lucide-react";

export default function TakkenPage() {
  const [takken, setTakken] = useState<TakInfo[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [tData, uData] = await Promise.all([
        DataService.getTakken(),
        DataService.getUsers()
      ]);
      setTakken(tData || []);
      setUsers(uData || []);
      setLoading(false);
    };
    loadData();
  }, []);

  const getTakEmail = (takName: string) => {
    return takName.toLowerCase().replace(/['\s]/g, '') + "@scoutsheule.be";
  };

  const getTakAnchor = (takId: string) => {
    return takId.toLowerCase().replace(/['\s]/g, '');
  };

  const order = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin'];
  const sortedTakken = [...takken].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-20 bg-secondary/20">
          <div className="container mx-auto px-4 text-center space-y-4 max-w-4xl">
            <h1 className="text-5xl font-headline font-bold text-primary">Onze Takken</h1>
            <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
              Bij Scouts Heule is er plaats voor iedereen tussen 6 en 18 jaar. 
              Ontdek hieronder welke groep bij jouw leeftijd past en wat we daar allemaal uitsteken.
            </p>
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center py-40">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : (
          <div className="container mx-auto px-4 py-20 space-y-32 max-w-6xl">
            {sortedTakken.map((tak, index) => {
              const takLeiding = users.filter(u => u.takken?.includes(tak.id));
              const takAnchor = getTakAnchor(tak.id);
              
              return (
                <section 
                  key={tak.id} 
                  id={takAnchor} 
                  className="space-y-12 scroll-mt-24"
                >
                  <div className={`flex flex-col gap-12 items-center ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                    <div className="w-full md:w-1/2 space-y-6">
                      <div className="space-y-2">
                        <Badge className="bg-accent text-white border-none px-4 py-1 font-bold">{tak.agerange}</Badge>
                        <h2 className="text-4xl md:text-5xl font-headline font-bold">{tak.name}</h2>
                      </div>
                      <p className="text-lg text-muted-foreground leading-relaxed">
                        {tak.description}
                      </p>
                      <div className="pt-6 border-t border-dashed border-primary/20 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm uppercase tracking-wider text-primary">Werking</h4>
                          <p className="text-sm text-muted-foreground">
                            {tak.id === 'Kapoenen' || tak.id === 'Wekab' 
                              ? 'Elke zondag van 14u tot 16u30 aan onze lokalen.' 
                              : 'Elke zondag van 14u tot 17u aan onze lokalen.'}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm uppercase tracking-wider text-primary">Contact</h4>
                          <a href={`mailto:${getTakEmail(tak.name)}`} className="text-sm font-bold text-accent hover:underline flex items-center gap-2">
                            <Mail className="h-4 w-4" /> {getTakEmail(tak.name)}
                          </a>
                        </div>
                      </div>
                    </div>
                    <div className="w-full md:w-1/2">
                      <div className="relative rounded-[2.5rem] overflow-hidden shadow-xl aspect-video md:aspect-[4/3] group">
                        <img 
                          src={tak.moodimageurl || `https://picsum.photos/seed/${tak.id}/600/400`} 
                          alt={tak.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                        <div className="absolute bottom-8 left-8 flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center font-bold text-primary shadow-xl text-xl">
                            {tak.name[0]}
                          </div>
                          <span className="text-white font-bold text-2xl drop-shadow-md">{tak.name}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-10 bg-secondary/10 p-8 md:p-16 rounded-[3rem]">
                    <h3 className="text-3xl font-headline font-bold text-center">De leiding van de {tak.name}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
                      {takLeiding.map((member) => (
                        <div key={member.id} className="text-center space-y-4 group">
                          <div className="aspect-square rounded-[2rem] overflow-hidden border-4 border-white shadow-md mx-auto w-24 sm:w-32 md:w-full">
                            <img 
                              src={member.imageurl || `https://picsum.photos/seed/${member.id}/400/400`} 
                              alt={member.name} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                            />
                          </div>
                          <div className="flex flex-col">
                            <p className="font-bold text-base">{member.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                              {member.istakleider ? 'Takleider' : member.roles?.join(' & ')}
                            </p>
                          </div>
                        </div>
                      ))}
                      {takLeiding.length === 0 && (
                        <div className="col-span-full text-center text-muted-foreground italic py-8">
                          Nog geen leiding toegewezen aan deze tak in het portaal.
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}