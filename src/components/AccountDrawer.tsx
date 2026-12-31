import React, { useState } from 'react';
import {
  X,
  Plus,
  Download,
  Printer,
  MessageCircle,
  Trash2,
  Edit3,
  AlertTriangle,
} from 'lucide-react';
import { AccountSummary, Language, LedgerTransaction } from '../types';
import { exportStatementCsv, fmtMoney, getCurrencySymbol } from '../utils/format';

interface AccountDrawerProps {
  account: AccountSummary | null;
  transactions: LedgerTransaction[];
  lang: Language;
  onClose: () => void;
  onAddTransaction: (payload: {
    accountId: string;
    date: string;
    description: string;
    credit: number;
    debit: number;
    reference?: string;
  }) => void;
  onDeleteTransaction: (txId: string) => void;
  onEditAccount: (account: AccountSummary) => void;
  onDeleteAccount: (accountId: string) => void;
  onWhatsApp: (account: AccountSummary) => void;
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  account,
  transactions,
  lang,
  onClose,
  onAddTransaction,
  onDeleteTransaction,
  onEditAccount,
  onDeleteAccount,
  onWhatsApp,
}) => {
  const [date, setDate] = useState('2026-12-30');
  const [description, setDescription] = useState('');
  const [credit, setCredit] = useState('');
  const [debit, setDebit] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!account) return null;

  const isRtl = lang === 'ar';
  const sym = getCurrencySymbol(account.currency, lang);
  const accTxs = [...transactions]
    .filter((tx) => tx.accountId === account.id)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));

  let running = 0;
  const rows = accTxs.map((tx) => {
    running += tx.credit - tx.debit;
    return { ...tx, running };
  });

  const debtAmount = Math.max(0, account.debit - account.credit);
  const usagePct = account.limit > 0 ? Math.min(100, Math.round((debtAmount / account.limit) * 100)) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cr = parseFloat(credit) || 0;
    const dr = parseFloat(debit) || 0;
    if (cr <= 0 && dr <= 0) return;
    onAddTransaction({
      accountId: account.id,
      date,
      description:
        description.trim() ||
        (cr > 0
          ? lang === 'ar'
            ? 'دفعة دائن (لك)'
            : 'Credit entry'
          : lang === 'ar'
          ? 'قيد مدين (عليك)'
          : 'Debit entry'),
      credit: cr,
      debit: dr,
    });
    setDescription('');
    setCredit('');
    setDebit('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/55" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative z-10 w-full max-w-2xl h-full bg-light-surface-container-lowest dark:bg-dark-surface flex flex-col overflow-hidden ${
          isRtl
            ? 'mr-auto border-r border-light-outline-variant dark:border-dark-outline-variant'
            : 'ml-auto border-l border-light-outline-variant dark:border-dark-outline-variant'
        }`}
      >
        {/* Header */}
        <div className="p-4 lg:p-5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface truncate">
              {account.name}
            </h2>
            <p className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {account.phone} · {account.category} · {account.currency}
            </p>
            {account.notes && (
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {account.notes}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEditAccount(account)}
              title={lang === 'ar' ? 'تعديل الحساب' : 'Edit account'}
              className="p-2 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary Strip & Limit Bar */}
        <div className="p-4 lg:p-5 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'إجمالي لك (دائن)' : 'Total Credit'}
              </div>
              <div className="font-mono text-[15px] font-bold text-credit dark:text-dark-credit tabular-nums">
                {fmtMoney(account.credit)} {sym}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'إجمالي عليك (مدين)' : 'Total Debit'}
              </div>
              <div className="font-mono text-[15px] font-bold text-debit dark:text-dark-debit tabular-nums">
                {fmtMoney(account.debit)} {sym}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'الرصيد الصافي' : 'Net Balance'}
              </div>
              <div
                className={`font-mono text-[15px] font-bold tabular-nums ${
                  account.net >= 0
                    ? 'text-credit dark:text-dark-credit'
                    : 'text-debit dark:text-dark-debit'
                }`}
              >
                {fmtMoney(account.net)} {sym} ({account.net >= 0 ? (lang === 'ar' ? 'لك' : 'Cr') : lang === 'ar' ? 'عليك' : 'Dr'})
              </div>
            </div>
          </div>

          {account.limit > 0 && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1">
                  {account.overLimit && (
                    <AlertTriangle className="w-3.5 h-3.5 text-debit dark:text-dark-debit" />
                  )}
                  {lang === 'ar' ? 'استهلاك سقف الحساب' : 'Credit Limit Usage'}
                </span>
                <span className="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {fmtMoney(debtAmount)} / {fmtMoney(account.limit)} {sym} ({usagePct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    account.overLimit
                      ? 'bg-debit dark:bg-dark-debit'
                      : 'bg-light-primary dark:bg-dark-primary'
                  }`}
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onWhatsApp(account)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:opacity-90"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إرسال عبر واتساب' : 'Send WhatsApp'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportStatementCsv(account, transactions)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تصدير CSV / Excel' : 'Export CSV'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'طباعة / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {/* Inline Add Transaction Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface grid grid-cols-2 sm:grid-cols-5 gap-2 items-end"
        >
          <label className="flex flex-col gap-1 col-span-2 sm:col-span-2">
            <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'ar' ? 'البيان / الوصف' : 'Description'}
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === 'ar' ? 'دفعة نقدية / فاتورة...' : 'Payment / invoice...'}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-1.5 text-[12px] text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-credit dark:text-dark-credit">
              {lang === 'ar' ? 'لك (دائن)' : 'Credit'}
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              placeholder="0.00"
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-1.5 font-mono text-[12px] text-credit dark:text-dark-credit"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-debit dark:text-dark-debit">
              {lang === 'ar' ? 'عليك (مدين)' : 'Debit'}
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={debit}
              onChange={(e) => setDebit(e.target.value)}
              placeholder="0.00"
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-1.5 font-mono text-[12px] text-debit dark:text-dark-debit"
            />
          </label>
          <button
            type="submit"
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:opacity-90 h-[34px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'ترحيل' : 'Post'}</span>
          </button>
          <label className="flex items-center gap-2 col-span-2 sm:col-span-5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>{lang === 'ar' ? 'تاريخ القيد:' : 'Date:'}</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-0.5 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
        </form>

        {/* Transactions Table */}
        <div className="flex-1 overflow-y-auto">
          <table className={`w-full border-collapse ${isRtl ? 'text-right' : 'text-left'}`}>
            <thead className="sticky top-0 bg-light-surface-container-high dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-3 py-2 text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'ar' ? 'التاريخ' : 'Date'}
                </th>
                <th className="px-3 py-2 text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'ar' ? 'البيان' : 'Description'}
                </th>
                <th className="px-3 py-2 text-[11px] font-semibold text-credit dark:text-dark-credit">
                  {lang === 'ar' ? 'لك' : 'Cr'}
                </th>
                <th className="px-3 py-2 text-[11px] font-semibold text-debit dark:text-dark-debit">
                  {lang === 'ar' ? 'عليك' : 'Dr'}
                </th>
                <th className="px-3 py-2 text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'ar' ? 'التراكمي' : 'Balance'}
                </th>
                <th className="px-2 py-2 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {lang === 'ar' ? 'لا توجد قيود مسجلة بعد لهذا الحساب.' : 'No transactions yet.'}
                  </td>
                </tr>
              ) : (
                rows.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  >
                    <td className="px-3 py-2.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="px-3 py-2.5 text-[12px] text-light-on-surface dark:text-dark-on-surface">
                      <div>{tx.description}</div>
                      {tx.reference && (
                        <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          #{tx.reference}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] font-semibold text-credit dark:text-dark-credit tabular-nums whitespace-nowrap">
                      {tx.credit > 0 ? fmtMoney(tx.credit) : '—'}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[12px] font-semibold text-debit dark:text-dark-debit tabular-nums whitespace-nowrap">
                      {tx.debit > 0 ? fmtMoney(tx.debit) : '—'}
                    </td>
                    <td
                      className={`px-3 py-2.5 font-mono text-[12px] font-semibold tabular-nums whitespace-nowrap ${
                        tx.running >= 0
                          ? 'text-credit dark:text-dark-credit'
                          : 'text-debit dark:text-dark-debit'
                      }`}
                    >
                      {fmtMoney(tx.running)}
                    </td>
                    <td className="px-2 py-2.5">
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        title={lang === 'ar' ? 'حذف القيد' : 'Delete entry'}
                        className="p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-debit dark:hover:text-dark-debit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Delete Account */}
        <div className="p-3 px-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between bg-light-surface-container-low dark:bg-dark-surface-container-low">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-debit dark:text-dark-debit hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'حذف هذا الحساب' : 'Delete Account'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-debit dark:text-dark-debit">
                {lang === 'ar' ? 'تأكيد حذف الحساب وجميع قيوده؟' : 'Confirm delete?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onDeleteAccount(account.id);
                  setConfirmDelete(false);
                }}
                className="px-2.5 py-1 rounded bg-debit dark:bg-dark-debit text-white dark:text-black text-[11px] font-semibold"
              >
                {lang === 'ar' ? 'نعم، احذف' : 'Yes, delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[11px]"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-[12px] font-semibold"
          >
            {lang === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
