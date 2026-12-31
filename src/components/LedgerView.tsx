import React from 'react';
import {
  Plus,
  AlertTriangle,
  FolderOpen,
  FileText,
  Zap,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import { AccountSummary, CurrencyCode, Language } from '../types';
import { fmtMoney, getCurrencySymbol } from '../utils/format';
import { t } from '../i18n';

interface LedgerViewProps {
  lang: Language;
  categories: string[];
  activeCategory: string;
  activeCurrency: CurrencyCode;
  accounts: AccountSummary[];
  allCurrencyAccounts: AccountSummary[];
  compactRows: boolean;
  driveLinked: boolean;
  onSelectCategory: (cat: string) => void;
  onDeleteCategory: (cat: string) => void;
  onOpenAddCategory: () => void;
  onLinkDrive: () => void;
  onSelectAccount: (accountId: string) => void;
  onQuickTxForAccount: (accountId: string) => void;
  onWhatsAppForAccount: (account: AccountSummary) => void;
  onOpenAddAccount: () => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

const DEFAULT_CATEGORIES = ['عام', 'عملاء', 'موردين'];

export const LedgerView: React.FC<LedgerViewProps> = ({
  lang,
  categories,
  activeCategory,
  activeCurrency,
  accounts,
  allCurrencyAccounts,
  compactRows,
  driveLinked,
  onSelectCategory,
  onDeleteCategory,
  onOpenAddCategory,
  onLinkDrive,
  onSelectAccount,
  onQuickTxForAccount,
  onWhatsAppForAccount,
  onOpenAddAccount,
  onClearFilters,
  hasActiveFilters,
}) => {
  const isRtl = lang === 'ar';
  const currencySym = getCurrencySymbol(activeCurrency, lang);
  const cellPad = compactRows ? 'px-4 py-2' : 'px-4 py-3';

  const getCategoryCount = (cat: string) => {
    if (cat === 'عام') return allCurrencyAccounts.length;
    return allCurrencyAccounts.filter((a) => a.category === cat).length;
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Category Tabs Bar */}
      <div className="bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2" role="tablist">
          {categories.map((cat) => {
            const active = cat === activeCategory;
            const isCustom = !DEFAULT_CATEGORIES.includes(cat);
            const count = getCategoryCount(cat);
            return (
              <div key={cat} className="inline-flex items-center">
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(cat)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded font-label text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/80' : 'opacity-70'
                    }`}
                  >
                    {count}
                  </span>
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat)}
                    title={lang === 'ar' ? `حذف تصنيف ${cat}` : `Delete ${cat}`}
                    className="p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-debit dark:hover:text-dark-debit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenAddCategory}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t(lang, 'newCategory')}</span>
        </button>
      </div>

      {/* Google Drive Warning Banner */}
      {!driveLinked && (
        <div className="mx-4 lg:mx-6 mt-3 bg-debit-container dark:bg-warning-container border border-debit dark:border-warning-border rounded-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="w-4 h-4 text-on-debit-container dark:text-on-warning-container shrink-0"
              aria-hidden="true"
            />
            <span className="font-body text-[13px] text-on-debit-container dark:text-on-warning-container">
              {t(lang, 'driveWarning')}
            </span>
          </div>
          <button
            type="button"
            onClick={onLinkDrive}
            className="px-3 py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {t(lang, 'linkDriveNow')}
          </button>
        </div>
      )}

      {/* Main Accounts Table */}
      <section className="flex-1 p-4 lg:p-6 pb-24">
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className={`w-full border-collapse ${isRtl ? 'text-right' : 'text-left'}`}>
              <thead className="bg-light-surface-container-high dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {t(lang, 'colAccount')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {t(lang, 'colCategory')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-[12px] font-semibold text-credit dark:text-dark-credit whitespace-nowrap">
                    {t(lang, 'colCredit')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-[12px] font-semibold text-debit dark:text-dark-debit whitespace-nowrap">
                    {t(lang, 'colDebit')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {t(lang, 'colNet')}
                  </th>
                  <th scope="col" className="px-4 py-3 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {t(lang, 'colLimit')}
                  </th>
                </tr>
              </thead>

              {accounts.length > 0 && (
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {accounts.map((acc) => {
                    const isCredit = acc.net >= 0;
                    const netClass = isCredit
                      ? 'text-credit dark:text-dark-credit'
                      : 'text-debit dark:text-dark-debit';
                    const netLabel = isCredit ? t(lang, 'labelCredit') : t(lang, 'labelDebit');

                    return (
                      <tr
                        key={acc.id}
                        onClick={() => onSelectAccount(acc.id)}
                        className="group cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-100"
                      >
                        <td className={cellPad}>
                          <div className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            {acc.name}
                          </div>
                          <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {acc.phone} · {acc.txCount}{' '}
                            {lang === 'ar' ? 'قيد' : 'entries'}
                          </div>
                        </td>
                        <td className={`${cellPad} font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap`}>
                          {acc.category}
                        </td>
                        <td className={`${cellPad} font-mono text-[13px] font-semibold text-credit dark:text-dark-credit tabular-nums whitespace-nowrap`}>
                          {fmtMoney(acc.credit)}
                        </td>
                        <td className={`${cellPad} font-mono text-[13px] font-semibold text-debit dark:text-dark-debit tabular-nums whitespace-nowrap`}>
                          {fmtMoney(acc.debit)}
                        </td>
                        <td className={`${cellPad} font-mono text-[13px] font-semibold ${netClass} tabular-nums whitespace-nowrap`}>
                          {fmtMoney(acc.net)} ({netLabel})
                        </td>
                        <td className={cellPad}>
                          <div className="flex items-center justify-between gap-2">
                            {acc.overLimit ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-[11px] font-semibold whitespace-nowrap">
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                {t(lang, 'overLimit')}
                              </span>
                            ) : (
                              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                                {t(lang, 'limitPrefix')} {fmtMoney(acc.limit)} {currencySym}
                              </span>
                            )}

                            <div
                              className="flex items-center gap-1 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => onQuickTxForAccount(acc.id)}
                                title={t(lang, 'quickTx')}
                                className="p-1.5 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-debit dark:text-on-warning-container"
                              >
                                <Zap className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onWhatsAppForAccount(acc)}
                                title={lang === 'ar' ? 'إرسال تذكير واتساب' : 'Send WhatsApp'}
                                className="p-1.5 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-credit dark:text-dark-credit"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectAccount(acc.id)}
                                title={lang === 'ar' ? 'كشف الحساب' : 'Statement'}
                                className="p-1.5 rounded hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
          </div>

          {/* Empty State */}
          {accounts.length === 0 && (
            <div className="py-16 px-6 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-16 h-16 rounded-full bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <FolderOpen className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  {t(lang, 'emptyTitle')}
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {t(lang, 'emptyDesc')}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onClearFilters}
                    className="px-4 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-[12px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  >
                    {lang === 'ar' ? 'مسح الفلاتر' : 'Clear Filters'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenAddAccount}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:opacity-90"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t(lang, 'navAddAccount')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
