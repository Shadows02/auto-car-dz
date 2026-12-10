import React from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { cn } from '@/utils/format';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders the official AUTO CAR DZ logo preserving its exact original aspect ratio and colors.
 * Falls back to a clean editorial typographic wordmark when no official logo file has been uploaded yet.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  className,
}) => {
  const { settings } = useSettings();
  const logoSrc = settings.logo_url?.trim();

  const heightClass =
    size === 'sm' ? 'h-8 sm:h-9' : size === 'lg' ? 'h-12 sm:h-14' : 'h-10 sm:h-11';

  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt={settings.showroom_name || 'AUTO CAR DZ'}
        className={cn(heightClass, 'w-auto max-w-[200px] object-contain select-none', className)}
      />
    );
  }

  const isDarkBg = variant === 'dark';

  return (
    <div
      dir="ltr"
      className={cn('inline-flex flex-col leading-none select-none', className)}
      aria-label={settings.showroom_name || 'AUTO CAR DZ'}
    >
      <div className="flex items-baseline gap-1.5 font-display font-extrabold tracking-tight text-lg sm:text-xl">
        <span className={isDarkBg ? 'text-white' : 'text-[#151515]'}>AUTO</span>
        <span className="text-[#D52D27]">CAR</span>
        <span className="text-[#15965A]">DZ</span>
      </div>
      <span
        className={cn(
          'mt-1 text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase',
          isDarkBg ? 'text-neutral-400' : 'text-[#777777]',
        )}
      >
        VENTE — ACHAT — ÉCHANGE
      </span>
    </div>
  );
};
