'use client';

import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'id' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('app-language', newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent rounded-md"
      title={t('common.language')}
    >
      <Globe className="h-4 w-4" />
      <span>{i18n.language === 'en' ? 'EN' : 'ID'}</span>
    </button>
  );
}