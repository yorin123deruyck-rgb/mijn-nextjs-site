"use client";

import Link from "next/link";
import { Facebook, Instagram, Mail, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { DataService } from "@/app/lib/data-service";
import { SiteSettings } from "@/app/lib/data-types";

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      const sData = await DataService.getSettings();
      setSettings(sData);
    };
    loadSettings();
    
    const handleBrandingUpdate = () => loadSettings();
    window.addEventListener('branding-update', handleBrandingUpdate);
    return () => window.removeEventListener('branding-update', handleBrandingUpdate);
  }, []);

  if (!settings) return null;

  return (
    <footer className="bg-secondary/30 border-t py-12">
      <div className="container mx-auto px-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src={settings.logourl} className="h-8 w-auto" alt="Logo" onError={(e) => e.currentTarget.style.display = 'none'} />
              <h3 className="text-xl font-headline font-bold text-primary">Scouts Heule</h3>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Al sinds jaar en dag de plek waar Heulse jongeren samen avonturen beleven, 
              grenzen verleggen en vriendschappen voor het leven smeden.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.facebook.com/scoutsheule" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors" 
                title="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="https://www.instagram.com/scoutsheule/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors" 
                title="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="https://chat.whatsapp.com/HoEvr9cVeWL9mPseRAyrS4" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors" 
                title="WhatsApp"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-4">Snelle Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/takken" className="hover:text-primary transition-colors">Onze Takken</Link></li>
              <li><Link href="/kalender" className="hover:text-primary transition-colors">Kalender</Link></li>
              <li><Link href="/lid-worden" className="hover:text-primary transition-colors">Lid worden</Link></li>
              <li><a href="https://shop.scoutsheule.be/" target="_blank" className="hover:text-primary transition-colors">Webshop</a></li>
              <li><Link href="/documenten" className="hover:text-primary transition-colors">Documenten</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href={`mailto:${settings.emailgeneral}`} className="hover:text-primary">{settings.emailgeneral}</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href={`mailto:${settings.emailfinance}`} className="hover:text-primary">{settings.emailfinance}</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Scouts Heule. Alle rechten voorbehouden.</p>
          <Link href="/login" className="flex items-center gap-1 hover:text-primary transition-colors">
            <Lock className="h-3 w-3" /> Leiding Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
