import React, { useMemo, useState } from 'react';
import { ArrowLeft, Minus, Plus, Search, ShoppingBag, Star } from 'lucide-react';
import { CartItem, MenuCategory, MenuItem, Restaurant } from '../types/food';
import { calculateBill, formatINR } from '../utils/billing';
import { FoodSymbol } from './FoodSymbol';

interface RestaurantMenuViewProps {
  restaurant: Restaurant;
  kartRestaurant: Restaurant | null;
  kartItems: CartItem[];
  onBack: () => void;
  onAddItem: (restaurant: Restaurant, item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onOpenKart: () => void;
  onProceedToCheckout: () => void;
}

const MENU_CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Starters',
  'Mains',
  'Breads & Rice',
  'Desserts & Drinks',
];

export const RestaurantMenuView: React.FC<RestaurantMenuViewProps> = ({
  restaurant,
  kartRestaurant,
  kartItems,
  onBack,
  onAddItem,
  onUpdateQty,
  onOpenKart,
  onProceedToCheckout,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [dishSearch, setDishSearch] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const [pendingSwitchItem, setPendingSwitchItem] = useState<MenuItem | null>(null);

  const isDifferentRestaurantInKart =
    kartRestaurant !== null &&
    kartRestaurant.id !== restaurant.id &&
    kartItems.length > 0;

  const filteredMenu = useMemo(() => {
    const query = dishSearch.trim().toLowerCase();
    return restaurant.menu.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        query &&
        !item.name.toLowerCase().includes(query) &&
        !item.description.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [restaurant.menu, selectedCategory, vegOnly, dishSearch]);

  const getItemQty = (itemId: string): number => {
    if (kartRestaurant?.id !== restaurant.id) return 0;
    return kartItems.find((entry) => entry.menuItem.id === itemId)?.quantity ?? 0;
  };

  const handleAddClick = (item: MenuItem) => {
    if (isDifferentRestaurantInKart) {
      setPendingSwitchItem(item);
      return;
    }
    onAddItem(restaurant, item);
  };

  const confirmReplaceKart = () => {
    if (!pendingSwitchItem) return;
    onAddItem(restaurant, pendingSwitchItem);
    setPendingSwitchItem(null);
  };

  const bill = calculateBill(kartItems);
  const totalCount = kartItems.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Breadcrumb Back */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>All Restaurants</span>
        </button>
      </div>

      {/* Inline Switch-Restaurant Confirmation Banner */}
      {pendingSwitchItem && kartRestaurant && (
        <div
          role="alert"
          className="p-4 bg-white border border-[#C2410C] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-zinc-900">
              Replace items from {kartRestaurant.name}?
            </p>
            <p className="text-xs text-zinc-600">
              Your kart currently holds dishes from {kartRestaurant.name}. Adding{' '}
              <span className="font-medium text-zinc-900">{pendingSwitchItem.name}</span> will
              start a fresh kart from {restaurant.name}.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPendingSwitchItem(null)}
              className="px-3.5 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
            >
              Keep Previous
            </button>
            <button
              type="button"
              onClick={confirmReplaceKart}
              className="px-4 py-2 text-xs font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
            >
              Start Fresh Kart
            </button>
          </div>
        </div>
      )}

      {/* Restaurant Identity Header */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-zinc-100">
          {!imageFailed ? (
            <img
              src={restaurant.imageUrl}
              alt={restaurant.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 bg-zinc-100 text-zinc-700 font-display text-xl">
              {restaurant.name}
            </div>
          )}
        </div>

        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span>{restaurant.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span>{restaurant.locality}</span>
              <span aria-hidden="true">·</span>
              <span>{restaurant.distanceKm} km away</span>
              {restaurant.pureVeg && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#15803D] font-medium">100% Vegetarian Kitchen</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900">
              {restaurant.name}
            </h1>

            <p className="text-sm text-zinc-600">{restaurant.cuisineDetail}</p>
            <p className="text-xs text-zinc-500">{restaurant.address}</p>
          </div>

          <div className="pt-4 border-t border-zinc-200 grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
            <div>
              <p className="text-xs text-zinc-500">Rating</p>
              <p className="text-sm font-semibold text-zinc-900 inline-flex items-center gap-1 mt-0.5">
                <Star className="w-3.5 h-3.5 fill-[#C2410C] text-[#C2410C]" aria-hidden="true" />
                {restaurant.rating.toFixed(1)} ({restaurant.reviewCount})
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Delivery Time</p>
              <p className="text-sm font-semibold text-zinc-900 mt-0.5">
                {restaurant.etaMinutes} mins
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Cost for Two</p>
              <p className="text-sm font-semibold text-zinc-900 mt-0.5">
                {formatINR(restaurant.costForTwo)}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">FSSAI Lic.</p>
              <p className="text-xs font-mono text-zinc-700 mt-1">
                {restaurant.fssaiLicense}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Menu Items (Left 8 cols) + Sticky Kart Module (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Menu Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Controls: Search, Veg Filter, Category Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200">
            <div className="relative flex-1 max-w-xs">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={dishSearch}
                onChange={(e) => setDishSearch(e.target.value)}
                placeholder="Search dishes in menu..."
                aria-label="Search dishes in menu"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
              />
            </div>

            {!restaurant.pureVeg && (
              <button
                type="button"
                onClick={() => setVegOnly((prev) => !prev)}
                aria-pressed={vegOnly}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  vegOnly
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                }`}
              >
                Veg Only
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Menu Item List */}
          {filteredMenu.length === 0 ? (
            <div className="p-10 text-center bg-white border border-zinc-200 rounded-xl">
              <p className="text-sm font-medium text-zinc-900">No dishes match your filter</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setVegOnly(false);
                  setDishSearch('');
                }}
                className="mt-3 px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg cursor-pointer"
              >
                Show Full Menu
              </button>
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
              {filteredMenu.map((item) => {
                const qty = getItemQty(item.id);
                return (
                  <div
                    key={item.id}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        <FoodSymbol isVeg={item.isVeg} />
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.spiceLevel}</span>
                        {item.bestseller && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#C2410C]">Bestseller</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-base font-semibold text-zinc-900">
                          {item.name}
                        </h3>
                      </div>

                      <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
                        {item.description}
                      </p>

                      <p className="text-xs text-zinc-500 tabular-nums">
                        {item.servingInfo}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                      <span className="text-base font-semibold text-zinc-900 font-mono tabular-nums">
                        {formatINR(item.price)}
                      </span>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => handleAddClick(item)}
                          className="px-5 py-2 text-xs font-semibold text-[#C2410C] bg-white border border-[#C2410C] hover:bg-[#C2410C] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Add to Kart
                        </button>
                      ) : (
                        <div className="inline-flex items-center border border-[#C2410C] rounded-lg overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-2 text-[#C2410C] hover:bg-zinc-100 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-semibold font-mono tabular-nums text-zinc-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-2 text-[#C2410C] hover:bg-zinc-100 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Inline Kart Summary (Desktop Right Column) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-900">Your Kart</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                {kartRestaurant ? kartRestaurant.name : 'No dishes added yet'}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-600">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {kartItems.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <ShoppingBag className="w-8 h-8 text-zinc-300 mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-zinc-700">Your kart is empty</p>
              <p className="text-xs text-zinc-500">
                Add items from the menu to proceed to billing &amp; delivery.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {kartItems.map(({ menuItem, quantity }) => (
                  <div
                    key={menuItem.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <div className="mt-1">
                        <FoodSymbol isVeg={menuItem.isVeg} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-900 truncate">
                          {menuItem.name}
                        </p>
                        <p className="text-xs text-zinc-500 font-mono tabular-nums">
                          {formatINR(menuItem.price)} × {quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold font-mono tabular-nums text-zinc-900 shrink-0">
                      {formatINR(menuItem.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-zinc-200 space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Item Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.itemSubtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>GST (CGST 2.5% + SGST 2.5%)</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(bill.cgstAmount + bill.sgstAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Packaging &amp; Delivery</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(bill.packagingFee + bill.deliveryFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-zinc-200 flex justify-between text-sm font-semibold text-zinc-900">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">{formatINR(bill.grandTotal)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
                >
                  Proceed to Pay · {formatINR(bill.grandTotal)}
                </button>
                <button
                  type="button"
                  onClick={onOpenKart}
                  className="w-full py-2 px-4 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
                >
                  Edit Kart &amp; Instructions
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
