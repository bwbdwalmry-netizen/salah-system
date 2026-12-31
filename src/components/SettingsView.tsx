import React, { useState } from 'react';
import { Copy, Database, Download, FolderOpen, RotateCcw, Save, Upload } from 'lucide-react';
import { AppSettings, CurrencyCode, Language } from '../types';
import { downloadTextFile } from '../utils/format';

const SQLITE_SCHEMA = `-- سجلات وحسابات v2.5.0 — مخطط قاعدة بيانات SQLite
PRAGMA foreign_keys = ON;

CREATE TABLE currencies (
  code TEXT PRIMARY KEY,          -- YER, SAR, USD
  name_ar TEXT NOT NULL,
  symbol TEXT NOT NULL,
  is_default INTEGER DEFAULT 0
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  is_system INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  currency_code TEXT NOT NULL REFERENCES currencies(code),
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE account_limits (
  account_id INTEGER PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  max_debit_limit REAL NOT NULL DEFAULT 0,
  alert_enabled INTEGER DEFAULT 1
);

CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  tx_date TEXT NOT NULL,          -- YYYY-MM-DD
  description TEXT NOT NULL,
  reference TEXT,
  credit REAL NOT NULL DEFAULT 0, -- لك (دائن)
  debit REAL NOT NULL DEFAULT 0,  -- عليك (مدين)
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  due_date TEXT NOT NULL,
  amount REAL DEFAULT 0,
  note TEXT NOT NULL,
  is_done INTEGER DEFAULT 0
);

CREATE TABLE recurring_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  tx_type TEXT CHECK(tx_type IN ('credit', 'debit')) NOT NULL,
  amount REAL NOT NULL,
  frequency TEXT CHECK(frequency IN ('daily', 'weekly', 'monthly', 'quarterly')) NOT NULL,
  next_date TEXT NOT NULL,
  is_active INTEGER DEFAULT 1
);

CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sku TEXT,
  unit TEXT,
  price REAL NOT NULL DEFAULT 0,
  currency_code TEXT NOT NULL REFERENCES currencies(code),
  stock INTEGER DEFAULT 0
);

-- فهارس للبحث السريع
CREATE INDEX idx_accounts_name ON accounts(name);
CREATE INDEX idx_accounts_phone ON accounts(phone);
CREATE INDEX idx_accounts_currency_cat ON accounts(currency_code, category_id);
CREATE INDEX idx_tx_account_date ON transactions(account_id, tx_date);`;

const WPF_STRUCTURE = `SijilatLedger/ (C# .NET 8 WPF Solution)
├── SijilatLedger.csproj        # Microsoft.Data.Sqlite, CommunityToolkit.Mvvm
├── App.xaml                    # Dark Theme ResourceDictionary (RTL FlowDirection)
├── Data/
│   ├── LedgerDbContext.cs      # SQLite init + schema migration + indexes
│   └── Repositories/
│       ├── AccountRepository.cs
│       └── TransactionRepository.cs
├── Models/
│   ├── Account.cs
│   ├── TransactionEntry.cs
│   ├── Category.cs
│   ├── Reminder.cs
│   └── RecurringRule.cs
├── Services/
│   ├── IBackupService.cs       # Timestamped .db backup/restore
│   ├── ICloudSyncService.cs    # Google Drive abstraction interface
│   ├── IWhatsAppService.cs     # wa.me & auto-reply templates
│   └── ExportService.cs        # PDF / Excel export
├── ViewModels/
│   ├── MainViewModel.cs        # ActiveCurrency, ActiveCategory, Totals
│   ├── AccountModalViewModel.cs
│   └── QuickTxViewModel.cs
└── Views/
    ├── MainWindow.xaml         # Right Sidebar + DataGrid + Bottom Totals Bar
    ├── AddAccountDialog.xaml
    └── QuickTxDialog.xaml`;

