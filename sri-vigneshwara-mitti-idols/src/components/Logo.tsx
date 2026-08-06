import React, { useEffect, useState } from 'react';
import { getStoreSettings } from '../services/db';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon';
  onClick?: () => void;
  customLogoUrl?: string;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  onClick,
  customLogoUrl: propCustomLogo,
}) => {
  const [logoUrl, setLogoUrl] = useState<string>(propCustomLogo || '');

  useEffect(() => {
    if (propCustomLogo !== undefined) {
      setLogoUrl(propCustomLogo);
      return;
    }

    let isMounted = true;
    getStoreSettings().then((res) => {
      if (isMounted && res?.customLogoUrl) {
        setLogoUrl(res.customLogoUrl);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [propCustomLogo]);

  const sizeStyles = {
    sm: { icon: 'w-8 h-8 text-lg', title: 'text-base', sub: 'text-[9px]' },
    md: { icon: 'w-11 h-11 text-2xl', title: 'text-xl sm:text-2xl', sub: 'text-[10px]' },
    lg: { icon: 'w-14 h-14 text-3xl', title: 'text-2xl sm:text-3xl', sub: 'text-xs' },
  }[size];

  if (variant === 'icon') {
    return (
      <div
        onClick={onClick}
        className={`${sizeStyles.icon} flex-shrink-0 flex items-center justify-center cursor-pointer group ${className}`}
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            alt="Store Logo"
            className="w-full h-full object-contain rounded-xl shadow-xs group-hover:scale-105 transition-transform border border-amber-200 bg-white p-0.5"
          />
        ) : (
          <div className="w-full h-full rounded-xl bg-gradient-to-tr from-amber-700 via-orange-600 to-amber-500 text-amber-100 font-bold flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform border border-amber-600/30">
            ॐ
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 cursor-pointer group select-none ${className}`}
    >
      <div className={`${sizeStyles.icon} flex-shrink-0 flex items-center justify-center`}>
        {logoUrl ? (
          <img
            src={logoUrl}
            alt="Sri Vigneshwara Mitti Idols"
            className="w-full h-full object-contain rounded-xl shadow-xs group-hover:scale-105 transition-transform border border-amber-200 bg-white p-0.5"
          />
        ) : (
          <div className="w-full h-full rounded-2xl bg-gradient-to-tr from-amber-800 via-orange-600 to-amber-500 flex items-center justify-center text-amber-100 font-bold shadow-xs group-hover:scale-105 transition-transform border border-amber-600/30">
            ॐ
          </div>
        )}
      </div>
      <div>
        <span className={`${sizeStyles.title} font-serif font-bold text-stone-900 tracking-tight block leading-none`}>
          Sri Vigneshwara <span className="text-orange-700 font-serif">Mitti Idols</span>
        </span>
        <span className={`${sizeStyles.sub} uppercase tracking-widest text-stone-500 font-sans block mt-0.5 font-semibold`}>
          100% Pure Eco Clay & Sacred Craftsmanship
        </span>
      </div>
    </div>
  );
};
