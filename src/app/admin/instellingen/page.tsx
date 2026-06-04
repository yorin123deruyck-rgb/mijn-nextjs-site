"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataService } from "@/app/lib/data-service";
import { useToast } from "@/hooks/use-toast";
import { Upload, Trash2, Image as ImageIcon, UserPlus, Shield, Loader2, Edit2, Save, X, AlertTriangle, RefreshCw, Phone, User, Check, Crown } from "lucide-react";
import { Tak, SiteSettings, TakInfo, UserAccount, AccountRole } from "@/app/lib/data-types";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/utils/supabase/client";

const AVAILABLE_ROLES: AccountRole[] = ['Leider', 'Groepsleider', 'Financien'];
const TAKKEN_LIST: Tak[] = ['Kapoenen', 'Wekab', "Jojo's", 'Givers', 'Jin'];

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const supabase = createClient();
  
  const [localSettings, setLocalSettings] = useState<SiteSettings | null>(null);
  const [takken, setTakken] = useState<TakInfo[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<UserAccount>>({});

  const [newUser, setNewUser] = useState({ 
    email: "", 
    password: "", 
    name: "",
    roles: [] as AccountRole[], 
    takken: [] as Tak[],
    istakleider: false,
    imageurl: "",
    phone: "",
    bio: ""
  });
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const newUserImageRef = useRef<HTMLInputElement>(null);
  const editUserImageRef = useRef<HTMLInputElement>(null);
  const takImageInputRef = useRef<HTMLInputElement>(null);
  const [activeTakId, setActiveTakId] = useState<string | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [sData, tData, uData] = await Promise.all([
          DataService.getSettings(),
          DataService.getTakken(),
          DataService.getUsers()
        ]);
        setLocalSettings(sData);
        setTakken(tData);
        setUsers(uData);
      } catch (err: any) {
        console.error("Fout bij laden van data:", err);
        toast({ title: "Laden mislukt", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, [toast]);

  const refreshUsers = async () => {
    const data = await DataService.getUsers();
    setUsers(data);
  };

  const handleAutoSaveSettings = async (updates: Partial<SiteSettings>) => {
    try {
      await DataService.updateSettings(updates);
      setLocalSettings(prev => prev ? { ...prev, ...updates } : null);
      toast({ title: "Opgeslagen" });
      window.dispatchEvent(new Event('branding-update'));
    } catch (err: any) {
      toast({ title: "Fout bij opslaan", description: err.message, variant: "destructive" });
    }
  };

  const handleStorageFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: keyof SiteSettings) => {
    const file = e.target.files?.[0];
    if (file && localSettings) {
      setIsUploading(true);
      try {
        const oldUrl = localSettings[field] as string;
        const folder = field === 'logourl' ? 'branding/logo' : 'branding/hero';
        const url = await DataService.uploadFile('images', folder, file, oldUrl);
        
        await handleAutoSaveSettings({ [field]: url });
        toast({ title: "Afbeelding bijgewerkt" });
      } catch (err: any) {
        toast({ title: "Upload mislukt", description: err.message, variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleUserImageChange = async (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const oldUrl = isNew ? undefined : editFormData.imageurl;
        const url = await DataService.uploadFile('images', 'users', file, oldUrl);
        if (isNew) {
          setNewUser(prev => ({ ...prev, imageurl: url }));
        } else {
          setEditFormData(prev => ({ ...prev, imageurl: url }));
        }
        toast({ title: "Foto geüpload" });
      } catch (err: any) {
        toast({ title: "Upload mislukt", description: err.message, variant: "destructive" });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleTakImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeTakId) {
      setIsUploading(true);
      try {
        const takData = takken.find(t => t.id === activeTakId);
        const url = await DataService.uploadFile('images', 'takken', file, takData?.moodimageurl);
        await handleUpdateTak(activeTakId, { moodimageurl: url });
        toast({ title: "Tak foto bijgewerkt" });
      } catch (err: any) {
        toast({ title: "Upload mislukt", description: err.message, variant: "destructive" });
      } finally {
        setIsUploading(false);
        setActiveTakId(null);
      }
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.email || !newUser.password || newUser.roles.length === 0) {
      toast({ title: "Incomplete info", description: "Email, wachtwoord en minimaal één rol zijn verplicht.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newUser.email,
        password: newUser.password,
        options: { data: { full_name: newUser.name } }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("Geen user data ontvangen");

      await DataService.addUser({
        id: authData.user.id,
        email: newUser.email,
        name: newUser.name || newUser.email.split('@')[0],
        roles: newUser.roles,
        takken: newUser.takken,
        istakleider: newUser.istakleider,
        imageurl: newUser.imageurl || `https://picsum.photos/seed/${authData.user.id}/400/400`,
        createdat: new Date().toISOString(),
        cratecount: 0,
        cratesset: 0,
        phone: newUser.phone,
        bio: newUser.bio
      });

      setNewUser({ email: "", password: "", name: "", roles: [], takken: [], istakleider: false, imageurl: "", phone: "", bio: "" });
      toast({ title: "Leiding toegevoegd", description: "Het account en profiel zijn aangemaakt." });
      await refreshUsers();
    } catch (error: any) {
      toast({ title: "Fout bij aanmaken", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async () => {
    if (editingUserId && editFormData) {
      try {
        await DataService.updateUser(editingUserId, editFormData);
        setEditingUserId(null);
        toast({ title: "Profiel bijgewerkt" });
        await refreshUsers();
        window.dispatchEvent(new Event('finance-update'));
      } catch (err: any) {
        toast({ title: "Fout bij bijwerken", description: err.message, variant: "destructive" });
      }
    }
  };

  const handleDeleteUser = async (user: UserAccount) => {
    try {
      await DataService.deleteUser(user.id);
      toast({ title: "Gebruiker verwijderd" });
      await refreshUsers();
    } catch (err: any) {
      toast({ title: "Verwijderen mislukt", description: err.message, variant: "destructive" });
    }
  };

  const handleUpdateTak = async (id: string, updates: Partial<TakInfo>) => {
    try {
      await DataService.updateTak(id, updates);
      const updated = await DataService.getTakken();
      setTakken(updated);
      toast({ title: "Tak bijgewerkt" });
    } catch (err: any) {
      toast({ title: "Fout bij tak update", description: err.message, variant: "destructive" });
    }
  };

  const handleClearAllData = async () => {
    try {
      await DataService.clearYearData();
      await refreshUsers();
      toast({ title: "Jaarlijkse reset voltooid" });
      window.dispatchEvent(new Event('finance-update'));
    } catch (err: any) {
      toast({ title: "Reset mislukt", description: err.message, variant: "destructive" });
    }
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /><p className="mt-4 text-muted-foreground">Instellingen laden...</p></div>;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">Portaal Instellingen</h1>
        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">Live Sync Actief</Badge>
      </div>

      <Tabs defaultValue="algemeen">
        <TabsList className="bg-muted w-full justify-start overflow-x-auto h-auto p-1">
          <TabsTrigger value="algemeen" className="py-2">Branding & Info</TabsTrigger>
          <TabsTrigger value="takken" className="py-2">Takken</TabsTrigger>
          <TabsTrigger value="gebruikers" className="py-2">Leidingbeheer</TabsTrigger>
        </TabsList>

        <TabsContent value="algemeen" className="space-y-6 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm">
              <CardHeader><CardTitle className="text-lg">Website Branding</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-muted-foreground">App Logo</Label>
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 border rounded-xl bg-white p-3 flex items-center justify-center overflow-hidden shadow-inner">
                      <img src={localSettings?.logourl} className="max-w-full max-h-full object-contain" alt="Logo" key={localSettings?.logourl} />
                    </div>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm" onClick={() => logoInputRef.current?.click()} disabled={isUploading}>
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="mr-2 h-4 w-4" />}
                        Logo Wijzigen
                      </Button>
                    </div>
                    <input type="file" ref={logoInputRef} className="hidden" onChange={(e) => handleStorageFileChange(e, 'logourl')} accept="image/*" />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-dashed">
                  <Label className="text-muted-foreground">Achtergrond Homepage (Hero)</Label>
                  <div className="relative aspect-video rounded-2xl overflow-hidden border bg-muted shadow-sm group">
                    <img src={localSettings?.heroimageurl} className="w-full h-full object-cover" alt="Hero" key={localSettings?.heroimageurl} />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button variant="secondary" size="sm" onClick={() => heroInputRef.current?.click()} disabled={isUploading}>
                        <ImageIcon className="mr-2 h-4 w-4" /> Wijzig Foto
                      </Button>
                    </div>
                    <input type="file" ref={heroInputRef} className="hidden" onChange={(e) => handleStorageFileChange(e, 'heroimageurl')} accept="image/*" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader><CardTitle className="text-lg">Contact & Informatie</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>E-mail Algemeen</Label>
                  <Input 
                    value={localSettings?.emailgeneral} 
                    onBlur={(e) => handleAutoSaveSettings({ emailgeneral: e.target.value })} 
                    onChange={(e) => setLocalSettings(prev => prev ? { ...prev, emailgeneral: e.target.value } : null)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>E-mail Financiën</Label>
                  <Input 
                    value={localSettings?.emailfinance} 
                    onBlur={(e) => handleAutoSaveSettings({ emailfinance: e.target.value })} 
                    onChange={(e) => setLocalSettings(prev => prev ? { ...prev, emailfinance: e.target.value } : null)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Adres Scoutsterreinen</Label>
                  <Input 
                    value={localSettings?.address} 
                    onBlur={(e) => handleAutoSaveSettings({ address: e.target.value })} 
                    onChange={(e) => setLocalSettings(prev => prev ? { ...prev, address: e.target.value } : null)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Privacyverklaring</Label>
                  <Textarea 
                    className="h-32 text-sm leading-relaxed" 
                    value={localSettings?.privacystatement} 
                    onBlur={(e) => handleAutoSaveSettings({ privacystatement: e.target.value })} 
                    onChange={(e) => setLocalSettings(prev => prev ? { ...prev, privacystatement: e.target.value } : null)} 
                  />
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="pt-6 border-t border-dashed">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/5">
                  <RefreshCw className="mr-2 h-4 w-4" /> Jaarlijkse Database Reset
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Gegevens wissen?</AlertDialogTitle>
                  <AlertDialogDescription>Dit verwijdert alle transacties en stickers om een nieuw jaar te starten. Dit kan niet ongedaan worden gemaakt.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuleren</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAllData} className="bg-destructive">Ja, wis alle jaar-data</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </TabsContent>

        <TabsContent value="takken" className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TAKKEN_LIST.map((takId) => {
              const takData = takken.find(t => t.id === takId);
              return (
                <Card key={takId} className="border-none shadow-sm overflow-hidden">
                  <CardHeader className="bg-primary/5 rounded-t-lg">
                    <CardTitle className="text-primary">{takId}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Sfeerfoto</Label>
                      <div className="relative aspect-video rounded-xl overflow-hidden border bg-muted group">
                        <img 
                          src={takData?.moodimageurl || "https://placehold.co/600x400?text=Geen+foto"} 
                          className="w-full h-full object-cover" 
                          alt={takId} 
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            onClick={() => {
                              setActiveTakId(takId);
                              takImageInputRef.current?.click();
                            }}
                          >
                            <ImageIcon className="mr-2 h-4 w-4" /> Wijzig Foto
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-xs uppercase font-bold text-muted-foreground">Leeftijdsgroep</Label>
                       <Input 
                        defaultValue={takData?.agerange} 
                        onBlur={(e) => handleUpdateTak(takId, { agerange: e.target.value })} 
                        placeholder="Bv. 6-8 jaar" 
                       />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold text-muted-foreground">Beschrijving</Label>
                      <Textarea 
                        defaultValue={takData?.description} 
                        onBlur={(e) => handleUpdateTak(takId, { description: e.target.value })} 
                        className="h-24 text-sm"
                        placeholder="Korte omschrijving..." 
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <input type="file" ref={takImageInputRef} className="hidden" onChange={handleTakImageChange} accept="image/*" />
        </TabsContent>

        <TabsContent value="gebruikers" className="pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader><CardTitle className="text-lg">Huidige Leidingploeg</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead>Naam</TableHead>
                        <TableHead>Takken</TableHead>
                        <TableHead className="text-right">Acties</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id} className="group transition-colors">
                          <TableCell className="flex items-center gap-3 py-4">
                            <div className="w-10 h-10 rounded-full overflow-hidden border bg-muted flex items-center justify-center">
                              {user.imageurl ? (
                                <img src={user.imageurl} className="w-full h-full object-cover" alt="" />
                              ) : (
                                <User className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1">
                                <span className="font-bold">{user.name}</span>
                                {user.istakleider && <Crown className="h-3 w-3 text-orange-500" title="Takleider" />}
                              </div>
                              <span className="text-[10px] text-muted-foreground truncate max-w-[150px]">{user.email}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {user.takken?.map(tak => (
                                <Badge key={tak} variant="secondary" className="text-[9px] px-1.5 py-0">{tak}</Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingUserId(user.id); setEditFormData(user); }}>
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteUser(user)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {editingUserId && (
                <Card className="border-primary/20 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
                  <CardHeader className="bg-primary/5 flex flex-row items-center justify-between border-b">
                    <div>
                      <CardTitle>Profiel Bewerken: {editFormData.name}</CardTitle>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setEditingUserId(null)}><X className="h-4 w-4" /></Button>
                  </CardHeader>
                  <CardContent className="space-y-8 pt-8">
                    <div className="flex gap-8 items-center">
                      <div className="w-24 h-24 rounded-2xl border overflow-hidden bg-muted">
                        <img src={editFormData.imageurl} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div className="space-y-3">
                        <Button variant="outline" size="sm" onClick={() => editUserImageRef.current?.click()} disabled={isUploading}>
                          {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ImageIcon className="mr-2 h-4 w-4" />}
                          Nieuwe foto
                        </Button>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id="edit-takleider" 
                            checked={editFormData.istakleider} 
                            onCheckedChange={(checked) => setEditFormData({...editFormData, istakleider: !!checked})} 
                          />
                          <Label htmlFor="edit-takleider">Takleider status</Label>
                        </div>
                      </div>
                      <input type="file" ref={editUserImageRef} className="hidden" onChange={(e) => handleUserImageChange(e, false)} accept="image/*" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Volledige Naam</Label>
                        <Input value={editFormData.name} onChange={e => setEditFormData({...editFormData, name: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label>Telefoonnummer</Label>
                        <Input value={editFormData.phone || ""} onChange={e => setEditFormData({...editFormData, phone: e.target.value})} placeholder="04xx..." />
                      </div>
                    </div>

                    <div className="space-y-4">
                       <Label className="text-xs uppercase font-bold text-primary">Rollen</Label>
                       <div className="flex flex-wrap gap-4">
                         {AVAILABLE_ROLES.map(role => (
                           <div key={role} className="flex items-center space-x-2">
                             <Checkbox 
                               id={`edit-role-${role}`} 
                               checked={editFormData.roles?.includes(role)} 
                               onCheckedChange={() => {
                                 const current = editFormData.roles || [];
                                 const next = current.includes(role) ? current.filter(r => r !== role) : [...current, role];
                                 setEditFormData({...editFormData, roles: next});
                               }} 
                             />
                             <label htmlFor={`edit-role-${role}`} className="text-sm font-medium">{role}</label>
                           </div>
                         ))}
                       </div>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-xs uppercase font-bold text-primary">Takken</Label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {TAKKEN_LIST.map(tak => (
                          <div key={tak} className="flex items-center space-x-2 bg-muted/20 px-3 py-2 rounded-xl border border-dashed">
                            <Checkbox id={`edit-tak-${tak}`} checked={editFormData.takken?.includes(tak)} onCheckedChange={() => {
                              const current = editFormData.takken || [];
                              const next = current.includes(tak) ? current.filter(t => t !== tak) : [...current, tak];
                              setEditFormData({...editFormData, takken: next});
                            }} />
                            <label htmlFor={`edit-tak-${tak}`} className="text-xs font-medium">{tak}</label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Bio</Label>
                      <Textarea value={editFormData.bio || ""} onChange={e => setEditFormData({...editFormData, bio: e.target.value})} className="h-20 text-sm" />
                    </div>

                    <Button onClick={handleSaveEdit} className="w-full bg-primary" disabled={isUploading}>
                      <Save className="mr-2 h-5 w-5" /> Opslaan
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            <Card className="lg:col-span-2 h-fit bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">Nieuwe Leiding Toevoegen</CardTitle>
                <CardDescription>Vul direct alle gegevens in voor het nieuwe lid.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateUser} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs">Naam</Label>
                        <Input value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} placeholder="Voornaam Achternaam" required className="bg-white" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">E-mail</Label>
                        <Input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="naam@scoutsheule.be" required className="bg-white" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Wachtwoord</Label>
                        <Input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="Min. 6 tekens" required className="bg-white" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Telefoonnummer</Label>
                        <Input value={newUser.phone} onChange={e => setNewUser({...newUser, phone: e.target.value})} placeholder="04xx..." className="bg-white" />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs">Profielfoto</Label>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full border bg-white flex items-center justify-center overflow-hidden">
                            {newUser.imageurl ? <img src={newUser.imageurl} className="w-full h-full object-cover" /> : <User className="text-muted-foreground" />}
                          </div>
                          <Button type="button" variant="outline" size="sm" onClick={() => newUserImageRef.current?.click()}>Upload</Button>
                          <input type="file" ref={newUserImageRef} className="hidden" onChange={(e) => handleUserImageChange(e, true)} accept="image/*" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs">Bio</Label>
                        <Textarea value={newUser.bio} onChange={e => setNewUser({...newUser, bio: e.target.value})} placeholder="Korte quote of bio..." className="h-24 bg-white" />
                      </div>

                      <div className="flex items-center space-x-2 pt-2">
                        <Checkbox 
                          id="new-takleider" 
                          checked={newUser.istakleider} 
                          onCheckedChange={(checked) => setNewUser({...newUser, istakleider: !!checked})} 
                        />
                        <Label htmlFor="new-takleider" className="text-xs font-bold text-orange-600">Is Takleider?</Label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-dashed">
                    <div className="space-y-3">
                      <Label className="text-xs uppercase font-bold text-primary">Rollen</Label>
                      <div className="space-y-2">
                        {AVAILABLE_ROLES.map(role => (
                          <div key={role} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`role-${role}`} 
                              checked={newUser.roles.includes(role)} 
                              onCheckedChange={() => {
                                const next = newUser.roles.includes(role) ? newUser.roles.filter(r => r !== role) : [...newUser.roles, role];
                                setNewUser({...newUser, roles: next});
                              }} 
                            />
                            <label htmlFor={`role-${role}`} className="text-sm font-medium">{role}</label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-xs uppercase font-bold text-primary">Takken</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {TAKKEN_LIST.map(tak => (
                          <div key={tak} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`tak-${tak}`} 
                              checked={newUser.takken.includes(tak)} 
                              onCheckedChange={() => {
                                const next = newUser.takken.includes(tak) ? newUser.takken.filter(t => t !== tak) : [...newUser.takken, tak];
                                setNewUser({...newUser, takken: next});
                              }} 
                            />
                            <label htmlFor={`tak-${tak}`} className="text-sm font-medium">{tak}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full bg-primary h-12 text-lg" disabled={isSubmitting || isUploading}>
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Shield className="mr-2 h-5 w-5" />}
                    Account & Profiel Aanmaken
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
