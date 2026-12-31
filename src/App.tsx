import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Zap, MessageCircle, Copy, ExternalLink, X, WifiOff } from 'lucide-react';
import {
  AccountSummary,
  AppData,
  AppSettings,
  AppView,
  CurrencyCode,
  Language,
  PeriodFilter,
  RecurringRule,
  StatusFilter,
} from './types';
import { SEED_DATA } from './data/seed';
import {
  buildWhatsAppUrl,
  computeAccountSummaries,
  downloadTextFile,
  fmtMoney,
  formatTemplate,
  getCurrencySymbol,
} from './utils/format';
import {
  deleteLocalSnapshot,
  getStoredDirectoryHandle,
  listLocalSnapshots,
  LocalSnapshot,
  pickLaptopBackupFolder,
  saveBackupToLaptop,
  saveLocalSnapshot,
  saveStoredDirectoryHandle,
} from './utils/localBackup';
import { t } from './i18n';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LedgerView } from './components/LedgerView';
import { AccountDrawer } from './components/AccountDrawer';
import {
  AccountModal,
  CategoryModal,
  QuickTxModal,
  SyncModal,
} from './components/Modals';
import {
  ItemsView,
  LimitsView,
  RecurringView,
  RemindersView,
} from './components/OperationsViews';
import {
  AutoReplyView,
  BulkMessagingView,
  WhatsAppView,
} from './components/MessagingViews';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { PWAInstallModal } from './components/PWAInstallModal';
import { usePWAInstall } from './hooks/usePWAInstall';

const STORAGE_KEY = 'sijilat_ledger_v25_data';
const THEME_KEY = 'sijilat_ledger_v25_theme';
const LANG_KEY = 'sijilat_ledger_v25_lang';

function loadInitialData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_DATA;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const mergedSettings = { ...SEED_DATA.settings, ...(parsed.settings || {}) };
    if (mergedSettings.businessName === 'سجلات وحسابات') {
      mergedSettings.businessName = 'بو خالد لتوريد المشتقات النفطيه';
    }
    return {
      ...SEED_DATA,
      ...parsed,
      whatsapp: { ...SEED_DATA.whatsapp, ...(parsed.whatsapp || {}) },
      settings: mergedSettings,
    };
  } catch {
    return SEED_DATA;
  }
}

