import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { formatINR } from '../utils/billing';

export type ActiveView =
  | 'browse'
  | 'menu'
  | 'checkout'
  | 'tracking'
  | 'bill'
  | 'history';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenSmsInbox: () => void;
  onOpenKart: () => void;
  kartCount: number;
  kartTotal: number;
  hasActiveOrder: boolean;
  unreadSmsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  onOpenSmsInbox,
  onOpenKart,
  kartCount,
  kartTotal,
  hasActiveOrder,
  unreadSmsCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-zinc-200 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('browse')}
          className="font-display text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 hover:text-[#C2410C] transition-colors cursor-pointer"
        >
          Rasoiwala
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('browse')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'browse' || activeView === 'menu'
                ? 'text-zinc-900 border-[#C2410C]'
                : 'border-transparent hover:text-zinc-900 hover:border-zinc-300'
            }`}
          >
            Restaurants
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'tracking'
                ? 'text-zinc-900 border-[#C2410C]'
                : 'border-transparent hover:text-zinc-900 hover:border-zinc-300'
            }`}
          >
            {hasActiveOrder ? 'Track Order' : 'Order Status'}
          </button>

          <button
            type="button"
            onClick={onOpenSmsInbox}
            className="py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 border-transparent hover:text-zinc-900 hover:border-zinc-300 tabular-nums"
          >
            {unreadSmsCount > 0 ? `SMS Inbox (${unreadSmsCount})` : 'SMS Inbox'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'history' || activeView === 'bill'
                ? 'text-zinc-900 border-[#C2410C]'
                : 'border-transparent hover:text-zinc-900 hover:border-zinc-300'
            }`}
          >
            Past Bills
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenKart}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-zinc-900 hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>
              {kartCount > 0 ? `Kart (${kartCount}) · ${formatINR(kartTotal)}` : 'Kart (0)'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
