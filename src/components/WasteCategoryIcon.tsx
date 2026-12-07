import type { WasteCategory } from '../types/waste';
import { WASTE_CATEGORIES } from '../constants/wasteCategories';

interface WasteCategoryIconProps {
  category: WasteCategory;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function WasteCategoryIcon({
  category,
  size = 'md',
  className = '',
}: WasteCategoryIconProps) {
  const iconDimensions =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  switch (category) {
    case 'Paper':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconDimensions} ${className}`}
          aria-hidden="true"
        >
          <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
          <path d="M14 2v5h5" />
          <path d="M9 13h6" />
          <path d="M9 17h4" />
        </svg>
      );

    case 'Plastic':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconDimensions} ${className}`}
          aria-hidden="true"
        >
          <path d="M10 2h4v3h-4z" />
          <path d="M9 5h6l1.5 3.2A3 3 0 0 1 17 9.5V20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9.5a3 3 0 0 1 .5-1.3L9 5z" />
          <path d="M7.5 13h9" />
          <path d="M7.5 16.5h9" />
        </svg>
      );

    case 'Metal':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconDimensions} ${className}`}
          aria-hidden="true"
        >
          <path d="M8 3h8l1 3v12l-1 3H8l-1-3V6l1-3z" />
          <path d="M7 6h10" />
          <path d="M7 18h10" />
          <path d="M10.5 10.5l1.5-1.5 1.5 1.5" />
          <path d="M10 14h4" />
        </svg>
      );

    case 'Organic Waste':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconDimensions} ${className}`}
          aria-hidden="true"
        >
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      );

    case 'General Waste':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconDimensions} ${className}`}
          aria-hidden="true"
        >
          <path d="M3 6h18" />
          <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
          <path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>
      );
  }
}

export function WasteCategoryBadgeBox({
  category,
  size = 'md',
}: {
  category: WasteCategory;
  size?: 'sm' | 'md' | 'lg';
}) {
  const meta = WASTE_CATEGORIES[category];
  const boxDimensions =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-xl';

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 border ${boxDimensions} ${meta.surfaceBg} ${meta.textColor} ${meta.borderColor}`}
    >
      <WasteCategoryIcon category={category} size={size} />
    </div>
  );
}