interface SettingsViewProps {
  lang: Language;
  settings: AppSettings;
  snapshotCount: number;
  onUpdate: (next: Partial<AppSettings>) => void;
  onPickFolder: () => void;
  onBackup: () => void;
  onOpenBackupCenter: () => void;
  onTriggerRestore: () => void;
  onResetDemo: () => void;
  onToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  settings,
  snapshotCount,
  onUpdate,
  onPickFolder,
  onBackup,
  onOpenBackupCenter,
  onTriggerRestore,
  onResetDemo,
  onToast,
}) => {
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showBlueprint, setShowBlueprint] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({ businessName: businessName.trim() || 'سجلات وحسابات' });
    onToast(lang === 'ar' ? 'تم حفظ الإعدادات' : 'Settings saved');
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5 max-w-4xl">
      <div>
        <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
          {lang === 'ar' ? 'إعدادات التطبيق وإدارة البيانات' : 'Application Settings'}
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {lang === 'ar'
            ? 'تخصيص اسم المنشأة، كثافة الجدول، النسخ الاحتياطي، ومخطط قاعدة البيانات.'
            : 'Customize workspace identity, table density, backups, and database blueprint.'}
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold">
              {lang === 'ar' ? 'اسم الدفتر / المنشأة' : 'Ledger / Business Name'}
            </span>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold">
              {lang === 'ar' ? 'العملة الافتراضية' : 'Default Currency'}
            </span>
            <select
              value={settings.defaultCurrency}
              onChange={(e) =>
                onUpdate({ defaultCurrency: e.target.value as CurrencyCode })
              }
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
            >
              <option value="YER">ريال يمني (YER)</option>
              <option value="SAR">ريال سعودي (SAR)</option>
              <option value="USD">دولار أمريكي (USD)</option>
            </select>
          </label>
        </div>

        <label className="flex items-center justify-between py-2 border-t border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
          <div>
            <div className="text-[13px] font-semibold">
              {lang === 'ar' ? 'عرض صفوف مضغوطة في الجدول' : 'Compact Table Rows'}
            </div>
            <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'ar'
                ? 'تقليل المسافة العمودية لعرض حسابات أكثر على الشاشة.'
                : 'Reduce vertical padding to display more rows per screen.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.compactRows}
            onChange={(e) => onUpdate({ compactRows: e.target.checked })}
            className="w-4 h-4"
          />
        </label>

        <label className="flex items-center justify-between py-2 border-t border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
          <div>
            <div className="text-[13px] font-semibold">
              {lang === 'ar'
                ? 'النسخ الاحتياطي التلقائي على نفس اللابتوب (IndexedDB)'
                : 'Automatic Local Snapshots on This Laptop'}
            </div>
            <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'ar'
                ? `يتم حفظ آخر 15 نسخة تلقائياً داخل الجهاز دون إنترنت (المحفوظ حالياً: ${snapshotCount}).`
                : `Automatically keeps the last 15 offline snapshots on this laptop (${snapshotCount} saved).`}
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.autoLocalBackup}
            onChange={(e) => onUpdate({ autoLocalBackup: e.target.checked })}
            className="w-4 h-4"
          />
        </label>

        <label className="flex items-center justify-between py-2 border-t border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
          <div>
            <div className="text-[13px] font-semibold">
              {lang === 'ar' ? 'إخفاء شريط تذكير النسخ الاحتياطي أعلى الجدول' : 'Hide Backup Reminder Banner'}
            </div>
            <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'ar'
                ? 'يُخفى تلقائياً عند اختيار مجلد حفظ على اللابتوب أو حفظ نسخة.'
                : 'Automatically hidden once you link a laptop folder or save a backup.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.driveLinked}
            onChange={(e) => onUpdate({ driveLinked: e.target.checked })}
            className="w-4 h-4"
          />
        </label>

        <div>
          <button
            type="submit"
            className="px-5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold"
          >
            {lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Local Laptop Data Backup & Folder Controls */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-headline text-[15px] font-bold">
              {lang === 'ar' ? 'الحفظ والنسخ الاحتياطي على اللابتوب' : 'Local Laptop Backup'}
            </h3>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
              {lang === 'ar' ? 'المجلد المرتبط:' : 'Folder:'}{' '}
              {settings.backupFolderName || (lang === 'ar' ? 'غير محدد (سيتم الحفظ في التنزيلات أو Save As)' : 'Not linked')}
              {settings.lastBackupAt ? ` · ${settings.lastBackupAt}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBackupCenter}
            className="text-[12px] font-semibold text-credit dark:text-dark-credit hover:underline"
          >
            {lang === 'ar' ? `إدارة اللقطات (${snapshotCount})` : `Manage Snapshots (${snapshotCount})`}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPickFolder}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
            >
              <FolderOpen className="w-4 h-4" />
              <span>
                {settings.backupFolderName
                  ? lang === 'ar'
                    ? 'تغيير مجلد الحفظ'
                    : 'Change Folder'
                  : lang === 'ar'
                  ? 'اختيار مجلد على اللابتوب'
                  : 'Pick Laptop Folder'}
              </span>
            </button>
            <button
              type="button"
              onClick={onBackup}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold"
            >
              <Save className="w-4 h-4" />
              <span>{lang === 'ar' ? 'حفظ نسخة الآن' : 'Save Backup Now'}</span>
            </button>
            <button
              type="button"
              onClick={onTriggerRestore}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold"
            >
              <Upload className="w-4 h-4" />
              <span>{lang === 'ar' ? 'استرجاع من ملف' : 'Restore from File'}</span>
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-debit dark:text-dark-debit text-[12px] font-semibold hover:underline"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'ar' ? 'استعادة البيانات التجريبية' : 'Reset Demo Data'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-debit dark:text-dark-debit">
                {lang === 'ar' ? 'تأكيد المسح وإعادة الضبط؟' : 'Reset all data?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                }}
                className="px-3 py-1 rounded bg-debit dark:bg-dark-debit text-white dark:text-black text-[11px] font-semibold"
              >
                {lang === 'ar' ? 'تأكيد' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[11px]"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Blueprint (SQLite Schema + C# .NET 8 WPF Structure) */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-credit dark:text-dark-credit" />
            <h3 className="font-headline text-[15px] font-bold">
              {lang === 'ar'
                ? 'مخطط SQLite وهيكل مشروع C# (.NET 8 WPF)'
                : 'SQLite Schema & C# (.NET 8 WPF) Blueprint'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadTextFile('sijilat_schema.sql', SQLITE_SCHEMA, 'text/sql;charset=utf-8')
              }
              className="inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>schema.sql</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBlueprint((v) => !v)}
              className="px-3 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container text-[11px] font-semibold"
            >
              {showBlueprint
                ? lang === 'ar'
                  ? 'إخفاء'
                  : 'Hide'
                : lang === 'ar'
                ? 'عرض المخطط'
                : 'Show Blueprint'}
            </button>
          </div>
        </div>

        {showBlueprint && (
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold">
                {lang === 'ar' ? 'هيكل المشروع (MVVM Layers)' : 'Solution Structure (MVVM)'}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(WPF_STRUCTURE);
                  onToast(lang === 'ar' ? 'تم نسخ هيكل المشروع' : 'Structure copied');
                }}
                className="inline-flex items-center gap-1 text-[11px] text-credit dark:text-dark-credit font-semibold"
              >
                <Copy className="w-3 h-3" />
                {lang === 'ar' ? 'نسخ' : 'Copy'}
              </button>
            </div>
            <pre
              dir="ltr"
              className="p-3 rounded bg-dark-background text-dark-on-surface border border-dark-outline-variant font-mono text-[11px] overflow-x-auto leading-relaxed"
            >
              {WPF_STRUCTURE}
            </pre>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] font-semibold">
                {lang === 'ar' ? 'مخطط جداول SQLite مع الفهارس' : 'SQLite Schema & Indexes'}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(SQLITE_SCHEMA);
                  onToast(lang === 'ar' ? 'تم نسخ مخطط SQLite' : 'SQL schema copied');
                }}
                className="inline-flex items-center gap-1 text-[11px] text-credit dark:text-dark-credit font-semibold"
              >
                <Copy className="w-3 h-3" />
                {lang === 'ar' ? 'نسخ' : 'Copy'}
              </button>
            </div>
            <pre
              dir="ltr"
              className="p-3 rounded bg-dark-background text-dark-on-surface border border-dark-outline-variant font-mono text-[11px] overflow-x-auto max-h-72 leading-relaxed"
            >
              {SQLITE_SCHEMA}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
