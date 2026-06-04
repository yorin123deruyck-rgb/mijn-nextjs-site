'use client';

import { createClient, isSupabaseConfigured } from '@/utils/supabase/client';
import { NewsArticle, ScoutsEvent, DocumentInfo, SiteSettings, TakInfo, UserAccount, Transaction, StickerSale } from './data-types';

const supabase = createClient();

const checkConfig = () => {
  if (!isSupabaseConfigured()) {
    return false;
  }
  return true;
};

const getPathFromUrl = (url: string, bucket: string) => {
  if (!url || !url.includes(bucket)) return null;
  try {
    const parts = url.split(`${bucket}/`);
    if (parts.length > 1) {
      return decodeURIComponent(parts[1]);
    }
  } catch (e) {
    return null;
  }
  return null;
};

/**
 * Helper to ensure a unique name by appending " nr X" if needed
 */
const getUniqueName = (name: string, existingNames: string[]) => {
  if (!existingNames.includes(name)) return name;
  let i = 2;
  while (existingNames.includes(`${name} nr ${i}`)) {
    i++;
  }
  return `${name} nr ${i}`;
};

export const DataService = {
  uploadFile: async (bucket: string, folder: string, file: File, oldUrl?: string) => {
    if (!checkConfig()) throw new Error("Database niet geconfigureerd");
    
    // Verwijder oud bestand als er een nieuwe upload is die een oude vervangt
    if (oldUrl) {
      const oldPath = getPathFromUrl(oldUrl, bucket);
      if (oldPath) {
        try {
          await supabase.storage.from(bucket).remove([oldPath]);
        } catch (e) {
          console.warn("Oud bestand kon niet worden verwijderd uit storage");
        }
      }
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const fullPath = folder ? `${folder}/${fileName}` : fileName;
    
    const { data, error } = await supabase.storage.from(bucket).upload(fullPath, file, {
      upsert: true,
      cacheControl: '3600'
    });
    
    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return publicUrl;
  },

  deleteFile: async (bucket: string, url: string) => {
    const path = getPathFromUrl(url, bucket);
    if (path) {
      await supabase.storage.from(bucket).remove([path]);
    }
  },

  /**
   * Krachtige helper om bestanden echt te downloaden in plaats van te openen.
   * Werkt door het bestand als blob op te halen en een tijdelijke link te maken.
   */
  downloadExternalFile: async (url: string, fileName: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Opruimen
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Fout bij forceren download:", err);
      // Fallback: open in nieuw venster als fetch mislukt (bijv CORS)
      window.open(url, '_blank');
    }
  },

  getUsers: async (): Promise<UserAccount[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('profiles').select('*').order('name', { ascending: true });
    if (error) throw error;
    return (data as any[]).map(u => ({
      id: u.id,
      email: u.email,
      name: u.name,
      roles: u.roles || [],
      takken: u.takken || [],
      istakleider: !!u.istakleider,
      createdat: u.createdat,
      phone: u.phone,
      imageurl: u.imageurl,
      bio: u.bio,
      cratecount: u.cratecount || 0,
      cratesset: u.cratesset || 0
    })) as UserAccount[];
  },
  
  addUser: async (user: UserAccount) => {
    const dbUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles,
      takken: user.takken,
      istakleider: user.istakleider,
      createdat: user.createdat,
      phone: user.phone,
      imageurl: user.imageurl,
      bio: user.bio,
      cratecount: user.cratecount || 0,
      cratesset: user.cratesset || 0
    };
    const { data, error } = await supabase.from('profiles').upsert([dbUser]).select().single();
    if (error) throw error;
    return data;
  },
  
  updateUser: async (id: string, updates: Partial<UserAccount>) => {
    const { error } = await supabase.from('profiles').update(updates).eq('id', id);
    if (error) throw error;
  },
  
  deleteUser: async (id: string) => {
    const { data: user } = await supabase.from('profiles').select('imageurl').eq('id', id).single();
    if (user?.imageurl) await DataService.deleteFile('images', user.imageurl);
    const { error } = await supabase.from('profiles').delete().eq('id', id);
    if (error) throw error;
  },

  getTakken: async (): Promise<TakInfo[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('takken').select('*').order('id', { ascending: true });
    if (error) throw error;
    return data as TakInfo[];
  },
  
  updateTak: async (id: string, updates: Partial<TakInfo>) => {
    const { error } = await supabase.from('takken').upsert({ ...updates, id }).eq('id', id);
    if (error) throw error;
  },

  getArticles: async (): Promise<NewsArticle[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('news').select('*').order('date', { ascending: false });
    if (error) throw error;
    return data as NewsArticle[];
  },
  
  getArticle: async (id: string) => {
    const { data, error } = await supabase.from('news').select('*').eq('id', id).single();
    if (error) return null;
    return data as NewsArticle;
  },
  
  addArticle: async (article: Omit<NewsArticle, 'id'>) => {
    // Haal bestaande titels op om unieke naam te garanderen
    const { data: existing } = await supabase.from('news').select('title');
    const titles = existing?.map(e => e.title) || [];
    const finalTitle = getUniqueName(article.title, titles);

    const { data, error } = await supabase.from('news').insert([{
      ...article,
      title: finalTitle
    }]).select().single();
    if (error) throw error;
    return data;
  },
  
  updateArticle: async (id: string, updates: Partial<NewsArticle>) => {
    const { error } = await supabase.from('news').update(updates).eq('id', id);
    if (error) throw error;
  },
  
  deleteArticle: async (id: string) => {
    const { data: art } = await supabase.from('news').select('imageurl').eq('id', id).single();
    if (art?.imageurl) await DataService.deleteFile('images', art.imageurl);
    const { error } = await supabase.from('news').delete().eq('id', id);
    if (error) throw error;
  },

  getEvents: async (): Promise<ScoutsEvent[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('events').select('*').order('date', { ascending: true });
    if (error) throw error;
    return data as ScoutsEvent[];
  },

  getEvent: async (id: string) => {
    const { data, error } = await supabase.from('events').select('*').eq('id', id).single();
    if (error) return null;
    return data as ScoutsEvent;
  },
  
  addEvent: async (event: Omit<ScoutsEvent, 'id'>) => {
    // Haal bestaande titels op om unieke naam te garanderen
    const { data: existing } = await supabase.from('events').select('title');
    const titles = existing?.map(e => e.title) || [];
    const finalTitle = getUniqueName(event.title, titles);

    const { data, error } = await supabase.from('events').insert([{
      ...event,
      title: finalTitle
    }]).select().single();
    if (error) throw error;
    return data;
  },
  
  updateEvent: async (id: string, updates: Partial<ScoutsEvent>) => {
    const { error } = await supabase.from('events').update(updates).eq('id', id);
    if (error) throw error;
  },
  
  deleteEvent: async (id: string) => {
    const { data: ev } = await supabase.from('events').select('imageurl').eq('id', id).single();
    if (ev?.imageurl) await DataService.deleteFile('images', ev.imageurl);
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
  },

  getDocuments: async (): Promise<DocumentInfo[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('documents').select('*').order('title', { ascending: true });
    if (error) throw error;
    return data as DocumentInfo[];
  },
  
  addDocument: async (document: Omit<DocumentInfo, 'id'>) => {
    // Ensure unique title
    const { data: existing } = await supabase.from('documents').select('title');
    const titles = existing?.map(e => e.title) || [];
    const finalTitle = getUniqueName(document.title, titles);

    const { data, error } = await supabase.from('documents').insert([{
      ...document,
      title: finalTitle
    }]).select().single();
    if (error) throw error;
    return data;
  },
  
  deleteDocument: async (id: string) => {
    const { data: doc } = await supabase.from('documents').select('fileurl').eq('id', id).single();
    if (doc?.fileurl) await DataService.deleteFile('documents', doc.fileurl);
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (error) throw error;
  },

  getTransactions: async (): Promise<Transaction[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('transactions').select('*').order('date', { ascending: false });
    if (error) throw error;
    return data as Transaction[];
  },
  
  addTransaction: async (transaction: Omit<Transaction, 'id'>) => {
    // Ensure unique description
    const { data: existing } = await supabase.from('transactions').select('description');
    const descriptions = existing?.map(e => e.description) || [];
    const finalDesc = getUniqueName(transaction.description, descriptions);

    const { data, error } = await supabase.from('transactions').insert([{
      ...transaction,
      description: finalDesc
    }]).select().single();
    if (error) throw error;
    return data;
  },
  
  deleteTransaction: async (id: string) => {
    const { data: tx } = await supabase.from('transactions').select('receipturl').eq('id', id).single();
    if (tx?.receipturl) await DataService.deleteFile('receipts', tx.receipturl);
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) throw error;
  },

  getStickerSales: async (): Promise<StickerSale[]> => {
    if (!checkConfig()) return [];
    const { data, error } = await supabase.from('stickers').select('*').order('date', { ascending: false });
    if (error) throw error;
    return data as StickerSale[];
  },
  
  addStickerSale: async (sale: Omit<StickerSale, 'id'>) => {
    const { data, error } = await supabase.from('stickers').insert([sale]).select().single();
    if (error) throw error;
    return data;
  },
  
  deleteStickerSale: async (id: string) => {
    const { error } = await supabase.from('stickers').delete().eq('id', id);
    if (error) throw error;
  },

  getSettings: async (): Promise<SiteSettings> => {
    if (!checkConfig()) return DataService.getDefaultSettings();
    const { data, error } = await supabase.from('settings').select('*').eq('id', 'main').single();
    if (error) {
      console.warn("Settings fetch error:", error);
      return DataService.getDefaultSettings();
    }
    return data as SiteSettings;
  },
  
  getDefaultSettings: (): SiteSettings => ({
    logourl: "https://picsum.photos/seed/scouts-logo/200/200",
    heroimageurl: "https://picsum.photos/seed/scouts-hero/1600/900",
    privacystatement: "Privacy info voor Scouts Heule.",
    address: "Schakeldries 45, 8501 Heule",
    emailgeneral: "info@scoutsheule.be",
    emailfinance: "financien@scoutsheule.be",
    beercrateprice: 15.00,
    transactioncategories: ['Lidgeld', 'Kamp', 'Evenement', 'Materiaal', 'Drank', 'Andere']
  }),
  
  updateSettings: async (updates: Partial<SiteSettings>) => {
    const { error } = await supabase.from('settings').upsert({ ...updates, id: 'main' }).eq('id', 'main');
    if (error) throw error;
  },

  clearYearData: async () => {
    if (!checkConfig()) throw new Error("Database niet geconfigureerd");
    const { error: tError } = await supabase.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: sError } = await supabase.from('stickers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { error: pError } = await supabase.from('profiles').update({ cratecount: 0, cratesset: 0 }).neq('name', 'Systeem');
    if (tError || sError || pError) throw new Error("Reset mislukt");
  }
};