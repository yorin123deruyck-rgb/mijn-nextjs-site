import { TakInfo, NewsArticle, ScoutsEvent, DocumentInfo, SiteSettings, UserAccount, Transaction, StickerSale } from './data-types';

export const TAKKEN: TakInfo[] = [
  {
    id: 'Kapoenen',
    name: 'Kapoenen',
    ageRange: '6 - 8 jaar',
    description: 'Bij de kapoenen zetten kinderen hun eerste stappen in de scouts. Spelen, ontdekken en fantasie staan centraal.',
    moodImageUrl: 'https://picsum.photos/seed/kids1/600/400'
  },
  {
    id: 'Wekab',
    name: 'Wekab',
    ageRange: '8 - 11 jaar',
    description: 'De Wekabs trekken de natuur in, leren samenwerken en beleven de gekste avonturen in het bos.',
    moodImageUrl: 'https://picsum.photos/seed/team1/600/400'
  },
  {
    id: "Jojo's",
    name: "Jojo's",
    ageRange: '11 - 14 jaar',
    description: "Jongverkenners en jonggidsen (Jojo's) houden van actie. Ze leren technieken en gaan op zoek naar hun grenzen.",
    moodImageUrl: 'https://picsum.photos/seed/adv1/600/400'
  },
  {
    id: 'Givers',
    name: 'Givers',
    ageRange: '14 - 17 jaar',
    description: 'Bij de Givers draait het om vriendschap voor het leven. Ze plannen hun eigen kamp en ontdekken de wereld.',
    moodImageUrl: 'https://picsum.photos/seed/camp1/600/400'
  },
  {
    id: 'Jin',
    name: 'Jin',
    ageRange: '17 - 18 jaar',
    description: 'Jinners bereiden zich voor op het leiding-zijn. Ze werken een year lang aan een groot project of reis.',
    moodImageUrl: 'https://picsum.photos/seed/lead1/600/400'
  }
];

export const NEWS: NewsArticle[] = [
  {
    id: '1',
    title: 'Inschrijvingen voor het nieuwe scoutsjaar geopend!',
    content: 'Het is weer zover! Vanaf vandaag kun je je inschrijven voor een nieuw jaar vol avontuur bij Scouts Heule. Wees er snel bij, want sommige takken zitten snel vol.',
    tak: 'Algemeen',
    date: '2024-08-25',
    author: 'Groepsleiding',
    imageUrl: 'https://picsum.photos/seed/news1/800/400',
    published: true
  }
];

export const EVENTS: ScoutsEvent[] = [
  {
    id: 'e1',
    title: 'Startdag Scouts Heule',
    date: '2024-09-08T14:00:00',
    takken: ['Algemeen'],
    location: 'Scoutsterrein, Schakeldries 45',
    description: 'De grote start van het nieuwe jaar! Iedereen welkom vanaf 14u.'
  }
];

export const DOCUMENTS: DocumentInfo[] = [
  {
    id: 'd1',
    title: 'Medische Fiche 2024-2025',
    description: 'Verplicht in te vullen voor elk lid voor aanvang van het scoutsjaar.',
    fileUrl: '#',
    category: 'Administratie'
  }
];

export const USERS: UserAccount[] = [
  { id: 'u1', email: 'groepsleiding@scoutsheule.be', name: 'Voornaam Achternaam', roles: ['Groepsleider'], takken: ['Algemeen'], isTakleider: false, createdAt: '2024-01-01', bio: 'Verantwoordelijke voor de algemene werking.', crateCount: 0, cratesSet: 0 },
  { id: 'u2', email: 'leiding.kapoenen@scoutsheule.be', name: 'Voornaam Achternaam', roles: ['Leider'], takken: ['Kapoenen'], isTakleider: true, createdAt: '2024-01-02', bio: 'Leiding bij de kleinste telgen.', crateCount: 1, cratesSet: 0 },
  { id: 'u3', email: 'leiding.wekabs@scoutsheule.be', name: 'Voornaam Achternaam', roles: ['Leider'], takken: ['Wekab'], isTakleider: false, createdAt: '2024-02-15', bio: 'Altijd klaar voor een bosspel.', crateCount: 0, cratesSet: 0 }
];

export const TRANSACTIONS: Transaction[] = [
  { id: 't1', date: '2024-09-01', description: 'Lidgeld 2024-2025', amount: 1250.00, type: 'inkomst', category: 'Lidgeld', createdBy: 'Financien', isPaidViaBank: true, assignedTak: 'Algemeen' },
  { id: 't2', date: '2024-09-05', description: 'Aankoop nieuw spelmateriaal', amount: -245.50, type: 'kosten_leiding', category: 'Materiaal', createdBy: 'Groepsleiding', isPaidViaBank: true, assignedTak: 'Wekab' },
  { id: 't3', date: '2024-09-10', description: 'Opbrengst wafelbak', amount: 840.20, type: 'inkomst', category: 'Evenement', createdBy: 'Financien', isPaidViaBank: false, assignedTak: 'Jin' }
];

export const STICKER_SALES: StickerSale[] = [];

export const DEFAULT_SETTINGS: SiteSettings = {
  logoUrl: "https://picsum.photos/seed/scouts-logo/200/200",
  heroImageUrl: "https://picsum.photos/seed/scouts-hero/1600/900",
  privacyStatement: "Wij gaan zorgvuldig om met uw persoonsgegevens. De medische fiche wordt enkel geraadpleegd door de bevoegde leiding tijdens kampen en weekends en wordt na het scoutsjaar vernietigd of teruggegeven.",
  address: "Schakeldries 45, 8501 Heule",
  emailGeneral: "info@scoutsheule.be",
  emailFinance: "financien@scoutsheule.be",
  beerCratePrice: 15.00,
  transactionCategories: ['Lidgeld', 'Kamp', 'Evenement', 'Materiaal', 'Drank', 'Andere']
};
