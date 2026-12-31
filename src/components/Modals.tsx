import React, { useEffect, useState } from 'react';
import {
  X,
  HardDrive,
  FolderOpen,
  CheckCircle2,
  Download,
  History,
  RotateCcw,
  Trash2,
  Save,
} from 'lucide-react';
import {
  Account,
  AccountSummary,
  CatalogItem,
  CurrencyCode,
  Language,
} from '../types';
import { getCurrencyLabel } from '../utils/format';
import { formatFileSize, LocalSnapshot } from '../utils/localBackup';

/* -------------------- Add / Edit Account Modal -------------------- */
interface AccountModalProps {
  open: boolean;
  lang: Language;
  categories: string[];
  activeCurrency: CurrencyCode;
  editingAccount: AccountSummary | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    phone: string;
    category: string;
    currency: CurrencyCode;
    limit: number;
    notes: string;
    openingCredit: number;
    openingDebit: number;
  }) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  open,
  lang,
  categories,
  activeCurrency,
  editingAccount,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('عملاء');
  const [currency, setCurrency] = useState<CurrencyCode>(activeCurrency);
  const [limit, setLimit] = useState('50000');
  const [notes, setNotes] = useState('');
  const [openingCredit, setOpeningCredit] = useState('');
  const [openingDebit, setOpeningDebit] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingAccount) {
      setName(editingAccount.name);
      setPhone(editingAccount.phone);
      setCategory(editingAccount.category);
      setCurrency(editingAccount.currency);
      setLimit(String(editingAccount.limit));
      setNotes(editingAccount.notes || '');
      setOpeningCredit('');
      setOpeningDebit('');
    } else {
      setName('');
      setPhone('');
      setCategory(categories.includes('عملاء') ? 'عملاء' : categories[0] || 'عام');
      setCurrency(activeCurrency);
      setLimit('50000');
      setNotes('');
      setOpeningCredit('');
      setOpeningDebit('');
    }
  }, [open, editingAccount, activeCurrency, categories]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingAccount?.id,
      name: name.trim(),
      phone: phone.trim() || '777000000',
      category,
      currency,
      limit: parseFloat(limit) || 0,
      notes: notes.trim(),
      openingCredit: parseFloat(openingCredit) || 0,
      openingDebit: parseFloat(openingDebit) || 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg w-full max-w-md p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <h3 className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {editingAccount
              ? lang === 'ar'
                ? 'تعديل بيانات الحساب'
                : 'Edit Account'
              : lang === 'ar'
              ? 'إضافة حساب جديد'
              : 'Add New Account'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'ar' ? 'اسم العميل / المورد' : 'Account Name'}
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: شركة التوفيق للتجارة' : 'e.g. Al-Tawfiq Trading'}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar' ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp'}
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="777123456"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[13px] text-light-on-surface dark:text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar' ? 'التصنيف' : 'Category'}
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-2.5 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
              >
                {categories
                  .filter((c) => c !== 'عام')
                  .concat(['عام'])
                  .map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar' ? 'العملة' : 'Currency'}
              </span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-2.5 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
              >
                {(['YER', 'SAR', 'USD'] as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {getCurrencyLabel(code, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar' ? 'سقف الحساب' : 'Credit Limit'}
              </span>
              <input
                type="number"
                min="0"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[13px] text-light-on-surface dark:text-dark-on-surface"
              />
            </label>
          </div>

          {!editingAccount && (
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-credit dark:text-dark-credit">
                  {lang === 'ar' ? 'رصيد افتتاحي (لك)' : 'Opening Credit'}
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingCredit}
                  onChange={(e) => setOpeningCredit(e.target.value)}
                  placeholder="0.00"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[13px] text-credit dark:text-dark-credit"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[12px] font-semibold text-debit dark:text-dark-debit">
                  {lang === 'ar' ? 'رصيد افتتاحي (عليك)' : 'Opening Debit'}
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingDebit}
                  onChange={(e) => setOpeningDebit(e.target.value)}
                  placeholder="0.00"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[13px] text-debit dark:text-dark-debit"
                />
              </label>
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'ar' ? 'ملاحظات (اختياري)' : 'Notes (optional)'}
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={lang === 'ar' ? 'تفاصيل إضافية عن الحساب...' : 'Additional notes...'}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant text-[13px] font-semibold"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90"
            >
              {editingAccount
                ? lang === 'ar'
                  ? 'حفظ التعديلات'
                  : 'Save Changes'
                : lang === 'ar'
                ? 'حفظ الحساب'
                : 'Save Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* -------------------- Quick Transaction Modal -------------------- */
interface QuickTxModalProps {
  open: boolean;
  lang: Language;
  accounts: Account[];
  items: CatalogItem[];
  activeCurrency: CurrencyCode;
  preselectedAccountId: string | null;
  onClose: () => void;
  onPost: (payload: {
    accountId: string;
    date: string;
    description: string;
    credit: number;
    debit: number;
    reference?: string;
  }) => void;
}

export const QuickTxModal: React.FC<QuickTxModalProps> = ({
  open,
  lang,
  accounts,
  items,
  activeCurrency,
  preselectedAccountId,
  onClose,
  onPost,
}) => {
  const currencyAccounts = accounts.filter((a) => a.currency === activeCurrency);
  const list = currencyAccounts.length > 0 ? currencyAccounts : accounts;
  const [accountId, setAccountId] = useState('');
  const [date, setDate] = useState('2026-12-30');
  const [description, setDescription] = useState('');
  const [credit, setCredit] = useState('');
  const [debit, setDebit] = useState('');
  const [reference, setReference] = useState('');

  useEffect(() => {
    if (!open) return;
    setAccountId(preselectedAccountId || list[0]?.id || '');
    setCredit('');
    setDebit('');
    setDescription('');
    setReference('');
  }, [open, preselectedAccountId, activeCurrency]);

  if (!open) return null;

  const handleApplyItem = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    setDescription(`${item.name} (${item.unit})`);
    setDebit(String(item.price));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) return;
    const cr = parseFloat(credit) || 0;
    const dr = parseFloat(debit) || 0;
    if (cr <= 0 && dr <= 0) return;
    onPost({
      accountId,
      date,
      description:
        description.trim() ||
        (cr > 0
          ? lang === 'ar'
            ? 'قيد دائن فوري (لك)'
            : 'Quick Credit'
          : lang === 'ar'
          ? 'قيد مدين فوري (عليك)'
          : 'Quick Debit'),
      credit: cr,
      debit: dr,
      reference: reference.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg w-full max-w-md p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <h3 className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'إضافة قيد فوري' : 'Quick Transaction Entry'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'ar' ? 'الحساب' : 'Account'}
            </span>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
            >
              {list.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.currency})
                </option>
              ))}
            </select>
          </label>

          {items.filter((i) => i.currency === activeCurrency).length > 0 && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'إدراج سريع من الأصناف (اختياري)' : 'Quick Fill from Items'}
              </span>
              <select
                defaultValue=""
                onChange={(e) => handleApplyItem(e.target.value)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-1.5 text-[12px] text-light-on-surface dark:text-dark-on-surface"
              >
                <option value="">{lang === 'ar' ? 'اختر صنفاً...' : 'Choose an item...'}</option>
                {items
                  .filter((i) => i.currency === activeCurrency)
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} — {i.price} {i.currency}
                    </option>
                  ))}
              </select>
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-credit dark:text-dark-credit">
                {lang === 'ar' ? 'لك (دائن)' : 'Credit'}
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={credit}
                onChange={(e) => setCredit(e.target.value)}
                placeholder="0.00"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[13px] text-credit dark:text-dark-credit"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-debit dark:text-dark-debit">
                {lang === 'ar' ? 'عليك (مدين)' : 'Debit'}
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={debit}
                onChange={(e) => setDebit(e.target.value)}
                placeholder="0.00"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[13px] text-debit dark:text-dark-debit"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'ar' ? 'البيان / الوصف' : 'Description'}
            </span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: سداد دفعة أو فاتورة مبيعات' : 'e.g. Cash payment'}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar' ? 'التاريخ' : 'Date'}
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar' ? 'رقم مرجعي' : 'Reference #'}
              </span>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="INV-1105"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant text-[13px] font-semibold"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold hover:opacity-90"
            >
              {lang === 'ar' ? 'ترحيل القيد' : 'Post Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* -------------------- Add Category Modal -------------------- */
interface CategoryModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onAdd: (name: string) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({ open, lang, onClose, onAdd }) => {
  const [name, setName] = useState('');
  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg w-full max-w-sm p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <h3 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
            {lang === 'ar' ? 'إضافة تصنيف مخصص' : 'Add Custom Category'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            required
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'ar' ? 'مثال: حسابات خاصة / موظفين' : 'e.g. Employees / VIP'}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-semibold"
            >
              {lang === 'ar' ? 'إضافة' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* -------------------- Local Laptop Backup & Folder Modal -------------------- */
interface SyncModalProps {
  open: boolean;
  mode: 'sync' | 'drive';
  lang: Language;
  ownerName: string;
  ownerEmail: string;
  driveLinked: boolean;
  autoLocalBackup: boolean;
  backupFolderName: string | null;
  lastBackupAt: string | null;
  lastSyncAt: string | null;
  offlineReady?: boolean;
  storagePersisted?: boolean | null;
  snapshots: LocalSnapshot[];
  onClose: () => void;
  onUpdateProfile: (name: string, email: string) => void;
  onToggleDrive: (linked: boolean) => void;
  onToggleAutoBackup: (enabled: boolean) => void;
  onPickFolder: () => void;
  onClearFolder: () => void;
  onSaveToLaptop: (forceSaveDialog?: boolean) => void;
  onCreateSnapshot: () => void;
  onRestoreSnapshot: (snap: LocalSnapshot) => void;
  onDownloadSnapshot: (snap: LocalSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  onTriggerRestoreFile: () => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  open,
  mode,
  lang,
  ownerName,
  ownerEmail,
  driveLinked,
  autoLocalBackup,
  backupFolderName,
  lastBackupAt,
  lastSyncAt,
  offlineReady,
  storagePersisted,
  snapshots,
  onClose,
  onUpdateProfile,
  onToggleDrive,
  onToggleAutoBackup,
  onPickFolder,
  onClearFolder,
  onSaveToLaptop,
  onCreateSnapshot,
  onRestoreSnapshot,
  onDownloadSnapshot,
  onDeleteSnapshot,
  onTriggerRestoreFile,
}) => {
  const [name, setName] = useState(ownerName);
  const [email, setEmail] = useState(ownerEmail);

  useEffect(() => {
    if (open) {
      setName(ownerName);
      setEmail(ownerEmail);
    }
  }, [open, ownerName, ownerEmail]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg w-full max-w-lg p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-credit dark:text-dark-credit" />
            <h3 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
              {mode === 'drive'
                ? lang === 'ar'
                  ? 'مجلد الحفظ والنسخ الاحتياطي على اللابتوب'
                  : 'Local Laptop Backup Folder'
                : lang === 'ar'
                ? 'حفظ البيانات والنسخ التلقائي على الجهاز'
                : 'Local Storage & Auto-Backup'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-[12px] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'مكان حفظ البيانات الأساسي' : 'Primary Data Location'}
              </span>
              <span className="font-semibold text-credit dark:text-dark-credit inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {lang === 'ar' ? 'محلي على هذا اللابتوب فقط' : 'On This Laptop Only'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'المجلد المرتبط' : 'Linked Folder'}
              </span>
              <span className="font-mono text-light-on-surface dark:text-dark-on-surface">
                {backupFolderName || (lang === 'ar' ? 'لم يُختر مجلد بعد' : 'None selected')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'العمل بدون إنترنت' : 'Offline Mode Ready'}
              </span>
              <span
                className={`font-semibold ${
                  offlineReady
                    ? 'text-credit dark:text-dark-credit'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {offlineReady
                  ? lang === 'ar'
                    ? 'جاهز ومخزّن مؤقتاً على الجهاز'
                    : 'Cached & Ready Offline'
                  : lang === 'ar'
                  ? 'قيد التجهيز...'
                  : 'Preparing...'}
              </span>
            </div>
            {storagePersisted !== null && storagePersisted !== undefined && (
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'ar' ? 'حماية البيانات من المسح' : 'Persistent Storage'}
                </span>
                <span className="font-semibold text-credit dark:text-dark-credit">
                  {storagePersisted
                    ? lang === 'ar'
                      ? 'محمي (Persistent)'
                      : 'Protected'
                    : lang === 'ar'
                    ? 'قياسي محلي'
                    : 'Standard local'}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar' ? 'آخر حفظ لملف احتياطي' : 'Last File Backup'}
              </span>
              <span className="font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {lastBackupAt || lastSyncAt || (lang === 'ar' ? 'لم يتم بعد' : 'Not yet')}
              </span>
            </div>
          </div>

          <div className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5">
            <div className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'ar'
                ? 'حفظ نسخة مباشرة داخل ملفات اللابتوب'
                : 'Save Backup Directly to Laptop Files'}
            </div>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'ar'
                ? 'يمكنك ربط مجلد في اللابتوب (مثل المستندات) ليتم حفظ نسخة بختم زمني ونسخة sijilat_latest.json بداخله، أو الحفظ كملف عبر نافذة اختيار المسار.'
                : 'Pick a folder on your laptop to save timestamped backups and sijilat_latest.json, or save directly via file picker.'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPickFolder}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>
                  {backupFolderName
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
                onClick={() => onSaveToLaptop(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'حفظ نسخة الآن' : 'Save Backup Now'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSaveToLaptop(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'حفظ باسم...' : 'Save As...'}</span>
              </button>
              {backupFolderName && (
                <button
                  type="button"
                  onClick={onClearFolder}
                  className="text-[11px] text-debit dark:text-dark-debit font-semibold hover:underline"
                >
                  {lang === 'ar' ? 'إلغاء ربط المجلد' : 'Unlink folder'}
                </button>
              )}
            </div>
          </div>

          <label className="flex items-center justify-between p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
            <div>
              <div className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {lang === 'ar'
                  ? 'لقطات احتياطية تلقائية داخل المتصفح (IndexedDB)'
                  : 'Automatic Local Snapshots (IndexedDB)'}
              </div>
              <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {lang === 'ar'
                  ? 'يحفظ آخر 15 نسخة تلقائياً على نفس اللابتوب دون الحاجة للإنترنت.'
                  : 'Keeps the last 15 snapshots locally on this laptop offline.'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={autoLocalBackup}
              onChange={(e) => onToggleAutoBackup(e.target.checked)}
              className="w-4 h-4 shrink-0"
            />
          </label>

          <div className="border border-light-outline-variant dark:border-dark-outline-variant rounded p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                <History className="w-3.5 h-3.5 text-credit dark:text-dark-credit" />
                {lang === 'ar'
                  ? `النسخ المحفوظة محلياً (${snapshots.length})`
                  : `Local Snapshots (${snapshots.length})`}
              </span>
              <button
                type="button"
                onClick={onCreateSnapshot}
                className="text-[11px] font-semibold text-credit dark:text-dark-credit hover:underline"
              >
                {lang === 'ar' ? '+ حفظ لقطة فورية' : '+ Save Snapshot'}
              </button>
            </div>
            {snapshots.length === 0 ? (
              <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant py-3 text-center">
                {lang === 'ar'
                  ? 'لا توجد لقطات محلية بعد. اضغط «حفظ لقطة فورية» أو عدّل أي سجل.'
                  : 'No snapshots yet.'}
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="py-2 flex items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {snap.label}
                      </div>
                      <div className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {new Date(snap.createdAt).toLocaleString('en-GB', { hour12: false })} ·{' '}
                        {snap.accountCount} {lang === 'ar' ? 'حساب' : 'acc'} ·{' '}
                        {formatFileSize(snap.sizeBytes)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreSnapshot(snap)}
                        title={lang === 'ar' ? 'استرجاع هذه النسخة' : 'Restore'}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high text-credit dark:text-dark-credit"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadSnapshot(snap)}
                        title={lang === 'ar' ? 'تنزيل كملف' : 'Download'}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSnapshot(snap.id)}
                        title={lang === 'ar' ? 'حذف' : 'Delete'}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high text-debit dark:text-dark-debit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {mode === 'sync' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'ar' ? 'اسم صاحب الدفتر' : 'Owner Name'}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-2.5 py-1.5 text-[12px] text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {lang === 'ar' ? 'البريد (اختياري)' : 'Email (optional)'}
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-2.5 py-1.5 font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onTriggerRestoreFile}
                className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                {lang === 'ar' ? 'استرجاع من ملف على اللابتوب' : 'Restore from File'}
              </button>
              <button
                type="button"
                onClick={() => onToggleDrive(!driveLinked)}
                className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
              >
                {driveLinked
                  ? lang === 'ar'
                    ? 'إظهار شريط التذكير'
                    : 'Show banner'
                  : lang === 'ar'
                  ? 'إخفاء شريط التذكير'
                  : 'Dismiss banner'}
              </button>
            </div>
            <div className="flex items-center gap-2">
              {mode === 'sync' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProfile(name, email);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold"
                >
                  {lang === 'ar' ? 'حفظ' : 'Save'}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
