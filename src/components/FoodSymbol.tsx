import React from 'react';

interface FoodSymbolProps {
  isVeg: boolean;
  label?: boolean;
}

export const FoodSymbol: React.FC<FoodSymbolProps> = ({ isVeg, label = false }) => {
  return (
    <span className="inline-flex items-center gap-1.5 shrink-0">
      <span
        aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[2px] ${
          isVeg ? 'border-[#15803D]' : 'border-[#B91C1C]'
        }`}
      >
        {isVeg ? (
          <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
        ) : (
          <span
            className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-[#B91C1C]"
          />
        )}
      </span>
      {label && (
        <span className="text-xs text-zinc-600">
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
};
