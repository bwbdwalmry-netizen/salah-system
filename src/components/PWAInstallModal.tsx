import React from 'react';
import { MonitorDown, X, CheckCircle2, Smartphone, Globe } from 'lucide-react';
import { Language } from '../types';

interface PWAInstallModalProps {
  open: boolean;
  lang: Language;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => void;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  open,
  lang,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg w-full max-w-lg p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
          <div className="flex items-center gap-2">
            <MonitorDown className="w-5 h-5 text-credit dark:text-dark-credit" />
            <h3 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
              {lang === 'ar' ? 'تثبيت البرنامج على اللابتوب' : 'Install App on Laptop'}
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

        {isInstalled ? (
          <div className="p-4 rounded border border-credit dark:border-dark-credit bg-credit-container/20 text-[13px] flex items-center gap-2 text-credit dark:text-dark-credit font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              {lang === 'ar'
                ? 'التطبيق مثبّت بالفعل ويعمل كبرنامج مستقل على جهازك!'
                : 'The app is already installed in standalone mode!'}
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-3 text-[13px]">
            {isInstallable && (
              <div className="p-3.5 rounded border border-light-primary dark:border-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {lang === 'ar' ? 'جاهز للتثبيت المباشر!' : 'Ready to install!'}
                  </div>
                  <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lang === 'ar'
                      ? 'سيظهر كبرنامج مستقل على سطح المكتب ويعمل دون إنترنت.'
                      : 'Adds a desktop shortcut and works offline.'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onInstall}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-semibold hover:opacity-90"
                >
                  <MonitorDown className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تثبيت الآن' : 'Install Now'}</span>
                </button>
              </div>
            )}

            <div className="p-3.5 rounded border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
              <div className="flex items-center gap-2 font-bold text-light-on-surface dark:text-dark-on-surface">
                <Globe className="w-4 h-4 text-credit dark:text-dark-credit" />
                <span>
                  {lang === 'ar'
                    ? 'التثبيت على Windows / Mac عبر Chrome أو Edge'
                    : 'Install on Windows / Mac (Chrome or Edge)'}
                </span>
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                <li>
                  {lang === 'ar'
                    ? 'افتح رابط التطبيق المنشور في متصفح Google Chrome أو Microsoft Edge مباشرة (ليس داخل إطار المعاينة).'
                    : 'Open the published app URL directly in Chrome or Edge.'}
                </li>
                <li>
                  {lang === 'ar'
                    ? 'اضغط على أيقونة التثبيت الموجودة في شريط العنوان أعلى المتصفح (بجانب النجمة).'
                    : 'Click the Install icon in the browser address bar.'}
                </li>
                <li>
                  {lang === 'ar'
                    ? 'أو افتح قائمة المتصفح (⋮) ثم اختر: «تثبيت بو خالد لتوريد المشتقات النفطيه» (Install App).'
                    : 'Or open browser menu (⋮) → Install App.'}
                </li>
                <li>
                  {lang === 'ar'
                    ? 'بعد التثبيت سيظهر التطبيق على سطح المكتب وفي قائمة ابدأ كبرنامج مستقل يعمل بدون إنترنت.'
                    : 'It will appear on your Desktop and Start Menu and work offline.'}
                </li>
              </ol>
            </div>

            {(isIOS || lang === 'ar') && (
              <div className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
                <div className="flex items-center gap-2 font-semibold text-[12px]">
                  <Smartphone className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                  <span>
                    {lang === 'ar' ? 'على iPhone / iPad (Safari)' : 'On iPhone / iPad (Safari)'}
                  </span>
                </div>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {lang === 'ar'
                    ? 'اضغط زر المشاركة (Share) أسفل الشاشة ثم اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                    : 'Tap Share in Safari, then choose Add to Home Screen.'}
                </p>
              </div>
            )}

            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {lang === 'ar'
                ? 'بعد التثبيت، افتح «مجلد الحفظ المحلي» من القائمة الجانبية واختر مجلداً على اللابتوب ليتم حفظ النسخ الاحتياطية بداخله.'
                : 'After installing, open Local Backup Folder from the sidebar to pick your backup folder on this laptop.'}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold"
          >
            {lang === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
