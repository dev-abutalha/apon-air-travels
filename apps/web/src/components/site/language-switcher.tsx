'use client';

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean }, elementId: string) => unknown;
      };
    };
  }
}

const COOKIE_NAME = 'googtrans';

function setLanguageCookie(value: string) {
  document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (document.cookie.split('; ').some((cookie) => cookie === `${COOKIE_NAME}=/en/bn`)) setLanguage('bn');
  }, []);

  function chooseBangla() {
    if (language === 'bn') return;
    setLoading(true);
    setLanguageCookie('/en/bn');

    const activateTranslation = () => {
      if (!window.google?.translate?.TranslateElement) return;
      new window.google.translate.TranslateElement(
        { pageLanguage: 'en', includedLanguages: 'bn', autoDisplay: false },
        'google_translate_element',
      );
      const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (select) {
        select.value = 'bn';
        select.dispatchEvent(new Event('change'));
      }
      setLanguage('bn');
      setLoading(false);
    };

    window.googleTranslateElementInit = activateTranslation;
    if (window.google?.translate?.TranslateElement) {
      activateTranslation();
    } else if (!document.querySelector('script[data-google-translate]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.dataset.googleTranslate = 'true';
      script.onerror = () => setLoading(false);
      document.head.appendChild(script);
    }
  }

  function chooseEnglish() {
    if (language === 'en') return;
    setLanguageCookie('/en/en');
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
    document.cookie = `${COOKIE_NAME}=; path=/; domain=${window.location.hostname}; max-age=0`;
    window.location.reload();
  }

  return (
    <div className={`flex shrink-0 items-center gap-0.5 rounded-full border border-slate-200 bg-white/95 p-1 text-[11px] font-semibold text-slate-800 shadow-sm ${className}`}>
      <button type="button" onClick={chooseEnglish} aria-pressed={language === 'en'} className={`rounded-full px-3 py-2 ${language === 'en' ? 'bg-[#063d7a] text-white' : 'hover:bg-slate-100'}`}>
        EN
      </button>
      <button type="button" onClick={chooseBangla} disabled={loading} aria-pressed={language === 'bn'} className={`rounded-full px-3 py-2 ${language === 'bn' ? 'bg-[#063d7a] text-white' : 'hover:bg-slate-100'}`}>
        {loading ? '…' : 'বাংলা'}
      </button>
      <div id="google_translate_element" className="hidden" />
    </div>
  );
}
