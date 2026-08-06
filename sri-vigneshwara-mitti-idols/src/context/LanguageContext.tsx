import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'te';

interface Translations {
  [key: string]: {
    en: string;
    te: string;
  };
}

export const translations: Translations = {
  // Navbar & Nav links
  'nav.home': { en: 'Home', te: 'హోమ్' },
  'nav.shop': { en: 'Explore Idols', te: 'విగ్రహాలు చూడండి' },
  'nav.story': { en: 'Our Story', te: 'మా కథ' },
  'nav.faq': { en: 'FAQs', te: 'ప్రశ్నలు-జవాబులు' },
  'nav.contact': { en: 'Contact', te: 'సంప్రదించండి' },
  'nav.admin': { en: 'Admin Portal', te: 'అడ్మిన్ పోర్టల్' },
  'nav.searchPlaceholder': { en: 'Search eco-friendly Ganesh idols...', te: 'మట్టి గణపతి విగ్రహాలను శోధించండి...' },
  'nav.signIn': { en: 'Sign In', te: 'సైన్ ఇన్' },
  'nav.profile': { en: 'My Profile', te: 'నా ప్రొఫైల్' },
  'nav.orders': { en: 'My Orders', te: 'నా ఆర్డర్‌లు' },
  'nav.wishlist': { en: 'Wishlist', te: 'విష్‌లిస్ట్' },
  'nav.cart': { en: 'Cart', te: 'కార్ట్' },
  'nav.compare': { en: 'Compare', te: 'పోల్చండి' },
  'nav.logout': { en: 'Logout', te: 'లాగౌట్' },

  // Banner
  'banner.freeDelivery': { en: 'FREE Doorstep Delivery in Vijayawada', te: 'విజయవాడలో ఉచిత ఇంటింటి డెలివరీ' },
  'banner.discount': { en: 'Use Code GANESH10 for 10% OFF', te: '10% తగ్గింపు కొరకు GANESH10 కోడ్ వాడండి' },

  // Buttons & Badges
  'btn.addToCart': { en: 'Add to Cart', te: 'కార్ట్‌కు జోడించండి' },
  'btn.buyNow': { en: 'Buy Now', te: 'ఇప్పుడే కొనండి' },
  'btn.compare': { en: 'Compare', te: 'పోల్చండి' },
  'badge.ecoFriendly': { en: '100% Pure Clay', te: '100% సహజ మట్టి' },
  'badge.freeShipping': { en: 'Free Shipping', te: 'ఉచిత డెలివరీ' },

  // Compare Modal
  'compare.header': { en: 'Idol Comparison', te: 'విగ్రహాల పోలిక' },
  'compare.subtitle': { en: 'Side-by-Side Size & Price', te: 'సైజు మరియు ధరల పోలిక' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sri_vigneshwara_lang');
      if (saved === 'te' || saved === 'en') return saved;
    }
    return 'en';
  });

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sri_vigneshwara_lang', lang);
    }
  };

  const t = (key: string): string => {
    if (translations[key] && translations[key][language]) {
      return translations[key][language];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
