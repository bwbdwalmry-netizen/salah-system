import React from 'react';
import {
  Wallet,
  UserCheck,
  UserPlus,
  BookOpen,
  Gauge,
  BellRing,
  RefreshCw,
  Package,
  MessageCircle,
  Bot,
  Megaphone,
  BarChart3,
  CloudCog,
  Download,
  Upload,
  HardDrive,
  Settings,
  Languages,
  Share2,
  MonitorDown,
  X,
} from 'lucide-react';
import { AppView, Language } from '../types';
import { t } from '../i18n';

interface SidebarProps {
  activeView: AppView;
  lang: Language;
  businessName: string;
  overLimitCount: number;
  pendingRemindersCount: number;
  driveLinked: boolean;
  isInstalled: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: AppView) => void;
  onOpenAddAccount: () => void;
  onOpenSyncModal: () => void;
  onOpenDriveModal: () => void;
  onOpenInstall: () => void;
  onBackup: () => void;
  onTriggerRestore: () => void;
  onToggleLanguage: () => void;
  onShare: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  lang,
  businessName,
  overLimitCount,
  pendingRemindersCount,
  driveLinked,
  isInstalled,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onOpenAddAccount,
  onOpenSyncModal,
  onOpenDriveModal,
  onOpenInstall,
  onBackup,
  onTriggerRestore,
  onToggleLanguage,
  onShare,
}) => {
  const isRtl = lang === 'ar';

  const handleNav = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navBtnClass = (view: AppView) => {
    const active = activeView === view;
    return `w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-[12px] font-semibold transition-colors duration-100 whitespace-nowrap ${
      active
        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
    }`;
  };

  const iconClass = (view: AppView, specialColor?: string) => {
    if (activeView === view) return 'w-4 h-4 shrink-0 text-light-on-primary dark:text-dark-on-primary';
    return `w-4 h-4 shrink-0 ${
      specialColor || 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
    }`;
  };

  const content = (
    <aside
      className={`w-64 shrink-0 h-full bg-light-surface-container-lowest dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col justify-between overflow-y-auto ${
        isRtl
          ? 'border-l border-light-outline-variant dark:border-dark-outline-variant'
          : 'border-r border-light-outline-variant dark:border-dark-outline-variant'
      }`}
    >
      <div className="p-3 flex flex-col gap-3">
        {/* 1. Brand Header Card + Account / Sync button */}
        <div className="bg-light-primary-container dark:bg-dark-primary-container rounded-md p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shrink-0">
                <Wallet className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="font-headline text-[14px] leading-snug font-bold text-light-on-primary dark:text-dark-on-primary">
                  {businessName || t(lang, 'appName')}
                </h1>
                <p className="font-label text-[11px] text-light-on-primary-container dark:text-dark-on-primary-container truncate">
                  {t(lang, 'appSubtitle')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="lg:hidden p-1 rounded text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenSyncModal();
              onCloseMobile();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t(lang, 'syncAccount')}</span>
          </button>
        </div>

        {/* 2. Main Actions */}
        <nav className="flex flex-col gap-0.5" aria-label={t(lang, 'sectionMain')}>
          <span className="px-2.5 pb-1 font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t(lang, 'sectionMain')}
          </span>

          <button
            type="button"
            onClick={() => {
              onSelectView('ledger');
              onOpenAddAccount();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap mb-0.5"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(lang, 'navAddAccount')}</span>
          </button>

          <button type="button" onClick={() => handleNav('ledger')} className={navBtnClass('ledger')}>
            <span className="flex items-center gap-2 min-w-0">
              <BookOpen className={iconClass('ledger')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navLedger')}</span>
            </span>
          </button>

          <button type="button" onClick={() => handleNav('limits')} className={navBtnClass('limits')}>
            <span className="flex items-center gap-2 min-w-0">
              <Gauge className={iconClass('limits')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navLimits')}</span>
            </span>
            {overLimitCount > 0 && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeView === 'limits'
                    ? 'text-white'
                    : 'text-debit dark:text-dark-debit'
                }`}
              >
                {overLimitCount}
              </span>
            )}
          </button>

          <button type="button" onClick={() => handleNav('reminders')} className={navBtnClass('reminders')}>
            <span className="flex items-center gap-2 min-w-0">
              <BellRing className={iconClass('reminders')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navReminders')}</span>
            </span>
            {pendingRemindersCount > 0 && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeView === 'reminders'
                    ? 'text-white'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {pendingRemindersCount}
              </span>
            )}
          </button>

          <button type="button" onClick={() => handleNav('recurring')} className={navBtnClass('recurring')}>
            <span className="flex items-center gap-2 min-w-0">
              <RefreshCw className={iconClass('recurring')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navRecurring')}</span>
            </span>
          </button>

          <button type="button" onClick={() => handleNav('items')} className={navBtnClass('items')}>
            <span className="flex items-center gap-2 min-w-0">
              <Package className={iconClass('items')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navItems')}</span>
            </span>
          </button>

          <button type="button" onClick={() => handleNav('whatsapp')} className={navBtnClass('whatsapp')}>
            <span className="flex items-center gap-2 min-w-0">
              <MessageCircle
                className={iconClass('whatsapp', 'text-credit dark:text-dark-credit')}
                aria-hidden="true"
              />
              <span className="truncate">{t(lang, 'navWhatsapp')}</span>
            </span>
          </button>

          <button type="button" onClick={() => handleNav('autoreply')} className={navBtnClass('autoreply')}>
            <span className="flex items-center gap-2 min-w-0">
              <Bot className={iconClass('autoreply')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navAutoReply')}</span>
            </span>
          </button>

          <button type="button" onClick={() => handleNav('bulk')} className={navBtnClass('bulk')}>
            <span className="flex items-center gap-2 min-w-0">
              <Megaphone className={iconClass('bulk')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navBulk')}</span>
            </span>
          </button>

          <button type="button" onClick={() => handleNav('reports')} className={navBtnClass('reports')}>
            <span className="flex items-center gap-2 min-w-0">
              <BarChart3 className={iconClass('reports')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navReports')}</span>
            </span>
          </button>
        </nav>

        {/* 3. Data Management */}
        <div className="flex flex-col gap-0.5 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className="px-2.5 pb-1 font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t(lang, 'sectionData')}
          </span>

          <button
            type="button"
            onClick={() => {
              onOpenSyncModal();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            <CloudCog className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
            <span className="truncate">{t(lang, 'navCloudSync')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onBackup();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
            <span className="truncate">{t(lang, 'navBackup')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onTriggerRestore();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
            <span className="truncate">{t(lang, 'navRestore')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenDriveModal();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-2 min-w-0">
              <HardDrive
                className={`w-4 h-4 shrink-0 ${
                  driveLinked
                    ? 'text-credit dark:text-dark-credit'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{t(lang, 'navDrive')}</span>
            </span>
            {driveLinked && (
              <span className="text-[11px] text-credit dark:text-dark-credit">
                {lang === 'ar' ? 'مربوط' : 'On'}
              </span>
            )}
          </button>
        </div>

        {/* 4. App Settings */}
        <div className="flex flex-col gap-0.5 pt-2.5 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className="px-2.5 pb-1 font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t(lang, 'sectionSettings')}
          </span>

          <button type="button" onClick={() => handleNav('settings')} className={navBtnClass('settings')}>
            <span className="flex items-center gap-2 min-w-0">
              <Settings className={iconClass('settings')} aria-hidden="true" />
              <span className="truncate">{t(lang, 'navSettings')}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleLanguage();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            <Languages className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
            <span className="truncate">{t(lang, 'navLanguage')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onShare();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-semibold transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
            <span className="truncate">{t(lang, 'navShare')}</span>
          </button>

          {!isInstalled && (
            <button
              type="button"
              onClick={() => {
                onOpenInstall();
                onCloseMobile();
              }}
              className="w-full mt-1 flex items-center gap-2 px-2.5 py-1.5 rounded border border-credit/40 dark:border-dark-credit/40 bg-credit-container/40 dark:bg-dark-primary-container/50 text-on-credit-container dark:text-dark-on-primary-container hover:opacity-90 text-[12px] font-semibold transition-opacity whitespace-nowrap"
            >
              <MonitorDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {lang === 'ar' ? 'تثبيت على اللابتوب' : 'Install on Laptop'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Footer Version */}
      <div className="p-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span className="font-label text-[11px] font-semibold">{t(lang, 'footerStorage')}</span>
        <span className="font-mono text-[11px] font-semibold tabular-nums">v2.5.0</span>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">{content}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className={`relative z-10 h-full ${isRtl ? 'mr-0' : 'ml-0'}`}>{content}</div>
        </div>
      )}
    </>
  );
};
