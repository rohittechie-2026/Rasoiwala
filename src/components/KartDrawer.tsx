import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, Restaurant } from '../types/food';
import { calculateBill, formatINR } from '../utils/billing';
import { FoodSymbol } from './FoodSymbol';

interface KartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  restaurant: Restaurant | null;
  items: CartItem[];
  cookingInstructions: string;
  onUpdateInstructions: (val: string) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearKart: () => void;
  onProceedToCheckout: () => void;
}

export const KartDrawer: React.FC<KartDrawerProps> = ({
  isOpen,
  onClose,
  restaurant,
  items,
  cookingInstructions,
  onUpdateInstructions,
  onUpdateQty,
  onClearKart,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const bill = calculateBill(items);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Your Food Kart"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-zinc-200 shadow-xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-900">Your Kart</h2>
            {restaurant && items.length > 0 && (
              <p className="text-xs text-zinc-500 mt-0.5">
                {restaurant.name} · {restaurant.locality}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close kart"
            className="p-2 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <ShoppingBag className="w-10 h-10 text-zinc-300" aria-hidden="true" />
            <p className="text-base font-semibold text-zinc-900">Your kart is empty</p>
            <p className="text-sm text-zinc-500 max-w-xs">
              Choose a restaurant and add your favourite dishes to begin ordering.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2.5 text-xs font-medium text-white bg-zinc-900 hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  {items.reduce((acc, i) => acc + i.quantity, 0)} items selected
                </span>
                <button
                  type="button"
                  onClick={onClearKart}
                  className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-[#B91C1C] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear Kart</span>
                </button>
              </div>

              <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl">
                {items.map(({ menuItem, quantity }) => (
                  <div
                    key={menuItem.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-1">
                        <FoodSymbol isVeg={menuItem.isVeg} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900 truncate">
                          {menuItem.name}
                        </p>
                        <p className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                          {formatINR(menuItem.price)} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="inline-flex items-center border border-zinc-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(menuItem.id, -1)}
                          aria-label={`Remove one ${menuItem.name}`}
                          className="p-1.5 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold font-mono tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(menuItem.id, 1)}
                          aria-label={`Add one ${menuItem.name}`}
                          className="p-1.5 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="w-16 text-right text-sm font-semibold font-mono tabular-nums text-zinc-900">
                        {formatINR(menuItem.price * quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cooking Instructions */}
              <div className="space-y-1.5">
                <label
                  htmlFor="kart-instructions"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Kitchen &amp; Delivery Instructions (Optional)
                </label>
                <textarea
                  id="kart-instructions"
                  rows={2}
                  value={cookingInstructions}
                  onChange={(e) => onUpdateInstructions(e.target.value)}
                  placeholder="e.g., Less spicy, extra mint chutney, leave with residency security if needed..."
                  className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              {/* Bill Preview */}
              <div className="p-4 bg-[#FAFAFA] border border-zinc-200 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Item Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.itemSubtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>CGST (2.5%)</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.cgstAmount)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>SGST (2.5%)</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.sgstAmount)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Packaging Fee</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.packagingFee)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>
                    Delivery Fee {bill.deliveryFee === 0 ? '(Free above ₹499)' : ''}
                  </span>
                  <span className="font-mono tabular-nums">
                    {bill.deliveryFee === 0 ? 'FREE' : formatINR(bill.deliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-zinc-200 flex justify-between text-sm font-semibold text-zinc-900">
                  <span>Grand Total</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="p-6 border-t border-zinc-200 bg-white">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
              >
                Proceed to Payment · {formatINR(bill.grandTotal)}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
