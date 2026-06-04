"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, User, Loader2 } from "lucide-react";
import Link from "next/link";
import { NewsArticle } from "@/app/lib/data-types";
import { DataService } from "@/app/lib/data-service";

function NewsDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadArticle = async () => {
      setLoading(true);
      if (id) {
        try {
          const data = await DataService.getArticle(id);
          setArticle(data);
        } catch (err) {
          console.error("Fout bij laden bericht:", err);
        }
      }
      setLoading(false);
    };
    loadArticle();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!article || !article.published) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-20">
        <p className="text-muted-foreground">Bericht niet gevonden of niet meer gepubliceerd.</p>
        <Button asChild variant="outline">
          <Link href="/nieuws">Terug naar overzicht</Link>
        </Button>
      </div>
    );
  }

  return (
    <article className="container mx-auto px-4 max-w-4xl py-24">
      <Button variant="ghost" asChild className="mb-8 -ml-4 text-muted-foreground hover:text-primary">
        <Link href="/nieuws">
          <ArrowLeft className="mr-2 h-4 w-4" /> Terug naar overzicht
        </Link>
      </Button>

      <div className="space-y-6">
        <div className="space-y-4">
          <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-sm px-4 py-1">
            {article.tak}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-headline font-bold leading-tight">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-muted-foreground text-sm border-b pb-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {article.date}
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              door {article.author}
            </div>
          </div>
        </div>

        {article.imageurl && (
          <div className="aspect-video w-full overflow-hidden rounded-3xl shadow-lg">
            <img 
              src={article.imageurl} 
              alt={article.title} 
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="prose prose-lg max-w-none prose-primary prose-headings:font-headline prose-headings:font-bold">
          <p className="text-xl leading-relaxed whitespace-pre-line">
            {article.content}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function NieuwsDetailPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Suspense fallback={<div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
          <NewsDetailContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}