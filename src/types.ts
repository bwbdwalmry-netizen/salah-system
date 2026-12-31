export type CurrencyCode = 'YER' | 'SAR' | 'USD';

export type Language = 'ar' | 'en';

export type StatusFilter = 'all' | 'credit' | 'debit' | 'overlimit';

export type PeriodFilter = 'all' | '2026-12' | '2026-11' | '2026-10';

export type AppView =
  | 'ledger'
  | 'limits'
  | 'reminders'
  | 'recurring'
  | 'items'
  | 'whatsapp'
  | 'autoreply'
  | 'bulk'
  | 'reports'
  | 'settings';

export interface LedgerTransaction {
  id: string;
  accountId: string;
  date: string; // YYYY-MM-DD
  description: string;
  credit: number; // لك (دائن)
  debit: number; // عليك (مدين)
  reference?: string;
}

export interface Account {
  id: string;
  name: string;
  phone: string;
  category: string;
  currency: CurrencyCode;
  limit: number;
  notes?: string;
  createdAt: string;
}

export interface AccountSummary extends Account {
  credit: number;
  debit: number;
  net: number; // credit - debit
  overLimit: boolean;
  txCount: number;
}

export interface Reminder {
  id: string;
  accountId: string;
  dueDate: string; // YYYY-MM-DD
  amount: number;
  note: string;
  done: boolean;
}

export interface RecurringRule {
  id: string;
  accountId: string;
  description: string;
  type: 'credit' | 'debit';
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  nextDate: string; // YYYY-MM-DD
  active: boolean;
}

export interface CatalogItem {
  id: string;
  name: string;
  sku: string;
  unit: string;
  price: number;
  currency: CurrencyCode;
  stock: number;
}

export interface AutoReplyRule {
  id: string;
  keyword: string;
  reply: string;
  enabled: boolean;
}

export interface WhatsAppConfig {
  businessPhone: string;
  connected: boolean;
  reminderTemplate: string;
  statementTemplate: string;
}

export interface AppSettings {
  businessName: string;
  ownerName: string;
  ownerEmail: string;
  defaultCurrency: CurrencyCode;
  compactRows: boolean;
  driveLinked: boolean;
  autoLocalBackup: boolean;
  backupFolderName: string | null;
  lastBackupAt: string | null;
  lastSyncAt: string | null;
}

export interface AppData {
  categories: string[];
  accounts: Account[];
  transactions: LedgerTransaction[];
  reminders: Reminder[];
  recurringRules: RecurringRule[];
  items: CatalogItem[];
  autoReplyRules: AutoReplyRule[];
  whatsapp: WhatsAppConfig;
  settings: AppSettings;
}
