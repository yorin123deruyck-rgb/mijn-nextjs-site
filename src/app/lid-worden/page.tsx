
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, UserPlus, UserCheck, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function LidWordenPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-24 bg-primary text-white text-center">
          <div className="container mx-auto px-4 max-w-3xl space-y-6">
            <h1 className="text-5xl font-headline font-bold">Lid worden bij Scouts Heule</h1>
            <p className="text-xl text-white/80 leading-relaxed">
              Klaar voor een jaar vol avontuur? Of je nu een nieuwsgierig nieuw lid bent of een trouwe scout die zich opnieuw inschrijft, hier vind je alle info.
            </p>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
              {/* Nieuw Lid */}
              <div className="bg-white p-10 rounded-3xl shadow-sm border-2 border-accent/10 space-y-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <UserPlus size={160} />
                </div>
                <div className="space-y-4">
                  <Badge className="bg-accent text-white">VOOR NIEUWE LEDEN</Badge>
                  <h2 className="text-3xl font-headline font-bold">Ik wil eens proberen</h2>
                </div>
                <ul className="space-y-4 text-muted-foreground">
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />
                    <span>Kom 3 keer gratis proberen voor je beslist.</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />
                    <span>Inschrijven kan vanaf het jaar waarin je 6 wordt.</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />
                    <span>Geen uniform nodig de eerste weken.</span>
                  </li>
                </ul>
                <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-lg rounded-full" asChild>
                  <a href="https://inschrijven.scoutsheule.be/" target="_blank">Inschrijven als nieuw lid</a>
                </Button>
              </div>

              {/* Bestaand Lid */}
              <div className="bg-white p-10 rounded-3xl shadow-sm border-2 border-primary/10 space-y-8 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <UserCheck size={160} />
                </div>
                <div className="space-y-4">
                  <Badge className="bg-primary text-white">VOOR BESTAANDE LEDEN</Badge>
                  <h2 className="text-3xl font-headline font-bold">Herinschrijving</h2>
                </div>
                <ul className="space-y-4 text-muted-foreground">
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Bevestig je lidmaatschap voor het nieuwe jaar.</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Update je gegevens (adres, gsm-nummer, allergieën).</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span>Betaal het lidgeld eenvoudig online.</span>
                  </li>
                </ul>
                <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-lg rounded-full" asChild>
                   <a href="https://inschrijven.scoutsheule.be/" target="_blank">Mijn account beheren</a>
                </Button>
              </div>
            </div>

            <div className="max-w-4xl mx-auto space-y-12">
              <div className="text-center space-y-4">
                <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto" />
                <h2 className="text-4xl font-headline font-bold">Veelgestelde vragen</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <h4 className="font-bold text-lg">Hoeveel kost het lidmaatschap?</h4>
                  <p className="text-muted-foreground">Het lidgeld voor een heel jaar bedraagt €58. Hierin zit de verzekering van Scouts & Gidsen Vlaanderen en een bijdrage voor de werking van onze groep.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-lg">Wat is "Scouting op Maat"?</h4>
                  <p className="text-muted-foreground">Financiële drempels mogen een kind nooit tegenhouden om naar de scouts te komen. We hebben verschillende regelingen voor wie het wat moeilijker heeft. Spreek gerust de groepsleiding aan.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-lg">Wanneer is er werking?</h4>
                  <p className="text-muted-foreground">In principe elke zondag van 14u tot 17u (voor Kapoenen en Wekab tot 16u30). Check zeker onze kalender voor speciale dagen zoals weekends of daguitstappen.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-lg">Waar koop ik een uniform?</h4>
                  <p className="text-muted-foreground">Onze eigen Scouts Heule truien, T-shirts en de das kun je bij ons kopen in onze webshop. De officiële scoutsbroek en hemd koop je in de Hopper winkel.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
