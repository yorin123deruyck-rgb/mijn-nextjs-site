
"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, MapPin, Instagram, Facebook, MessageCircle, Wallet, Info, Loader2, Phone, UserCheck } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { UserAccount, SiteSettings, TakInfo } from "@/app/lib/data-types";

export default function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [leadership, setLeadership] = useState<UserAccount[]>([]);
  const [takken, setTakken] = useState<TakInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [sData, uData, tData] = await Promise.all([
          DataService.getSettings(),
          DataService.getUsers(),
          DataService.getTakken()
        ]);
        setSettings(sData);
        setLeadership(uData || []);
        setTakken(tData || []);
      } catch (err) {
        console.error("Fout bij laden contactpagina:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const groepsleiding = leadership.filter(l => l.roles?.includes('Groepsleider'));

  const getTakEmail = (takName: string) => {
    return takName.toLowerCase().replace(/['\s]/g, '') + "@scoutsheule.be";
  };

  if (loading || !settings) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  const mapEmbedUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2516.483161686772!2d3.2359419160533!3d50.859231979532824!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c339794d07d6d1%3A0x89e0018f3a383d47!2sSchakeldries%2045%2C%208501%20Kortrijk!5e0!3m2!1snl!2sbe!4v1700000000000!5m2!1snl!2sbe`;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-16 bg-background">
          <div className="container mx-auto px-8 max-w-7xl">
            <div className="max-w-5xl mx-auto space-y-16">
              <div className="text-center space-y-4">
                <h1 className="text-5xl font-headline font-bold text-primary">Contacteer ons</h1>
                <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                  Heb je een vraag over een inschrijving, een activiteit of onze werking? 
                  We helpen je graag verder.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="text-center p-6 border-none shadow-sm hover:shadow-md transition-shadow bg-blue-50/50">
                  <CardContent className="pt-6 space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                      <Mail className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-xl">Algemeen</h3>
                    <p className="text-xs text-muted-foreground">Voor algemene info en vragen.</p>
                    <a href={`mailto:${settings.emailgeneral}`} className="text-primary font-bold hover:underline block truncate">{settings.emailgeneral}</a>
                  </CardContent>
                </Card>

                <Card className="text-center p-6 border-none shadow-sm hover:shadow-md transition-shadow bg-orange-50/50">
                  <CardContent className="pt-6 space-y-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600">
                      <Wallet className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-xl">Financiën</h3>
                    <p className="text-xs text-muted-foreground">Lidgeld, facturen en attesten.</p>
                    <a href={`mailto:${settings.emailfinance}`} className="text-orange-600 font-bold hover:underline block truncate">{settings.emailfinance}</a>
                  </CardContent>
                </Card>

                <Card className="text-center p-6 border-none shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="pt-6 space-y-4">
                    <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto text-accent">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-xl">Locatie</h3>
                    <p className="text-xs text-muted-foreground">Onze terreinen en lokalen.</p>
                    <span className="font-bold block text-sm">{settings.address}</span>
                  </CardContent>
                </Card>

                <Card className="text-center p-6 border-none shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="pt-6 space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                      <MessageCircle className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-xl">Sociale Media</h3>
                    <p className="text-xs text-muted-foreground">Volg onze dagelijkse werking.</p>
                    <div className="flex justify-center gap-2">
                      <a href="https://www.facebook.com/scoutsheule" target="_blank" rel="noopener noreferrer" className="p-2 bg-secondary rounded-full hover:bg-primary hover:text-white transition-colors" title="Facebook"><Facebook className="h-4 w-4" /></a>
                      <a href="https://www.instagram.com/scoutsheule/" target="_blank" rel="noopener noreferrer" className="p-2 bg-secondary rounded-full hover:bg-primary hover:text-white transition-colors" title="Instagram"><Instagram className="h-4 w-4" /></a>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                      <UserCheck className="h-3 w-3" /> Verantwoordelijken
                    </div>
                    <h2 className="text-4xl font-headline font-bold">De Groepsleiding</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Onze groepsleiding coördineert de hele werking van de scouts. Voor officiële documenten of dringende zaken kun je hen rechtstreeks contacteren.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    {groepsleiding.map((member) => (
                      <div key={member.id} className="flex items-center gap-5 bg-white p-5 rounded-2xl border shadow-sm group hover:border-primary/40 transition-colors">
                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary/20 shrink-0">
                          <img src={member.imageurl || `https://picsum.photos/seed/${member.id}/400/400`} className="w-full h-full object-cover" alt={member.name} />
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-bold text-lg">{member.name}</h4>
                          <div className="flex flex-col gap-1 mt-1">
                            <a href={`mailto:${member.email}`} className="text-sm text-primary hover:underline flex items-center gap-2">
                              <Mail className="h-3.5 w-3.5" /> {member.email}
                            </a>
                            {member.phone && (
                              <a href={`tel:${member.phone}`} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5" /> {member.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {groepsleiding.length === 0 && (
                      <p className="text-sm italic text-muted-foreground p-4 bg-muted/30 rounded-xl">Geen groepsleiding geconfigureerd in het portaal.</p>
                    )}
                  </div>

                  <div className="pt-8 space-y-6">
                    <h3 className="text-2xl font-headline font-bold border-b pb-2">Takken Contact</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {takken.map((tak) => (
                        <div key={tak.id} className="bg-secondary/10 p-4 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                          <h4 className="font-bold text-sm text-primary mb-1">{tak.name}</h4>
                          <a href={`mailto:${getTakEmail(tak.name)}`} className="text-xs text-muted-foreground hover:text-primary hover:underline font-medium flex items-center gap-2">
                            <Mail className="h-3 w-3" /> {getTakEmail(tak.name)}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <h2 className="text-3xl font-headline font-bold">Vind ons hier</h2>
                    <div className="rounded-[2.5rem] overflow-hidden h-[350px] border shadow-inner bg-muted">
                      <iframe
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        marginHeight={0}
                        marginWidth={0}
                        src={mapEmbedUrl}
                        title="Google Maps"
                        className="grayscale-[0.2] contrast-[1.1]"
                      ></iframe>
                    </div>
                    <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold">Bezoekadres:</p>
                        <p className="text-sm text-muted-foreground">{settings.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8 text-center border-t border-dashed">
                <p className="text-xs text-muted-foreground italic flex items-center justify-center gap-2">
                  <Info className="h-3 w-3" />
                  Onze lokalen en terreinen zijn <span className="font-bold">niet te huur</span> voor externe feesten of weekends.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