export default function App() {
  const [data, setData] = useState<AppData>(loadInitialData);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [activeView, setActiveView] = useState<AppView>('ledger');
  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>(
    () => loadInitialData().settings.defaultCurrency || 'YER'
  );
  const [activeCategory, setActiveCategory] = useState<string>('عام');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountSummary | null>(null);
  const [quickTxModalOpen, setQuickTxModalOpen] = useState(false);
  const [quickTxAccountId, setQuickTxAccountId] = useState<string | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [syncModalMode, setSyncModalMode] = useState<'sync' | 'drive' | null>(null);
  const [waPreview, setWaPreview] = useState<{ account: AccountSummary; text: string } | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [backupFolderHandle, setBackupFolderHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [snapshots, setSnapshots] = useState<LocalSnapshot[]>([]);
  const pwa = usePWAInstall();

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const snapshotTimerRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  // Load stored laptop backup folder handle & IndexedDB snapshots on mount
  useEffect(() => {
    void (async () => {
      const [handle, list] = await Promise.all([
        getStoredDirectoryHandle(),
        listLocalSnapshots(),
      ]);
      if (handle) {
        setBackupFolderHandle(handle);
      }
      setSnapshots(list);
    })();
  }, []);

  // Sync localStorage + debounced automatic local snapshot in IndexedDB
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors
    }

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (data.settings.autoLocalBackup) {
      if (snapshotTimerRef.current) window.clearTimeout(snapshotTimerRef.current);
      snapshotTimerRef.current = window.setTimeout(() => {
        void (async () => {
          const snap = await saveLocalSnapshot(
            data,
            lang === 'ar' ? 'حفظ تلقائي على الجهاز' : 'Auto local snapshot'
          );
          if (snap) {
            setSnapshots(await listLocalSnapshots());
          }
        })();
      }, 1500);
    }
  }, [data, lang]);

  // Notify once the service worker finishes caching the app for offline use
  useEffect(() => {
    const onOfflineReady = () => {
      showToast(
        lang === 'ar'
          ? 'تم تجهيز البرنامج للعمل الكامل بدون إنترنت'
          : 'App is now ready to work offline'
      );
    };
    window.addEventListener('pwa:offline-ready', onOfflineReady);
    return () => window.removeEventListener('pwa:offline-ready', onOfflineReady);
  }, [lang]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  // Sync language & RTL/LTR direction on <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountModalOpen(false);
        setEditingAccount(null);
        setQuickTxModalOpen(false);
        setCategoryModalOpen(false);
        setSyncModalMode(null);
        setSelectedAccountId(null);
        setWaPreview(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setEditingAccount(null);
        setAccountModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Derived summaries
  const allSummaries = useMemo(
    () => computeAccountSummaries(data.accounts, data.transactions, periodFilter),
    [data.accounts, data.transactions, periodFilter]
  );

  const currencySummaries = useMemo(
    () => allSummaries.filter((a) => a.currency === activeCurrency),
    [allSummaries, activeCurrency]
  );

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return currencySummaries.filter((acc) => {
      if (activeCategory !== 'عام' && acc.category !== activeCategory) return false;
      if (
        q &&
        !acc.name.toLowerCase().includes(q) &&
        !acc.phone.includes(q) &&
        !acc.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter === 'credit' && acc.net < 0) return false;
      if (statusFilter === 'debit' && acc.net >= 0) return false;
      if (statusFilter === 'overlimit' && !acc.overLimit) return false;
      return true;
    });
  }, [currencySummaries, activeCategory, searchQuery, statusFilter]);

  const totals = useMemo(() => {
    const credit = filteredSummaries.reduce((s, a) => s + a.credit, 0);
    const debit = filteredSummaries.reduce((s, a) => s + a.debit, 0);
    return { credit, debit, net: credit - debit };
  }, [filteredSummaries]);

  const selectedAccount = useMemo(
    () => allSummaries.find((a) => a.id === selectedAccountId) || null,
    [allSummaries, selectedAccountId]
  );

  const overLimitCount = allSummaries.filter((a) => a.overLimit).length;
  const pendingRemindersCount = data.reminders.filter((r) => !r.done).length;
  const currencySym = getCurrencySymbol(activeCurrency, lang);
  const isRtl = lang === 'ar';

  // Handlers
  const handleSaveAccount = (payload: {
    id?: string;
    name: string;
    phone: string;
    category: string;
    currency: CurrencyCode;
    limit: number;
    notes: string;
    openingCredit: number;
    openingDebit: number;
  }) => {
    if (payload.id) {
      setData((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === payload.id
            ? {
                ...a,
                name: payload.name,
                phone: payload.phone,
                category: payload.category,
                currency: payload.currency,
                limit: payload.limit,
                notes: payload.notes,
              }
            : a
        ),
      }));
      showToast(lang === 'ar' ? 'تم تحديث بيانات الحساب' : 'Account updated');
    } else {
      const newId = `acc-${Date.now()}`;
      const today = '2026-12-30';
      const newTxs =
        payload.openingCredit > 0 || payload.openingDebit > 0
          ? [
              {
                id: `tx-${Date.now()}`,
                accountId: newId,
                date: today,
                description: lang === 'ar' ? 'رصيد افتتاحي' : 'Opening Balance',
                credit: payload.openingCredit,
                debit: payload.openingDebit,
                reference: 'OPEN',
              },
            ]
          : [];
      setData((prev) => ({
        ...prev,
        accounts: [
          {
            id: newId,
            name: payload.name,
            phone: payload.phone,
            category: payload.category,
            currency: payload.currency,
            limit: payload.limit,
            notes: payload.notes,
            createdAt: today,
          },
          ...prev.accounts,
        ],
        transactions: [...prev.transactions, ...newTxs],
      }));
      setActiveCurrency(payload.currency);
      showToast(lang === 'ar' ? 'تمت إضافة الحساب بنجاح' : 'Account added');
    }
    setEditingAccount(null);
  };

  const handleDeleteAccount = (accountId: string) => {
    setData((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== accountId),
      transactions: prev.transactions.filter((tx) => tx.accountId !== accountId),
      reminders: prev.reminders.filter((r) => r.accountId !== accountId),
      recurringRules: prev.recurringRules.filter((r) => r.accountId !== accountId),
    }));
    setSelectedAccountId(null);
    showToast(lang === 'ar' ? 'تم حذف الحساب وجميع قيوده' : 'Account deleted');
  };

  const handleAddTransaction = (payload: {
    accountId: string;
    date: string;
    description: string;
    credit: number;
    debit: number;
    reference?: string;
  }) => {
    setData((prev) => ({
      ...prev,
      transactions: [
        ...prev.transactions,
        {
          id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          ...payload,
        },
      ],
    }));
    showToast(
      lang === 'ar'
        ? 'تم ترحيل القيد وتحديث الشريط السفلي'
        : 'Transaction posted and totals updated'
    );
  };

  const handleDeleteTransaction = (txId: string) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== txId),
    }));
    showToast(lang === 'ar' ? 'تم حذف القيد' : 'Transaction deleted');
  };

  const handleAddCategory = (name: string) => {
    if (data.categories.includes(name)) {
      setActiveCategory(name);
      return;
    }
    setData((prev) => ({ ...prev, categories: [...prev.categories, name] }));
    setActiveCategory(name);
    showToast(lang === 'ar' ? `تمت إضافة تصنيف "${name}"` : `Category "${name}" added`);
  };

  const handleDeleteCategory = (cat: string) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c !== cat),
      accounts: prev.accounts.map((a) =>
        a.category === cat ? { ...a, category: 'عام' } : a
      ),
    }));
    if (activeCategory === cat) setActiveCategory('عام');
    showToast(lang === 'ar' ? `تم حذف تصنيف "${cat}"` : `Category removed`);
  };

  const handleUpdateLimit = (accountId: string, newLimit: number) => {
    setData((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === accountId ? { ...a, limit: newLimit } : a
      ),
    }));
    showToast(lang === 'ar' ? 'تم تحديث سقف الحساب' : 'Credit limit updated');
  };

  const handleRunRecurringRule = (rule: RecurringRule) => {
    handleAddTransaction({
      accountId: rule.accountId,
      date: '2026-12-30',
      description: `${rule.description} (${lang === 'ar' ? 'تكرار تلقائي' : 'Recurring'})`,
      credit: rule.type === 'credit' ? rule.amount : 0,
      debit: rule.type === 'debit' ? rule.amount : 0,
      reference: 'REC',
    });
  };

  const handleOpenWhatsAppPreview = (account: AccountSummary, customNote?: string) => {
    const baseText = formatTemplate(data.whatsapp.reminderTemplate, account, lang);
    const text = customNote ? `${baseText}\n${customNote}` : baseText;
    setWaPreview({ account, text });
  };

  const handlePickFolder = async () => {
    const handle = await pickLaptopBackupFolder();
    if (!handle) {
      showToast(
        lang === 'ar'
          ? 'المتصفح الحالي لا يدعم اختيار مجلد مباشر أو تم الإلغاء — استخدم زر «حفظ نسخة الآن».'
          : 'Folder picker unavailable or cancelled — use Save Backup Now.'
      );
      return;
    }
    setBackupFolderHandle(handle);
    handleUpdateSettings({ backupFolderName: handle.name, driveLinked: true });
    showToast(
      lang === 'ar'
        ? `تم ربط مجلد الحفظ على اللابتوب: ${handle.name}`
        : `Linked local folder: ${handle.name}`
    );
  };

  const handleClearFolder = async () => {
    await saveStoredDirectoryHandle(null);
    setBackupFolderHandle(null);
    handleUpdateSettings({ backupFolderName: null });
    showToast(lang === 'ar' ? 'تم إلغاء ربط المجلد' : 'Folder unlinked');
  };

  const handleBackup = async (forceSaveDialog = false) => {
    try {
      const res = await saveBackupToLaptop(data, backupFolderHandle, forceSaveDialog);
      const nowLabel = new Date().toLocaleString('en-GB', { hour12: false });
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          lastBackupAt: nowLabel,
          lastSyncAt: nowLabel,
          driveLinked: true,
        },
      }));
      await saveLocalSnapshot(
        data,
        res.method === 'directory'
          ? lang === 'ar'
            ? `حفظ في مجلد ${res.folderName}`
            : `Saved to ${res.folderName}`
          : lang === 'ar'
          ? 'نسخة ملف يدوية على اللابتوب'
          : 'Manual laptop file backup'
      );
      setSnapshots(await listLocalSnapshots());

      if (res.method === 'directory') {
        showToast(
          lang === 'ar'
            ? `تم الحفظ داخل مجلد اللابتوب «${res.folderName}»: ${res.filename}`
            : `Saved to folder "${res.folderName}": ${res.filename}`
        );
      } else if (res.method === 'file') {
        showToast(
          lang === 'ar'
            ? `تم حفظ النسخة على اللابتوب: ${res.filename}`
            : `Backup saved on laptop: ${res.filename}`
        );
      } else {
        showToast(
          lang === 'ar'
            ? `تم تنزيل النسخة الاحتياطية في مجلد التنزيلات: ${res.filename}`
            : `Downloaded backup to Downloads: ${res.filename}`
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      showToast(lang === 'ar' ? 'تعذر حفظ النسخة الاحتياطية' : 'Failed to save backup');
    }
  };

  const handleCreateSnapshot = async () => {
    const snap = await saveLocalSnapshot(
      data,
      lang === 'ar' ? 'لقطة يدوية فورية' : 'Manual snapshot'
    );
    if (snap) {
      setSnapshots(await listLocalSnapshots());
      showToast(
        lang === 'ar' ? 'تم حفظ لقطة محلية على الجهاز' : 'Local snapshot saved'
      );
    }
  };

  const handleRestoreSnapshot = (snap: LocalSnapshot) => {
    setData({
      ...SEED_DATA,
      ...snap.data,
      whatsapp: { ...SEED_DATA.whatsapp, ...(snap.data.whatsapp || {}) },
      settings: { ...SEED_DATA.settings, ...(snap.data.settings || {}) },
    });
    setSyncModalMode(null);
    showToast(
      lang === 'ar' ? 'تم استرجاع اللقطة المحلية بنجاح' : 'Snapshot restored'
    );
  };

  const handleDownloadSnapshot = (snap: LocalSnapshot) => {
    const stamp = snap.createdAt.slice(0, 10);
    downloadTextFile(
      `sijilat_snapshot_${stamp}.json`,
      JSON.stringify(snap.data, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleDeleteSnapshot = async (id: string) => {
    await deleteLocalSnapshot(id);
    setSnapshots(await listLocalSnapshots());
    showToast(lang === 'ar' ? 'تم حذف اللقطة المحلية' : 'Snapshot deleted');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppData;
        if (!Array.isArray(parsed.accounts) || !Array.isArray(parsed.transactions)) {
          throw new Error('Invalid format');
        }
        setData({
          ...SEED_DATA,
          ...parsed,
          whatsapp: { ...SEED_DATA.whatsapp, ...(parsed.whatsapp || {}) },
          settings: { ...SEED_DATA.settings, ...(parsed.settings || {}) },
        });
        showToast(lang === 'ar' ? 'تم استرجاع النسخة الاحتياطية بنجاح' : 'Backup restored');
      } catch {
        showToast(
          lang === 'ar' ? 'ملف النسخة الاحتياطية غير صالح' : 'Invalid backup file'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const handleShare = () => {
    const shareText = `${data.settings.businessName} — ${window.location.href}`;
    navigator.clipboard?.writeText(shareText);
    showToast(
      lang === 'ar'
        ? 'تم نسخ رابط البرنامج إلى الحافظة'
        : 'App link copied to clipboard'
    );
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'all' || periodFilter !== 'all';

  return (
    <div className="min-h-screen w-full flex bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background overflow-x-hidden">
      {/* Hidden restore file input */}
      <input
        ref={restoreInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleRestoreFile}
      />

      {/* Persistent Right Sidebar (RTL) / Left Sidebar (LTR) */}
      <Sidebar
        activeView={activeView}
        lang={lang}
        businessName={data.settings.businessName}
        overLimitCount={overLimitCount}
        pendingRemindersCount={pendingRemindersCount}
        driveLinked={data.settings.driveLinked}
        isInstalled={pwa.isInstalled}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectView={setActiveView}
        onOpenAddAccount={() => {
          setEditingAccount(null);
          setAccountModalOpen(true);
        }}
        onOpenSyncModal={() => setSyncModalMode('sync')}
        onOpenDriveModal={() => setSyncModalMode('drive')}
        onOpenInstall={() => setInstallModalOpen(true)}
        onBackup={() => void handleBackup(false)}
        onTriggerRestore={() => restoreInputRef.current?.click()}
        onToggleLanguage={() => {
          const next = lang === 'ar' ? 'en' : 'ar';
          setLang(next);
          showToast(next === 'ar' ? 'تم التبديل إلى العربية' : 'Switched to English');
        }}
        onShare={handleShare}
      />

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen relative bg-light-background dark:bg-dark-background">
        <Header
          lang={lang}
          isDark={isDark}
          activeCurrency={activeCurrency}
          searchQuery={searchQuery}
          periodFilter={periodFilter}
          statusFilter={statusFilter}
          searchInputRef={searchInputRef}
          onCurrencyChange={setActiveCurrency}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (activeView !== 'ledger') setActiveView('ledger');
          }}
          onPeriodChange={setPeriodFilter}
          onStatusChange={(st) => {
            setStatusFilter(st);
            if (activeView !== 'ledger') setActiveView('ledger');
          }}
          onToggleTheme={() => {
            const next = !isDark;
            setIsDark(next);
            showToast(
              next
                ? lang === 'ar'
                  ? 'تم تفعيل الوضع الليلي'
                  : 'Dark mode enabled'
                : lang === 'ar'
                ? 'تم تفعيل الوضع النهاري'
                : 'Light mode enabled'
            );
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Active View Content */}
        <div className="flex-1 flex flex-col min-h-0">
          {activeView === 'ledger' && (
            <LedgerView
              lang={lang}
              categories={data.categories}
              activeCategory={activeCategory}
              activeCurrency={activeCurrency}
              accounts={filteredSummaries}
              allCurrencyAccounts={currencySummaries}
              compactRows={data.settings.compactRows}
              driveLinked={data.settings.driveLinked}
              onSelectCategory={setActiveCategory}
              onDeleteCategory={handleDeleteCategory}
              onOpenAddCategory={() => setCategoryModalOpen(true)}
              onLinkDrive={() => setSyncModalMode('drive')}
              onSelectAccount={setSelectedAccountId}
              onQuickTxForAccount={(id) => {
                setQuickTxAccountId(id);
                setQuickTxModalOpen(true);
              }}
              onWhatsAppForAccount={(acc) => handleOpenWhatsAppPreview(acc)}
              onOpenAddAccount={() => {
                setEditingAccount(null);
                setAccountModalOpen(true);
              }}
              onClearFilters={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setPeriodFilter('all');
              }}
              hasActiveFilters={hasActiveFilters}
            />
          )}

          {activeView === 'limits' && (
            <LimitsView
              lang={lang}
              accounts={allSummaries}
              onUpdateLimit={handleUpdateLimit}
              onSelectAccount={setSelectedAccountId}
            />
          )}

          {activeView === 'reminders' && (
            <RemindersView
              lang={lang}
              accounts={allSummaries}
              reminders={data.reminders}
              onAddReminder={(payload) => {
                setData((prev) => ({
                  ...prev,
                  reminders: [{ id: `rem-${Date.now()}`, done: false, ...payload }, ...prev.reminders],
                }));
                showToast(lang === 'ar' ? 'تمت إضافة التذكير' : 'Reminder added');
              }}
              onToggleReminder={(id) =>
                setData((prev) => ({
                  ...prev,
                  reminders: prev.reminders.map((r) =>
                    r.id === id ? { ...r, done: !r.done } : r
                  ),
                }))
              }
              onDeleteReminder={(id) =>
                setData((prev) => ({
                  ...prev,
                  reminders: prev.reminders.filter((r) => r.id !== id),
                }))
              }
              onWhatsAppReminder={(acc, note) => handleOpenWhatsAppPreview(acc, note)}
            />
          )}

          {activeView === 'recurring' && (
            <RecurringView
              lang={lang}
              accounts={data.accounts}
              rules={data.recurringRules}
              onAddRule={(rule) => {
                setData((prev) => ({
                  ...prev,
                  recurringRules: [{ id: `rec-${Date.now()}`, ...rule }, ...prev.recurringRules],
                }));
                showToast(lang === 'ar' ? 'تمت إضافة جدول التكرار' : 'Recurring rule added');
              }}
              onToggleRule={(id) =>
                setData((prev) => ({
                  ...prev,
                  recurringRules: prev.recurringRules.map((r) =>
                    r.id === id ? { ...r, active: !r.active } : r
                  ),
                }))
              }
              onRunRuleNow={handleRunRecurringRule}
              onDeleteRule={(id) =>
                setData((prev) => ({
                  ...prev,
                  recurringRules: prev.recurringRules.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeView === 'items' && (
            <ItemsView
              lang={lang}
              items={data.items}
              activeCurrency={activeCurrency}
              onAddItem={(item) => {
                setData((prev) => ({
                  ...prev,
                  items: [{ id: `itm-${Date.now()}`, ...item }, ...prev.items],
                }));
                showToast(lang === 'ar' ? 'تمت إضافة الصنف' : 'Item added');
              }}
              onDeleteItem={(id) =>
                setData((prev) => ({
                  ...prev,
                  items: prev.items.filter((i) => i.id !== id),
                }))
              }
            />
          )}

          {activeView === 'whatsapp' && (
            <WhatsAppView
              lang={lang}
              config={data.whatsapp}
              onUpdate={(next) => setData((prev) => ({ ...prev, whatsapp: next }))}
              onToast={showToast}
            />
          )}

          {activeView === 'autoreply' && (
            <AutoReplyView
              lang={lang}
              rules={data.autoReplyRules}
              onAdd={(keyword, reply) => {
                setData((prev) => ({
                  ...prev,
                  autoReplyRules: [
                    { id: `ar-${Date.now()}`, keyword, reply, enabled: true },
                    ...prev.autoReplyRules,
                  ],
                }));
                showToast(lang === 'ar' ? 'تمت إضافة قاعدة الرد الآلي' : 'Auto-reply rule added');
              }}
              onToggle={(id) =>
                setData((prev) => ({
                  ...prev,
                  autoReplyRules: prev.autoReplyRules.map((r) =>
                    r.id === id ? { ...r, enabled: !r.enabled } : r
                  ),
                }))
              }
              onDelete={(id) =>
                setData((prev) => ({
                  ...prev,
                  autoReplyRules: prev.autoReplyRules.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeView === 'bulk' && (
            <BulkMessagingView
              lang={lang}
              accounts={allSummaries}
              template={data.whatsapp.reminderTemplate}
              onToast={showToast}
            />
          )}

          {activeView === 'reports' && (
            <ReportsView
              lang={lang}
              summaries={allSummaries}
              categories={data.categories}
              activeCurrency={activeCurrency}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              lang={lang}
              settings={data.settings}
              snapshotCount={snapshots.length}
              onUpdate={handleUpdateSettings}
              onPickFolder={() => void handlePickFolder()}
              onBackup={() => void handleBackup(false)}
              onOpenBackupCenter={() => setSyncModalMode('drive')}
              onTriggerRestore={() => restoreInputRef.current?.click()}
              onResetDemo={() => {
                setData(SEED_DATA);
                setActiveCategory('عام');
                setActiveCurrency('YER');
                showToast(
                  lang === 'ar'
                    ? 'تمت استعادة البيانات التجريبية الأصلية'
                    : 'Demo data restored'
                );
              }}
              onToast={showToast}
            />
          )}
        </div>

        {/* Floating Quick Action Buttons */}
        <div
          className={`fixed bottom-16 z-30 flex items-center gap-3 no-print ${
            isRtl ? 'left-5 lg:left-8' : 'right-5 lg:right-8'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setQuickTxAccountId(null);
              setQuickTxModalOpen(true);
            }}
            title={lang === 'ar' ? 'إجراء فوري - إضافة قيد سريع' : 'Quick Entry'}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-[13px] font-semibold shadow-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-bright transition-colors whitespace-nowrap"
          >
            <Zap className="w-4 h-4 text-debit dark:text-on-warning-container" aria-hidden="true" />
            <span>{t(lang, 'quickTx')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingAccount(null);
              setAccountModalOpen(true);
            }}
            title={lang === 'ar' ? 'إضافة حساب جديد (Ctrl+N)' : 'Add Account (Ctrl+N)'}
            className="w-12 h-12 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity"
          >
            <Plus className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Sticky Bottom Summary Bar */}
        <footer className="sticky bottom-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-3 lg:px-6 py-2.5 grid grid-cols-3 gap-2 lg:gap-4">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="font-label text-[11px] sm:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t(lang, 'totalCredit')}
            </span>
            <span className="font-mono text-[13px] sm:text-[17px] font-bold text-credit dark:text-dark-credit tabular-nums">
              {fmtMoney(totals.credit)}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 border-x border-light-outline-variant dark:border-dark-outline-variant px-1">
            <span className="font-label text-[11px] sm:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t(lang, 'totalNet')}
            </span>
            <span
              className={`font-mono text-[13px] sm:text-[17px] font-bold tabular-nums ${
                totals.net >= 0
                  ? 'text-credit dark:text-dark-credit'
                  : 'text-debit dark:text-dark-debit'
              }`}
            >
              {fmtMoney(totals.net)} {currencySym} ({totals.net >= 0 ? t(lang, 'labelCredit') : t(lang, 'labelDebit')})
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="font-label text-[11px] sm:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t(lang, 'totalDebit')}
            </span>
            <span className="font-mono text-[13px] sm:text-[17px] font-bold text-debit dark:text-dark-debit tabular-nums">
              {fmtMoney(totals.debit)}
            </span>
          </div>
        </footer>
      </main>

      {/* Account Statement Drawer */}
      <AccountDrawer
        account={selectedAccount}
        transactions={data.transactions}
        lang={lang}
        onClose={() => setSelectedAccountId(null)}
        onAddTransaction={handleAddTransaction}
        onDeleteTransaction={handleDeleteTransaction}
        onEditAccount={(acc) => {
          setEditingAccount(acc);
          setAccountModalOpen(true);
        }}
        onDeleteAccount={handleDeleteAccount}
        onWhatsApp={(acc) => handleOpenWhatsAppPreview(acc)}
      />

      {/* Modals */}
      <AccountModal
        open={accountModalOpen}
        lang={lang}
        categories={data.categories}
        activeCurrency={activeCurrency}
        editingAccount={editingAccount}
        onClose={() => {
          setAccountModalOpen(false);
          setEditingAccount(null);
        }}
        onSave={handleSaveAccount}
      />

      <QuickTxModal
        open={quickTxModalOpen}
        lang={lang}
        accounts={data.accounts}
        items={data.items}
        activeCurrency={activeCurrency}
        preselectedAccountId={quickTxAccountId}
        onClose={() => setQuickTxModalOpen(false)}
        onPost={handleAddTransaction}
      />

      <CategoryModal
        open={categoryModalOpen}
        lang={lang}
        onClose={() => setCategoryModalOpen(false)}
        onAdd={handleAddCategory}
      />

      <SyncModal
        open={syncModalMode !== null}
        mode={syncModalMode || 'sync'}
        lang={lang}
        ownerName={data.settings.ownerName}
        ownerEmail={data.settings.ownerEmail}
        driveLinked={data.settings.driveLinked}
        autoLocalBackup={data.settings.autoLocalBackup}
        backupFolderName={data.settings.backupFolderName}
        lastBackupAt={data.settings.lastBackupAt}
        lastSyncAt={data.settings.lastSyncAt}
        offlineReady={pwa.offlineReady}
        storagePersisted={pwa.storagePersisted}
        snapshots={snapshots}
        onClose={() => setSyncModalMode(null)}
        onUpdateProfile={(ownerName, ownerEmail) =>
          handleUpdateSettings({ ownerName, ownerEmail })
        }
        onToggleDrive={(driveLinked) => {
          handleUpdateSettings({ driveLinked });
          showToast(
            driveLinked
              ? lang === 'ar'
                ? 'تم إخفاء شريط التذكير'
                : 'Banner hidden'
              : lang === 'ar'
              ? 'تم إظهار شريط التذكير'
              : 'Banner visible'
          );
        }}
        onToggleAutoBackup={(autoLocalBackup) => {
          handleUpdateSettings({ autoLocalBackup });
          showToast(
            autoLocalBackup
              ? lang === 'ar'
                ? 'تم تفعيل اللقطات التلقائية على الجهاز'
                : 'Auto local snapshots enabled'
              : lang === 'ar'
              ? 'تم إيقاف اللقطات التلقائية'
              : 'Auto local snapshots paused'
          );
        }}
        onPickFolder={() => void handlePickFolder()}
        onClearFolder={() => void handleClearFolder()}
        onSaveToLaptop={(forceDialog) => void handleBackup(forceDialog)}
        onCreateSnapshot={() => void handleCreateSnapshot()}
        onRestoreSnapshot={handleRestoreSnapshot}
        onDownloadSnapshot={handleDownloadSnapshot}
        onDeleteSnapshot={(id) => void handleDeleteSnapshot(id)}
        onTriggerRestoreFile={() => restoreInputRef.current?.click()}
      />

      {/* WhatsApp Preview Modal (avoids window.open blockers) */}
      {waPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg w-full max-w-md p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-2.5">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-credit dark:text-dark-credit" />
                <h3 className="font-headline text-[16px] font-bold">
                  {lang === 'ar' ? 'معاينة رسالة واتساب' : 'WhatsApp Message Preview'}
                </h3>
              </div>
              <button type="button" onClick={() => setWaPreview(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
              {waPreview.account.name} · {waPreview.account.phone}
            </div>
            <textarea
              rows={5}
              value={waPreview.text}
              onChange={(e) => setWaPreview({ ...waPreview, text: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-3 text-[13px]"
            />
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(waPreview.text);
                  showToast(lang === 'ar' ? 'تم نسخ نص الرسالة' : 'Message copied');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'نسخ النص' : 'Copy'}</span>
              </button>
              <a
                href={buildWhatsAppUrl(waPreview.account.phone, waPreview.text)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaPreview(null)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'فتح في واتساب' : 'Open WhatsApp'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* PWA Install Modal */}
      <PWAInstallModal
        open={installModalOpen}
        lang={lang}
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        onInstall={() => {
          void pwa.install().then((accepted) => {
            if (accepted) {
              setInstallModalOpen(false);
              showToast(
                lang === 'ar' ? 'تم تثبيت التطبيق على جهازك بنجاح' : 'App installed successfully'
              );
            }
          });
        }}
        onClose={() => setInstallModalOpen(false)}
      />

      {/* Offline Indicator */}
      {!pwa.isOnline && (
        <div
          className={`fixed bottom-28 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-debit-container dark:bg-warning-container border border-debit dark:border-warning-border text-on-debit-container dark:text-on-warning-container text-[12px] font-semibold ${
            isRtl ? 'right-4 lg:right-68' : 'left-4 lg:left-68'
          }`}
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>
            {lang === 'ar'
              ? 'وضع عدم الاتصال — جميع بياناتك محفوظة محلياً'
              : 'Offline Mode — data saved locally'}
          </span>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className={`fixed bottom-32 z-50 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-2 rounded-md font-label text-[13px] font-semibold shadow-md ${
            isRtl ? 'right-4 lg:right-68' : 'left-4 lg:left-68'
          }`}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
