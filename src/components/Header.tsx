import React from 'react';
import { Banknote, Search, CalendarDays, Sun, Moon, Menu } from 'lucide-react';
import { CurrencyCode, Language, PeriodFilter, StatusFilter } from '../types';
import { getCurrencyLabel } from '../utils/format';
import { t } from '../i18n';

interface HeaderProps {
  lang: Language;
  isDark: boolean;
  activeCurrency: CurrencyCode;
  searchQuery: string;
  periodFilter: PeriodFilter;
  statusFilter: StatusFilter;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onSearchChange: (q: string) => void;
  onPeriodChange: (period: PeriodFilter) => void;
  onStatusChange: (status: StatusFilter) => void;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  isDark,
  activeCurrency,
  searchQuery,
  periodFilter,
  statusFilter,
  searchInputRef,
  onCurrencyChange,
  onSearchChange,
  onPeriodChange,
  onStatusChange,
  onToggleTheme,
  onOpenMobileMenu,
}) => {
  const isRtl = lang === 'ar';

  return (
    <header className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 bg-light-primary-container dark:bg-dark-primary-container px-3 py-1.5 rounded-md">
          <Banknote
            className="w-4 h-4 text-light-on-primary-container dark:text-dark-on-primary-container shrink-0"
            aria-hidden="true"
          />
          <select
            aria-label={t(lang, 'activeCurrency')}
            value={activeCurrency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="bg-transparent border-0 text-light-on-primary dark:text-dark-on-primary font-headline text-[14px] font-semibold focus:outline-none cursor-pointer"
          >
            {(['YER', 'SAR', 'USD'] as CurrencyCode[]).map((code) => (
              <option
                key={code}
                value={code}
                className="bg-light-surface-container-lowest dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface"
              >
                {getCurrencyLabel(code, lang)}
              </option>
            ))}
          </select>
        </div>

        <span className="hidden sm:inline font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          {t(lang, 'activeCurrency')}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative flex items-center">
          <Search
            className={`w-4 h-4 absolute text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none ${
              isRtl ? 'right-2.5' : 'left-2.5'
            }`}
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className={`w-48 sm:w-56 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container py-1.5 font-body text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:border-light-primary dark:focus:border-dark-primary ${
              isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'
            }`}
          />
        </div>

        {/* Period */}
        <div className="relative flex items-center">
          <CalendarDays
            className={`w-4 h-4 absolute text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none ${
              isRtl ? 'right-2.5' : 'left-2.5'
            }`}
            aria-hidden="true"
          />
          <select
            aria-label="Period"
            value={periodFilter}
            onChange={(e) => onPeriodChange(e.target.value as PeriodFilter)}
            className={`rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container py-1.5 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary ${
              isRtl ? 'pr-8 pl-3' : 'pl-8 pr-3'
            }`}
          >
            <option value="all">{t(lang, 'periodAll')}</option>
            <option value="2026-12">{t(lang, 'periodDec')}</option>
            <option value="2026-11">{t(lang, 'periodNov')}</option>
            <option value="2026-10">{t(lang, 'periodOct')}</option>
          </select>
        </div>

        {/* Status Filter */}
        <select
          aria-label="Filter status"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-1.5 font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
        >
          <option value="all">{t(lang, 'filterAll')}</option>
          <option value="credit">{t(lang, 'filterCredit')}</option>
          <option value="debit">{t(lang, 'filterDebit')}</option>
          <option value="overlimit">{t(lang, 'filterOverlimit')}</option>
        </select>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-[12px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-on-warning-container" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 text-light-primary" aria-hidden="true" />
          )}
          <span>{isDark ? t(lang, 'themeLight') : t(lang, 'themeDark')}</span>
        </button>
      </div>
    </header>
  );
};
