export type Tak = 'Kapoenen' | 'Wekab' | "Jojo's" | 'Givers' | 'Jin' | 'Leiding' | 'Algemeen';

export type AccountRole = 'Leider' | 'Groepsleider' | 'Financien';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  roles: AccountRole[];
  takken: Tak[];
  istakleider: boolean;
  createdat: string;
  phone?: string;
  imageurl?: string;
  bio?: string;
  cratecount?: number; 
  cratesset?: number;  
}

export interface NewsArticle {
  id: string;
  title: string;
  content: string;
  tak: Tak;
  date: string;
  author: string;
  imageurl?: string;
  published: boolean;
}

export interface ScoutsEvent {
  id: string;
  title: string;
  date: string;
  takken: Tak[];
  location: string;
  description: string;
  imageurl?: string;
}

export interface TakInfo {
  id: Tak;
  name: string;
  agerange: string;
  description: string;
  logourl?: string;
  moodimageurl: string;
}

export interface DocumentInfo {
  id: string;
  title: string;
  description: string;
  fileurl: string;
  filename?: string;
  category: 'Administratie' | 'Kamp' | 'Informatie';
}

export type TransactionType = 'inkomst' | 'uitgave' | 'teruggave_leiding' | 'kosten_leiding';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string; 
  receipturl?: string;
  receiptfilename?: string;
  createdby: string;
  assignedtak?: Tak;
  assignedto?: string[];
  ispaidviabank: boolean;
}

export interface SiteSettings {
  logourl: string;
  heroimageurl: string;
  privacystatement: string;
  address: string;
  emailgeneral: string;
  emailfinance: string;
  beercrateprice: number;
  transactioncategories: string[];
}

export interface StickerSale {
  id: string;
  sellerid: string;
  sellername: string;
  amountlatten: number;
  totalstickers: number;
  totalprice: number;
  date: string;
}
