import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LangSwitcher = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex items-center space-x-2 bg-bg-elevated border border-border-gold rounded-full px-3 py-1">
      <Globe size={16} className="text-gold-primary" />
      <select 
        className="bg-transparent border-none text-sm text-text-primary focus:ring-0 cursor-pointer"
        value={i18n.language}
        onChange={(e) => changeLanguage(e.target.value)}
      >
        <option value="en" className="bg-bg-dark">EN</option>
        <option value="hi" className="bg-bg-dark">हिं</option>
        <option value="mr" className="bg-bg-dark">मर</option>
      </select>
    </div>
  );
};

export default LangSwitcher;
