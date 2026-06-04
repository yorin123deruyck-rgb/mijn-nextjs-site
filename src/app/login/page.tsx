"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useToast } from "@/hooks/use-toast";
import { Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasConfig, setHasConfig] = useState(true);
  const { toast } = useToast();
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    // Check of de variabelen aanwezig zijn (ingebakken tijdens build)
    setHasConfig(isSupabaseConfigured());
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !hasConfig) return;
    
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      toast({
        title: "Inloggen gelukt",
        description: "Welkom bij het portaal.",
      });
      
      router.push("/admin");
    } catch (error: any) {
      toast({
        title: "Fout bij inloggen",
        description: error.message || "Kon geen verbinding maken met de database.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-20 px-4 bg-secondary/10">
        <Card className="w-full max-w-md shadow-xl border-none">
          <CardHeader className="text-center space-y-2">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 text-primary">
              <Lock className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-headline font-bold">Leiding Portaal</CardTitle>
            <CardDescription>Meld je aan om de website te beheren</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!hasConfig && (
              <Alert variant="destructive" className="bg-destructive/5 border-destructive/20">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="font-bold">Configuratie ontbreekt (Build Error)</AlertTitle>
                <AlertDescription className="text-xs space-y-2">
                  <p>De Supabase URL of API Key was leeg toen de site werd gebouwd.</p>
                  <p className="font-bold">Oplossing:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Bouw je lokaal? Zorg dat er een <strong>.env</strong> bestand is met de juiste keys voordat je <code className="bg-black/10 px-1">npm run build</code> uitvoert.</li>
                    <li>Gebruik je GitHub/Vercel? Voeg de variabelen toe aan de <strong>Environment Variables</strong> van je project.</li>
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mailadres</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="naam@scoutsheule.be" 
                    className="pl-10 h-11"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting || !hasConfig}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Wachtwoord</Label>
                <Input 
                  id="password" 
                  type="password" 
                  className="h-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isSubmitting || !hasConfig}
                />
              </div>
              <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-bold" disabled={isSubmitting || !hasConfig}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Bezig met inloggen...
                  </>
                ) : "Inloggen"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
