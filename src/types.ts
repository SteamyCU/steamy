export type BrandId = string;

export interface Brand {
  id: BrandId;
  name: string;
  industry: string;
  description: string;
  audience: string;
  values: string[];
  logo: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    extra: string[];
  };
  typography: {
    headings: string;
    body: string;
  };
  contact?: {
    email?: string;
    phone?: string;
    website?: string;
    address?: string;
  };
  social?: {
    instagram?: string;
    tiktok?: string;
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
    pinterest?: string;
    threads?: string;
  };
  legal?: {
    taxId?: string;
    legalName?: string;
  };
  market?: {
    regions?: string[];
    languages?: string[];
    businessHours?: string;
  };
  strategy?: {
    hashtags?: string[];
    keywords?: string[];
    slogan?: string;
    competitors?: string[];
  };
  team?: {
    manager?: string;
    managerEmail?: string;
  };
  styleGuide: string;
  moodboard: string[];
  audio: {
    language: string;
    preferredVoiceId: string;
    accent: string;
    voiceTone: string;
    musicStyle: string;
    bpm: number;
  };
  stats: {
    images: number;
    videos: number;
    audios: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LibraryItem {
  id: string;
  type: 'image' | 'video' | 'audio';
  url: string;
  prompt: string;
  config: any;
  format: string;
  createdAt: string;
  brandId: string;
}

export interface HistoryItem {
  id: string;
  brandId: BrandId;
  action: string;
  details: string;
  createdAt: string;
}

export interface GeneratedAsset {
  id: string;
  brandId: string | null; // null si es "Global" (sin marca)
  type: 'image' | 'video' | 'audio' | 'multimodal';
  url: string; // data URL o blob url
  thumbnail?: string;
  prompt: string;
  config: any; // la config con la que se generó (formato, modo, voz, etc.)
  module: 'image' | 'video' | 'audio' | 'multimodal';
  createdAt: string;
}

export type ModuleType = 'profile' | 'home' | 'brands' | 'image' | 'video' | 'audio' | 'multimodal' | 'library' | 'history' | 'settings' | 'brand-workspace' | 'social';
export type FormatId = '9:16' | '16:9' | '1:1' | '4:5' | '2:3';

export const IMAGE_FORMATS = [
  { id: '9:16', name: 'Story / Reel' },
  { id: '16:9', name: 'Paisaje / YouTube' },
  { id: '1:1', name: 'Cuadrado / Post' },
  { id: '4:5', name: 'Retrato / Post' },
  { id: '2:3', name: 'Pinterest' },
];

