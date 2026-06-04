"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { NewsArticle } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

export default function NieuwsOverzichtPage() {
  const [newsList, setNewsList] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      try {
        const data = await DataService.getArticles();
        setNewsList(data.filter(a => a.published));
      } catch (err) {
        console.error("Fout bij laden nieuws:", err);
      }
      setLoading(false);
    };
    loadNews();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-headline font-bold mb-4">Nieuwsberichten</h1>
            <p className="text-primary-foreground/80 max-w-xl mx-auto">
              Blijf op de hoogte van alle belangrijke aankondigingen en verhalen vanuit onze scouts.
            </p>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {newsList.map((article) => (
                  <article key={article.id} className="bg-white rounded-xl overflow-hidden shadow-sm flex flex-col h-full group hover:shadow-md transition-all">
                    <div className="relative h-48">
                      <img 
                        src={article.imageurl || `https://picsum.photos/seed/news${article.id}/400/300`} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        alt={article.title} 
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-none">{article.tak}</Badge>
                        <span className="text-xs text-muted-foreground">{article.date}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">{article.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-6">
                        {article.content}
                      </p>
                      <div className="mt-auto pt-4 border-t">
                        <Button variant="ghost" className="p-0 h-auto text-primary font-bold hover:bg-transparent" asChild>
                          <Link href={`/nieuws/bericht?id=${article.id}`}>Lees meer <ArrowRight className="ml-2 w-4 h-4" /></Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
                {newsList.length === 0 && (
                  <div className="col-span-full text-center py-20 text-muted-foreground italic">
                    Er zijn momenteel geen nieuwsberichten beschikbaar.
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