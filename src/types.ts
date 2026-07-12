export interface Source {
  title: string;
  url: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface MetaVariant {
  text: string;
  pxWidth: number;
}

export interface GenerationResult {
  title: string;
  summary: string;
  keyFacts: string[];
  article: string;
  faqs: FAQ[];
  metaTitles: MetaVariant[];
  metaDescriptions: MetaVariant[];
  keywordSuggestions: string[];
  conclusion: string;
  sources: Source[];
}

export interface SEOSection {
  title: string;
  items: string[];
}

export interface ProgressStep {
  id: string;
  label: string;
  icon: any;
}

export interface WordCountOption {
  label: string;
  value: string;
}

export type ContentLength = string;
export type Tone = 'professional' | 'conversational' | 'authoritative';

export interface GenerationSettings {
  length: ContentLength;
  h2Count: number;
  h3Count: number;
  h4Count: number;
  keywords?: string;
  model: string;
}

export type InputMode = 'topic' | 'keywords' | 'optimize';
