"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, ShoppingCart, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataService } from "@/app/lib/data-service";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState("https://picsum.photos/seed/scouts-logo/200/200");
  
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await DataService.getSettings();
        if (settings?.logourl) {
          setLogoUrl(settings.logourl);
          
          // Dynamisch de favicon in het browsertabblad bijwerken
          const links = document.querySelectorAll("link[rel*='icon']");
          links.forEach(link => {
            (link as HTMLLinkElement).href = settings.logourl;
          });
          
          // Ook apple-touch-icon bijwerken voor mobiele apparaten
          const appleLink = document.querySelector("link[rel='apple-touch-icon']") as HTMLLinkElement;
          if (appleLink) {
            appleLink.href = settings.logourl;
          }
        }
      } catch (err) {
        console.warn("Kon instellingen niet laden voor Navbar");
      }
    };
    loadSettings();
    
    // Luister naar custom events voor branding updates
    const handleBrandingUpdate = () => loadSettings();
    window.addEventListener('branding-update', handleBrandingUpdate);
    return () => window.removeEventListener('branding-update', handleBrandingUpdate);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Takken", href: "/takken" },
    { name: "Kalender", href: "/kalender" },
    { name: "Documenten", href: "/documenten" },
    { name: "Leiding", href: "/leiding" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-8 max-w-7xl">
        <div className="flex h-24 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center">
              <div className="relative w-20 h-20 flex items-center justify-center pt-1 drop-shadow-sm">
                <img 
                  src={logoUrl} 
                  alt="Scouts Heule Logo" 
                  className="max-w-full max-h-full object-contain"
                  key={logoUrl}
                  onError={(e) => {
                    e.currentTarget.src = "https://placehold.co/200x200?text=LOGO";
                  }}
                />
              </div>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex md:items-center md:gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                {link.name}
              </Link>
            ))}
            <div className="flex items-center gap-2 ml-4">
              <Button asChild variant="default" size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-full px-6">
                <Link href="/lid-worden">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Lid worden
                </Link>
              </Button>
              <Button asChild variant="default" size="sm" className="bg-accent hover:bg-accent/90 text-white rounded-full px-6">
                <a href="https://shop.scoutsheule.be/" target="_blank">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Webshop
                </a>
              </Button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-foreground"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden border-t bg-background p-4 space-y-4 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-lg font-medium"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="grid grid-cols-1 gap-2 pt-4">
              <Button asChild variant="default" className="w-full justify-start bg-primary text-white" onClick={() => setIsOpen(false)}>
                <Link href="/lid-worden">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Lid worden
                </Link>
              </Button>
              <Button asChild variant="default" className="w-full justify-start bg-accent text-white">
                <a href="https://shop.scoutsheule.be/" target="_blank">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Webshop
                </a>
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
