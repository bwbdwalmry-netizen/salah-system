import React, { useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  Check,
  MessageCircle,
  Package,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  Account,
  AccountSummary,
  CatalogItem,
  CurrencyCode,
  Language,
  RecurringRule,
  Reminder,
} from '../types';
import { fmtMoney, getCurrencySymbol } from '../utils/format';

/* -------------------- 1. Credit Limits View -------------------- */
interface LimitsViewProps {
  lang: Language;
  accounts: AccountSummary[];
  onUpdateLimit: (accountId: string, newLimit: number) => void;
  onSelectAccount: (accountId: string) => void;
}

export const LimitsView: React.FC<LimitsViewProps> = ({
  lang,
  accounts,
  onUpdateLimit,
  onSelectAccount,
}) => {
  const [editing, setEditing] = useState<Record<string, string>>({});
  const overCount = accounts.filter((a) => a.overLimit).length;

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'سقف الحسابات ومراقبة التجاوز' : 'Account Credit Limits'}
          </h2>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'ar'
              ? `إجمالي الحسابات: ${accounts.length} · متجاوز للسقف: ${overCount}`
              : `Total accounts: ${accounts.length} · Over limit: ${overCount}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc) => {
          const sym = getCurrencySymbol(acc.currency, lang);
          const debt = Math.max(0, acc.debit - acc.credit);
          const pct = acc.limit > 0 ? Math.min(100, Math.round((debt / acc.limit) * 100)) : 0;
          const draft = editing[acc.id] ?? String(acc.limit);

          return (
            <div
              key={acc.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectAccount(acc.id)}
                  className="text-start hover:underline min-w-0"
                >
                  <div className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                    {acc.name}
                  </div>
                  <div className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {acc.category} · {acc.currency} · {acc.phone}
                  </div>
                </button>
                {acc.overLimit ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-[11px] font-semibold whitespace-nowrap">
                    <AlertTriangle className="w-3 h-3" />
                    {lang === 'ar' ? 'تجاوز السقف' : 'Over Limit'}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-credit dark:text-dark-credit whitespace-nowrap">
                    {lang === 'ar' ? 'ضمن السقف' : 'Within Limit'}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'ar' ? 'المديونية الحالية' : 'Current Debit Balance'}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {fmtMoney(debt)} / {fmtMoney(acc.limit)} {sym} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      acc.overLimit
                        ? 'bg-debit dark:bg-dark-debit'
                        : 'bg-light-primary dark:bg-dark-primary'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  min="0"
                  value={draft}
                  onChange={(e) =>
                    setEditing((prev) => ({ ...prev, [acc.id]: e.target.value }))
                  }
                  className="flex-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-1.5 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateLimit(acc.id, Math.max(0, parseFloat(draft) || 0));
                  }}
                  className="px-3.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:opacity-90 whitespace-nowrap"
                >
                  {lang === 'ar' ? 'تحديث السقف' : 'Update'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 2. Reminders View -------------------- */
interface RemindersViewProps {
  lang: Language;
  accounts: AccountSummary[];
  reminders: Reminder[];
  onAddReminder: (payload: Omit<Reminder, 'id' | 'done'>) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onWhatsAppReminder: (acc: AccountSummary, note: string) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  lang,
  accounts,
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onWhatsAppReminder,
}) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [dueDate, setDueDate] = useState('2027-01-10');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId || !note.trim()) return;
    onAddReminder({
      accountId,
      dueDate,
      amount: parseFloat(amount) || 0,
      note: note.trim(),
    });
    setAmount('');
    setNote('');
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
          {lang === 'ar' ? 'تذكيرات السداد والمراجعة' : 'Payment Reminders'}
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {lang === 'ar'
            ? 'جدولة مواعيد التحصيل والسداد وإرسال تذكير مباشر عبر واتساب.'
            : 'Schedule collection/payment dates and launch WhatsApp reminders.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'الحساب' : 'Account'}
          </span>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 text-[12px] text-light-on-surface dark:text-dark-on-surface"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}
          </span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'المبلغ المستحق' : 'Amount'}
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'ملاحظة التذكير' : 'Note'}
          </span>
          <input
            type="text"
            required
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={lang === 'ar' ? 'تسوية دفعة...' : 'Follow up payment...'}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 text-[12px] text-light-on-surface dark:text-dark-on-surface"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:opacity-90 h-[36px]"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة تذكير' : 'Add Reminder'}</span>
        </button>
      </form>

      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {reminders.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <BellRing className="w-8 h-8 mx-auto mb-2 opacity-50" />
            {lang === 'ar' ? 'لا توجد تذكيرات حالياً.' : 'No reminders yet.'}
          </div>
        ) : (
          reminders.map((rem) => {
            const acc = accounts.find((a) => a.id === rem.accountId);
            return (
              <div
                key={rem.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id)}
                    aria-label="Toggle reminder"
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                      rem.done
                        ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary text-white'
                        : 'border-light-outline dark:border-dark-outline'
                    }`}
                  >
                    {rem.done && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <div className="min-w-0">
                    <div
                      className={`text-[14px] font-semibold ${
                        rem.done
                          ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {rem.note}
                    </div>
                    <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono tabular-nums">
                      {acc?.name || '—'} · {rem.dueDate}
                      {rem.amount > 0 && ` · ${fmtMoney(rem.amount)} ${acc?.currency || ''}`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {acc && !rem.done && (
                    <button
                      type="button"
                      onClick={() => onWhatsAppReminder(acc, rem.note)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-credit dark:text-dark-credit text-[12px] font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'تذكير واتساب' : 'Remind'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(rem.id)}
                    className="p-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-debit dark:hover:text-dark-debit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* -------------------- 3. Recurring Rules View -------------------- */
interface RecurringViewProps {
  lang: Language;
  accounts: Account[];
  rules: RecurringRule[];
  onAddRule: (rule: Omit<RecurringRule, 'id'>) => void;
  onToggleRule: (id: string) => void;
  onRunRuleNow: (rule: RecurringRule) => void;
  onDeleteRule: (id: string) => void;
}

export const RecurringView: React.FC<RecurringViewProps> = ({
  lang,
  accounts,
  rules,
  onAddRule,
  onToggleRule,
  onRunRuleNow,
  onDeleteRule,
}) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'credit' | 'debit'>('debit');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly'>('monthly');
  const [nextDate, setNextDate] = useState('2027-01-01');

  const freqLabel = (f: RecurringRule['frequency']) => {
    if (lang === 'ar') {
      return f === 'daily' ? 'يومي' : f === 'weekly' ? 'أسبوعي' : f === 'monthly' ? 'شهري' : 'ربع سنوي';
    }
    return f.charAt(0).toUpperCase() + f.slice(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount) || 0;
    if (!accountId || amt <= 0 || !description.trim()) return;
    onAddRule({
      accountId,
      description: description.trim(),
      type,
      amount: amt,
      frequency,
      nextDate,
      active: true,
    });
    setDescription('');
    setAmount('');
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
          {lang === 'ar' ? 'القيود المتكررة تلقائياً' : 'Recurring Transactions'}
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {lang === 'ar'
            ? 'أتمتة القيود اليومية والأسبوعية والشهرية مع إمكانية الترحيل الفوري بنقرة واحدة.'
            : 'Automate daily, weekly, and monthly entries with one-click posting.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'الحساب' : 'Account'}</span>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 text-[12px]"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'البيان' : 'Description'}</span>
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={lang === 'ar' ? 'إيجار / اشتراك...' : 'Rent / Retainer...'}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 text-[12px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'النوع' : 'Type'}</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'credit' | 'debit')}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 text-[12px]"
          >
            <option value="debit">{lang === 'ar' ? 'عليك (مدين)' : 'Debit'}</option>
            <option value="credit">{lang === 'ar' ? 'لك (دائن)' : 'Credit'}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'المبلغ' : 'Amount'}</span>
          <input
            type="number"
            required
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 font-mono text-[12px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'التكرار / القادم' : 'Frequency'}</span>
          <div className="flex gap-1">
            <select
              value={frequency}
              onChange={(e) =>
                setFrequency(e.target.value as RecurringRule['frequency'])
              }
              className="w-1/2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-1.5 py-2 text-[11px]"
            >
              <option value="daily">{lang === 'ar' ? 'يومي' : 'Daily'}</option>
              <option value="weekly">{lang === 'ar' ? 'أسبوعي' : 'Weekly'}</option>
              <option value="monthly">{lang === 'ar' ? 'شهري' : 'Monthly'}</option>
              <option value="quarterly">{lang === 'ar' ? 'ربع سنوي' : 'Quarterly'}</option>
            </select>
            <input
              type="date"
              value={nextDate}
              onChange={(e) => setNextDate(e.target.value)}
              className="w-1/2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-1.5 py-2 font-mono text-[11px]"
            />
          </div>
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold h-[36px]"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة جدول' : 'Add Rule'}</span>
        </button>
      </form>

      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {rules.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <RefreshCw className="w-8 h-8 mx-auto mb-2 opacity-50" />
            {lang === 'ar' ? 'لا توجد قيود متكررة مضافة.' : 'No recurring rules yet.'}
          </div>
        ) : (
          rules.map((rule) => {
            const acc = accounts.find((a) => a.id === rule.accountId);
            return (
              <div
                key={rule.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {rule.description}
                  </div>
                  <div className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono tabular-nums">
                    {acc?.name || '—'} · {freqLabel(rule.frequency)} · {rule.nextDate} ·{' '}
                    <span
                      className={
                        rule.type === 'credit'
                          ? 'text-credit dark:text-dark-credit font-semibold'
                          : 'text-debit dark:text-dark-debit font-semibold'
                      }
                    >
                      {fmtMoney(rule.amount)} {acc?.currency || ''} (
                      {rule.type === 'credit' ? (lang === 'ar' ? 'لك' : 'Cr') : lang === 'ar' ? 'عليك' : 'Dr'})
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleRule(rule.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                      rule.active
                        ? 'border-credit dark:border-dark-credit text-credit dark:text-dark-credit'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {rule.active
                      ? lang === 'ar'
                        ? 'مفعّل'
                        : 'Active'
                      : lang === 'ar'
                      ? 'متوقف'
                      : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRunRuleNow(rule)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
                  >
                    <Play className="w-3 h-3" />
                    <span>{lang === 'ar' ? 'ترحيل الآن' : 'Post Now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    className="p-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-debit dark:hover:text-dark-debit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* -------------------- 4. Items Catalog View -------------------- */
interface ItemsViewProps {
  lang: Language;
  items: CatalogItem[];
  activeCurrency: CurrencyCode;
  onAddItem: (item: Omit<CatalogItem, 'id'>) => void;
  onDeleteItem: (id: string) => void;
}

export const ItemsView: React.FC<ItemsViewProps> = ({
  lang,
  items,
  activeCurrency,
  onAddItem,
  onDeleteItem,
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState(lang === 'ar' ? 'قطعة' : 'Unit');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>(activeCurrency);
  const [stock, setStock] = useState('10');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddItem({
      name: name.trim(),
      sku: sku.trim() || `ITM-${Date.now().toString().slice(-4)}`,
      unit: unit.trim() || 'قطعة',
      price: parseFloat(price) || 0,
      currency,
      stock: parseInt(stock, 10) || 0,
    });
    setName('');
    setSku('');
    setPrice('');
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
          {lang === 'ar' ? 'دليل الأصناف والأسعار' : 'Items & Pricing Catalog'}
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {lang === 'ar'
            ? 'أضف أصنافك لاستخدامها مباشرة في نافذة القيد الفوري.'
            : 'Manage items to quickly populate debit transactions.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <label className="flex flex-col gap-1 lg:col-span-2">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'اسم الصنف' : 'Item Name'}</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'ar' ? 'مثال: كرتون حليب...' : 'e.g. Milk Carton...'}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 text-[12px]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'الرمز / الوحدة' : 'SKU / Unit'}</span>
          <div className="flex gap-1">
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="SKU"
              className="w-1/2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-2 font-mono text-[11px]"
            />
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder={lang === 'ar' ? 'وحدة' : 'Unit'}
              className="w-1/2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-2 text-[11px]"
            />
          </div>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'السعر' : 'Price'}</span>
          <div className="flex gap-1">
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-3/5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2 py-2 font-mono text-[12px]"
            />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="w-2/5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-1 py-2 text-[11px]"
            >
              <option value="YER">YER</option>
              <option value="SAR">SAR</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">{lang === 'ar' ? 'المخزون' : 'Stock'}</span>
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-2 font-mono text-[12px]"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold h-[36px]"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة صنف' : 'Add Item'}</span>
        </button>
      </form>

      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full border-collapse ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-4 py-3 text-[12px] font-semibold">{lang === 'ar' ? 'الصنف' : 'Item'}</th>
                <th className="px-4 py-3 text-[12px] font-semibold">{lang === 'ar' ? 'الرمز' : 'SKU'}</th>
                <th className="px-4 py-3 text-[12px] font-semibold">{lang === 'ar' ? 'الوحدة' : 'Unit'}</th>
                <th className="px-4 py-3 text-[12px] font-semibold">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                <th className="px-4 py-3 text-[12px] font-semibold">{lang === 'ar' ? 'المتوفر' : 'Stock'}</th>
                <th className="px-4 py-3 w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Package className="w-7 h-7 mx-auto mb-2 opacity-50" />
                    {lang === 'ar' ? 'لا توجد أصناف مسجلة.' : 'No items yet.'}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
                    <td className="px-4 py-3 text-[13px] font-semibold">{item.name}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.sku}</td>
                    <td className="px-4 py-3 text-[12px]">{item.unit}</td>
                    <td className="px-4 py-3 font-mono text-[13px] font-semibold text-credit dark:text-dark-credit tabular-nums">
                      {fmtMoney(item.price)} {getCurrencySymbol(item.currency, lang)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] tabular-nums">{item.stock}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-debit dark:hover:text-dark-debit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
