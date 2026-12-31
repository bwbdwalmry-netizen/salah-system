import React, { useState } from 'react';
import { Bot, CheckCircle2, Copy, MessageCircle, Plus, Send, Trash2 } from 'lucide-react';
import { AccountSummary, AutoReplyRule, Language, WhatsAppConfig } from '../types';
import { buildWhatsAppUrl, formatTemplate } from '../utils/format';

/* -------------------- 1. WhatsApp Integration View -------------------- */
interface WhatsAppViewProps {
  lang: Language;
  config: WhatsAppConfig;
  onUpdate: (next: WhatsAppConfig) => void;
  onToast: (msg: string) => void;
}

export const WhatsAppView: React.FC<WhatsAppViewProps> = ({
  lang,
  config,
  onUpdate,
  onToast,
}) => {
  const [phone, setPhone] = useState(config.businessPhone);
  const [reminderTpl, setReminderTpl] = useState(config.reminderTemplate);
  const [statementTpl, setStatementTpl] = useState(config.statementTemplate);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      ...config,
      businessPhone: phone.trim(),
      reminderTemplate: reminderTpl,
      statementTemplate: statementTpl,
    });
    onToast(lang === 'ar' ? 'تم حفظ قوالب واتساب بنجاح' : 'WhatsApp templates saved');
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'ربط واتساب وقوالب الرسائل' : 'WhatsApp Integration'}
          </h2>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {lang === 'ar'
              ? 'إعداد قوالب إرسال كشوف الحساب والتذكيرات عبر روابط واتساب المباشرة.'
              : 'Configure statement and reminder message templates for direct WhatsApp links.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onUpdate({ ...config, connected: !config.connected });
            onToast(
              !config.connected
                ? lang === 'ar'
                  ? 'تم تفعيل وضع الربط المباشر مع واتساب'
                  : 'WhatsApp link enabled'
                : lang === 'ar'
                ? 'تم إيقاف ربط واتساب'
                : 'WhatsApp link paused'
            );
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-[12px] font-semibold ${
            config.connected
              ? 'border border-credit dark:border-dark-credit text-credit dark:text-dark-credit'
              : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
          }`}
        >
          {config.connected ? <CheckCircle2 className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
          <span>
            {config.connected
              ? lang === 'ar'
                ? 'مرتبط وجاهز'
                : 'Connected'
              : lang === 'ar'
              ? 'تفعيل الربط الآن'
              : 'Enable Link'}
          </span>
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-5 flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">
            {lang === 'ar' ? 'رقم واتساب المنشأة (مع رمز الدولة)' : 'Business WhatsApp Number'}
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 font-mono text-[13px] max-w-xs"
          />
        </label>

        <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
          {lang === 'ar'
            ? 'المتغيرات المتاحة: {name}  {balance}  {credit}  {debit}  {currency}  {label}'
            : 'Placeholders: {name}  {balance}  {credit}  {debit}  {currency}  {label}'}
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">
            {lang === 'ar' ? 'قالب رسالة التذكير بالرصيد' : 'Balance Reminder Template'}
          </span>
          <textarea
            rows={3}
            value={reminderTpl}
            onChange={(e) => setReminderTpl(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 text-[13px]"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold">
            {lang === 'ar' ? 'قالب ملخص كشف الحساب' : 'Account Statement Template'}
          </span>
          <textarea
            rows={4}
            value={statementTpl}
            onChange={(e) => setStatementTpl(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 text-[13px]"
          />
        </label>

        <div>
          <button
            type="submit"
            className="px-5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90"
          >
            {lang === 'ar' ? 'حفظ الإعدادات والقوالب' : 'Save Templates'}
          </button>
        </div>
      </form>
    </div>
  );
};

/* -------------------- 2. Auto-Reply Rules View -------------------- */
interface AutoReplyViewProps {
  lang: Language;
  rules: AutoReplyRule[];
  onAdd: (keyword: string, reply: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const AutoReplyView: React.FC<AutoReplyViewProps> = ({
  lang,
  rules,
  onAdd,
  onToggle,
  onDelete,
}) => {
  const [keyword, setKeyword] = useState('');
  const [reply, setReply] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() || !reply.trim()) return;
    onAdd(keyword.trim(), reply.trim());
    setKeyword('');
    setReply('');
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5 max-w-4xl">
      <div>
        <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
          {lang === 'ar' ? 'إعدادات الرد الآلي' : 'Auto-Reply Rules'}
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {lang === 'ar'
            ? 'عرّف الكلمات المفتاحية التي تطلق رداً آلياً بكشف الحساب أو معلومات التواصل.'
            : 'Define keyword triggers for automated WhatsApp balance replies.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold">
              {lang === 'ar' ? 'الكلمة المفتاحية' : 'Keyword'}
            </span>
            <input
              type="text"
              required
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: رصيد / فاتورة' : 'e.g. balance'}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-[12px] font-semibold">
              {lang === 'ar' ? 'نص الرد التلقائي' : 'Automated Reply'}
            </span>
            <input
              type="text"
              required
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'مرحباً {name}، رصيدكم الحالي هو {balance}...'
                  : 'Hello {name}, your current balance is {balance}...'
              }
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
            />
          </label>
        </div>
        <div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إضافة قاعدة رد' : 'Add Rule'}</span>
          </button>
        </div>
      </form>

      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
        {rules.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
            {lang === 'ar' ? 'لا توجد قواعد رد آلي بعد.' : 'No auto-reply rules yet.'}
          </div>
        ) : (
          rules.map((rule) => (
            <div key={rule.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'ar' ? 'عند إرسال:' : 'Trigger:'} "{rule.keyword}"
                </div>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {rule.reply}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggle(rule.id)}
                  className={`px-3 py-1 rounded text-[11px] font-semibold border ${
                    rule.enabled
                      ? 'border-credit dark:border-dark-credit text-credit dark:text-dark-credit'
                      : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {rule.enabled
                    ? lang === 'ar'
                      ? 'مفعّل'
                      : 'Enabled'
                    : lang === 'ar'
                    ? 'معطّل'
                    : 'Disabled'}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(rule.id)}
                  className="p-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-debit dark:hover:text-dark-debit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* -------------------- 3. Bulk Messaging View -------------------- */
interface BulkMessagingViewProps {
  lang: Language;
  accounts: AccountSummary[];
  template: string;
  onToast: (msg: string) => void;
}

export const BulkMessagingView: React.FC<BulkMessagingViewProps> = ({
  lang,
  accounts,
  template,
  onToast,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'debit' | 'overlimit'>('all');
  const [message, setMessage] = useState(template);
  const [selectedIds, setSelectedIds] = useState<string[]>(accounts.map((a) => a.id));

  const visibleAccounts = accounts.filter((a) => {
    if (filterMode === 'debit') return a.net < 0;
    if (filterMode === 'overlimit') return a.overLimit;
    return true;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const targets = visibleAccounts.filter((a) => selectedIds.includes(a.id));

  const handleCopyBatch = () => {
    const text = targets
      .map((acc) => `${acc.name} (${acc.phone}):\n${formatTemplate(message, acc, lang)}`)
      .join('\n\n---\n\n');
    navigator.clipboard?.writeText(text);
    onToast(
      lang === 'ar'
        ? `تم نسخ رسائل ${targets.length} حساب إلى الحافظة`
        : `Copied ${targets.length} messages to clipboard`
    );
  };

  return (
    <div className="p-4 lg:p-6 pb-24 flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface">
          {lang === 'ar' ? 'الإرسال الجماعي للتذكيرات وكشوف الحساب' : 'Bulk Messaging'}
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {lang === 'ar'
            ? 'اختر مجموعة الحسابات ومعاينة الرسالة المخصصة لكل عميل أو مورد قبل الإرسال.'
            : 'Select accounts and preview personalized messages before sending.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold">
              {lang === 'ar' ? `المستلمون (${targets.length})` : `Recipients (${targets.length})`}
            </span>
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as 'all' | 'debit' | 'overlimit')}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-1 text-[12px]"
            >
              <option value="all">{lang === 'ar' ? 'كل الحسابات' : 'All Accounts'}</option>
              <option value="debit">{lang === 'ar' ? 'عليك (مدين فقط)' : 'Debit Only'}</option>
              <option value="overlimit">{lang === 'ar' ? 'تجاوز السقف فقط' : 'Over Limit Only'}</option>
            </select>
          </div>

          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-72 overflow-y-auto border-t border-light-outline-variant dark:border-dark-outline-variant">
            {visibleAccounts.map((acc) => {
              const checked = selectedIds.includes(acc.id);
              return (
                <label
                  key={acc.id}
                  className="py-2.5 px-1 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelect(acc.id)}
                      className="rounded"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold truncate">{acc.name}</div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {acc.phone} · {acc.currency}
                      </div>
                    </div>
                  </div>
                  <a
                    href={buildWhatsAppUrl(acc.phone, formatTemplate(message, acc, lang))}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-credit dark:text-dark-credit text-[11px] font-semibold whitespace-nowrap"
                  >
                    <Send className="w-3 h-3" />
                    <span>{lang === 'ar' ? 'إرسال' : 'Send'}</span>
                  </a>
                </label>
              );
            })}
          </div>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-4 flex flex-col gap-3">
          <span className="text-[13px] font-semibold">
            {lang === 'ar' ? 'نص الرسالة المخصصة' : 'Message Template'}
          </span>
          <textarea
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 text-[13px]"
          />
          {targets[0] && (
            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[12px]">
              <div className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                {lang === 'ar' ? `معاينة (${targets[0].name}):` : `Preview (${targets[0].name}):`}
              </div>
              <p className="whitespace-pre-wrap">{formatTemplate(message, targets[0], lang)}</p>
            </div>
          )}
          <button
            type="button"
            disabled={targets.length === 0}
            onClick={handleCopyBatch}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold disabled:opacity-50"
          >
            <Copy className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? `نسخ جميع الرسائل (${targets.length})`
                : `Copy All Messages (${targets.length})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
