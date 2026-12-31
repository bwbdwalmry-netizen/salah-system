import React from 'react';
import { Download, Printer } from 'lucide-react';
import { AccountSummary, CurrencyCode, Language } from '../types';
import { exportAllAccountsCsv, fmtMoney, getCurrencyLabel, getCurrencySymbol } from '../utils/format';

interface ReportsViewProps {
  lang: Language;
  summaries: AccountSummary[];
  categories: string[];
  activeCurrency: CurrencyCode;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  lang,
  summaries,
  categories,
  activeCurrency,
}) => {
  const currencies: CurrencyCode[] = ['YER', 'SAR', 'USD'];
  const currencyAccounts = summaries.filter((a) => a.currency === activeCurrency);
  const sym = getCurrencySymbol(activeCurrency, lang);

  const catBreakdown = categories
    .filter((c) => c !== 'عام')
    .map((cat) => {
      const list = currencyAccounts.filter((a) => a.category === cat);
      const credit = list.reduce((s, a) => s + a.credit, 0);
      const debit = list.reduce((s, a) => s + a.debit, 0);
      return { cat, count: list.length, credit, debit, net: credit - debit };
    });

  const maxBar = Math.max(
    1,
    ...catBreakdown.flatMap((c) => [c.credit, c.debit])
  );

  const topAccounts = [...currencyAccounts].sort(
    (a, b) => Math.abs(b.net) - Math.abs(a.net)
  );

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'التقارير والملخصات المالية' : 'Financial Reports'}
          </h2>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'ar'
              ? 'ملخص الأرصدة حسب العملات والتصنيفات مع إمكانية التصدير للطباعة.'
              : 'Summary balances across currencies and categories with CSV and print export.'}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => exportAllAccountsCsv(summaries)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[12px] font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تصدير Excel / CSV' : 'Export CSV'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
          >
            <Printer className="w-4 h-4" />
            <span>{lang === 'ar' ? 'طباعة التقرير / PDF' : 'Print / PDF'}</span>
          </button>
        </div>
      </div>

      {/* Multi-currency summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {currencies.map((code) => {
          const list = summaries.filter((a) => a.currency === code);
          const credit = list.reduce((s, a) => s + a.credit, 0);
          const debit = list.reduce((s, a) => s + a.debit, 0);
          const net = credit - debit;
          const curSym = getCurrencySymbol(code, lang);
          return (
            <div
              key={code}
              className={`bg-light-surface-container-lowest dark:bg-dark-surface-container-low border rounded-md p-4 flex flex-col gap-2 ${
                code === activeCurrency
                  ? 'border-light-primary dark:border-dark-primary'
                  : 'border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-title text-[14px] font-bold">
                  {getCurrencyLabel(code, lang)}
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {list.length} {lang === 'ar' ? 'حساب' : 'accts'}
                </span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'ar' ? 'لك:' : 'Credit:'}
                </span>
                <span className="font-mono font-semibold text-credit dark:text-dark-credit tabular-nums">
                  {fmtMoney(credit)} {curSym}
                </span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'ar' ? 'عليك:' : 'Debit:'}
                </span>
                <span className="font-mono font-semibold text-debit dark:text-dark-debit tabular-nums">
                  {fmtMoney(debit)} {curSym}
                </span>
              </div>
              <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-between text-[13px] font-bold">
                <span>{lang === 'ar' ? 'الصافي:' : 'Net:'}</span>
                <span
                  className={`font-mono tabular-nums ${
                    net >= 0
                      ? 'text-credit dark:text-dark-credit'
                      : 'text-debit dark:text-dark-debit'
                  }`}
                >
                  {fmtMoney(net)} {curSym} ({net >= 0 ? (lang === 'ar' ? 'لك' : 'Cr') : lang === 'ar' ? 'عليك' : 'Dr'})
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category breakdown bars for active currency */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-4">
        <h3 className="font-headline text-[16px] font-bold">
          {lang === 'ar'
            ? `توزيع التصنيفات (${getCurrencyLabel(activeCurrency, lang)})`
            : `Category Breakdown (${activeCurrency})`}
        </h3>
        <div className="flex flex-col gap-4">
          {catBreakdown.map((item) => (
            <div key={item.cat} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold">
                  {item.cat} ({item.count})
                </span>
                <span className="font-mono text-[12px] tabular-nums">
                  <span className="text-credit dark:text-dark-credit">
                    {fmtMoney(item.credit)} {sym}
                  </span>{' '}
                  / <span className="text-debit dark:text-dark-debit">
                    {fmtMoney(item.debit)} {sym}
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-2.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-credit dark:bg-dark-credit"
                    style={{ width: `${Math.round((item.credit / maxBar) * 100)}%` }}
                  />
                </div>
                <div className="h-2.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-debit dark:bg-dark-debit"
                    style={{ width: `${Math.round((item.debit / maxBar) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Accounts Table */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
        <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant font-headline text-[15px] font-bold">
          {lang === 'ar'
            ? `أعلى الحسابات حركةً (${activeCurrency})`
            : `Top Accounts (${activeCurrency})`}
        </div>
        <div className="overflow-x-auto">
          <table className={`w-full border-collapse ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-4 py-2.5 text-[12px] font-semibold">{lang === 'ar' ? 'الحساب' : 'Account'}</th>
                <th className="px-4 py-2.5 text-[12px] font-semibold">{lang === 'ar' ? 'التصنيف' : 'Category'}</th>
                <th className="px-4 py-2.5 text-[12px] font-semibold text-credit dark:text-dark-credit">{lang === 'ar' ? 'لك' : 'Credit'}</th>
                <th className="px-4 py-2.5 text-[12px] font-semibold text-debit dark:text-dark-debit">{lang === 'ar' ? 'عليك' : 'Debit'}</th>
                <th className="px-4 py-2.5 text-[12px] font-semibold">{lang === 'ar' ? 'الصافي' : 'Net'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {topAccounts.map((acc) => (
                <tr key={acc.id}>
                  <td className="px-4 py-2.5 text-[13px] font-semibold">{acc.name}</td>
                  <td className="px-4 py-2.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{acc.category}</td>
                  <td className="px-4 py-2.5 font-mono text-[12px] text-credit dark:text-dark-credit tabular-nums">{fmtMoney(acc.credit)}</td>
                  <td className="px-4 py-2.5 font-mono text-[12px] text-debit dark:text-dark-debit tabular-nums">{fmtMoney(acc.debit)}</td>
                  <td
                    className={`px-4 py-2.5 font-mono text-[12px] font-semibold tabular-nums ${
                      acc.net >= 0
                        ? 'text-credit dark:text-dark-credit'
                        : 'text-debit dark:text-dark-debit'
                    }`}
                  >
                    {fmtMoney(acc.net)} {sym} ({acc.net >= 0 ? (lang === 'ar' ? 'لك' : 'Cr') : lang === 'ar' ? 'عليك' : 'Dr'})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
