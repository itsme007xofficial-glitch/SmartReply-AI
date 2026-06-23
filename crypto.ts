export interface TranslationHistoryItem {
  id: string;
  originalText: string;
  rewrittenText: string;
  sourceLang: string;
  targetLang: string;
  mode: 'casual-to-professional' | 'professional-to-casual';
  length: 'short' | 'detailed';
  intensity: 'mild' | 'balanced' | 'assertive';
  font?: string;
  timestamp: number;
}

export interface SyncData {
  userId: string;
  passphraseHash: string; // Hash of the E2E passphrase for authentication if syncing
  encryptedHistory: string; // Encrypted JSON string of HistoryItem[]
  encryptedSettings: string; // Encrypted JSON string of settings
  updatedAt: number;
}

export interface PrivacySettings {
  enableE2E: boolean;
  passphrase: string;
  autoDeleteAge: 'never' | '1-day' | '7-days' | '30-days';
  localStorageOnly: boolean;
  zeroKnowledgeStored: boolean;
}

export interface AppThemeSettings {
  fontName: string;
  accentColor: 'neon-green' | 'neon-cyan' | 'neon-pink' | 'neon-purple' | 'amber-glow';
  darkMode: boolean;
  glowEffect: boolean;
}

export type SupportedLanguage = 'en' | 'es' | 'it' | 'fr' | 'hi' | 'sa' | 'ja';
