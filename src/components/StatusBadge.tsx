import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { AvailabilityStatus, PublicationStatus } from '@/types';
import { cn } from '@/utils/format';

export const AvailabilityBadge: React.FC<{
  status: AvailabilityStatus;
  overlay?: boolean;
  className?: string;
}> = ({ status, overlay = false, className }) => {
  const { t } = useLanguage();

  const styles: Record<AvailabilityStatus, string> = {
    available: overlay
      ? 'bg-white/95 backdrop-blur-sm text-[#15965A] border-[#15965A]/30'
      : 'bg-[#15965A]/12 text-[#15965A] border-[#15965A]/25',
    reserved: overlay
      ? 'bg-white/95 backdrop-blur-sm text-amber-700 border-amber-500/30'
      : 'bg-amber-500/12 text-amber-700 border-amber-500/25',
    sold: 'bg-[#151515] text-white border-[#151515]',
  };

  const dotStyles: Record<AvailabilityStatus, string> = {
    available: 'bg-[#15965A]',
    reserved: 'bg-amber-500',
    sold: 'bg-[#D52D27]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border tracking-wide',
        styles[status],
        className,
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', dotStyles[status])} />
      {t.vehicle.status[status]}
    </span>
  );
};

export const PublicationBadge: React.FC<{
  status: PublicationStatus;
  className?: string;
}> = ({ status, className }) => {
  const { t } = useLanguage();
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 text-xs font-semibold border',
        status === 'published'
          ? 'bg-[#15965A]/10 text-[#15965A] border-[#15965A]/30'
          : 'bg-neutral-100 text-[#777777] border-neutral-300',
        className,
      )}
    >
      {t.vehicle.publication[status]}
    </span>
  );
};
