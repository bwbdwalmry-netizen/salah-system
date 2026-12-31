import { Account, AccountSummary, CurrencyCode, Language, LedgerTransaction, PeriodFilter } from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { labelAr: string; labelEn: string; symbolAr: string; symbolEn: string; shortCode: string }
> = {
  YER: {
    labelAr: 'ريال يمني (ر.ي)',
    labelEn: 'Yemeni Rial (YER)',
    symbolAr: 'ر.ي',
    symbolEn: 'YER',
    shortCode: 'YER',
  },
  SAR: {
    labelAr: 'ريال سعودي (ر.س)',
    labelEn: 'Saudi Riyal (SAR)',
    symbolAr: 'ر.س',
    symbolEn: 'SAR',
    shortCode: 'SAR',
  },
  USD: {
    labelAr: 'دولار أمريكي ($)',
    labelEn: 'US Dollar ($)',
    symbolAr: '$',
    symbolEn: '$',
    shortCode: 'USD',
  },
};

export function fmtMoney(n: number): string {
  return Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getCurrencyLabel(code: CurrencyCode, lang: Language): string {
  return lang === 'ar' ? CURRENCY_META[code].labelAr : CURRENCY_META[code].labelEn;
}

export function getCurrencySymbol(code: CurrencyCode, lang: Language): string {
  return lang === 'ar' ? CURRENCY_META[code].symbolAr : CURRENCY_META[code].symbolEn;
}

export function computeAccountSummaries(
  accounts: Account[],
  transactions: LedgerTransaction[],
  period: PeriodFilter = 'all'
): AccountSummary[] {
  return accounts.map((acc) => {
    const accTxs = transactions.filter((tx) => {
      if (tx.accountId !== acc.id) return false;
      if (period !== 'all' && !tx.date.startsWith(period)) return false;
      return true;
    });
    const credit = accTxs.reduce((sum, tx) => sum + tx.credit, 0);
    const debit = accTxs.reduce((sum, tx) => sum + tx.debit, 0);
    const net = credit - debit;
    const overLimit = acc.limit > 0 && debit - credit > acc.limit;
    return {
      ...acc,
      credit,
      debit,
      net,
      overLimit,
      txCount: accTxs.length,
    };
  });
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('967') || digits.length > 10 ? digits : `967${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatTemplate(
  template: string,
  account: AccountSummary,
  lang: Language
): string {
  const label = account.net >= 0 ? (lang === 'ar' ? 'لك' : 'Credit') : lang === 'ar' ? 'عليك' : 'Debit';
  const currency = getCurrencySymbol(account.currency, lang);
  return template
    .replaceAll('{name}', account.name)
    .replaceAll('{balance}', fmtMoney(account.net))
    .replaceAll('{credit}', fmtMoney(account.credit))
    .replaceAll('{debit}', fmtMoney(account.debit))
    .replaceAll('{currency}', currency)
    .replaceAll('{label}', label);
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportStatementCsv(account: Account, transactions: LedgerTransaction[]) {
  const sorted = [...transactions]
    .filter((tx) => tx.accountId === account.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  let running = 0;
  const rows = [
    ['Date', 'Reference', 'Description', 'Credit', 'Debit', 'Running Balance'].join(','),
    ...sorted.map((tx) => {
      running += tx.credit - tx.debit;
      const desc = `"${tx.description.replaceAll('"', '""')}"`;
      return [
        tx.date,
        tx.reference || '',
        desc,
        tx.credit.toFixed(2),
        tx.debit.toFixed(2),
        running.toFixed(2),
      ].join(',');
    }),
  ];
  const safeName = account.name.replace(/\s+/g, '_');
  downloadTextFile(`statement_${safeName}.csv`, '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8');
}

export function exportAllAccountsCsv(summaries: AccountSummary[]) {
  const rows = [
    ['Account Name', 'Phone', 'Category', 'Currency', 'Credit', 'Debit', 'Net Balance', 'Limit'].join(','),
    ...summaries.map((acc) => {
      const name = `"${acc.name.replaceAll('"', '""')}"`;
      return [
        name,
        acc.phone,
        acc.category,
        acc.currency,
        acc.credit.toFixed(2),
        acc.debit.toFixed(2),
        acc.net.toFixed(2),
        acc.limit.toFixed(2),
      ].join(',');
    }),
  ];
  downloadTextFile('accounts_summary_2026.csv', '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8');
}
