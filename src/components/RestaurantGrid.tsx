import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, Star } from 'lucide-react';
import { CuisineCategory, Restaurant } from '../types/food';
import { formatINR } from '../utils/billing';

interface RestaurantGridProps {
  restaurants: Restaurant[];
  onSelectRestaurant: (restaurant: Restaurant) => void;
}

const CUISINE_FILTERS: CuisineCategory[] = [
  'All Kitchens',
  'North Indian',
  'South Indian',
  'Coastal',
  'Street & Rolls',
  'Royal Thalis',
];

export const RestaurantGrid: React.FC<RestaurantGridProps> = ({
  restaurants,
  onSelectRestaurant,
}) => {
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineCategory>('All Kitchens');
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredRestaurants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return restaurants.filter((rest) => {
      if (selectedCuisine !== 'All Kitchens' && rest.cuisine !== selectedCuisine) {
        return false;
      }
      if (pureVegOnly && !rest.pureVeg) {
        return false;
      }
      if (!query) return true;

      const matchesRest =
        rest.name.toLowerCase().includes(query) ||
        rest.cuisine.toLowerCase().includes(query) ||
        rest.cuisineDetail.toLowerCase().includes(query) ||
        rest.locality.toLowerCase().includes(query);
      const matchesDish = rest.menu.some((item) =>
        item.name.toLowerCase().includes(query),
      );
      return matchesRest || matchesDish;
    });
  }, [restaurants, selectedCuisine, pureVegOnly, searchQuery]);

  return (
    <section id="restaurants-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-zinc-900">
            Available Restaurants
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Select a kitchen to explore its menu and add dishes to your kart.
          </p>
        </div>

        {/* Search + Pure Veg Control */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant or dish..."
              aria-label="Search restaurant or dish"
              className="pl-9 pr-3 py-2 w-60 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
            />
          </div>

          <button
            type="button"
            onClick={() => setPureVegOnly((prev) => !prev)}
            aria-pressed={pureVegOnly}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              pureVegOnly
                ? 'bg-[#15803D] text-white border-[#15803D]'
                : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
            }`}
          >
            Pure Veg Only
          </button>
        </div>
      </div>

      {/* Interactive Cuisine Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-5" role="tablist" aria-label="Cuisine filters">
        {CUISINE_FILTERS.map((cuisine) => {
          const isActive = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCuisine(cuisine)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 hover:text-zinc-900'
              }`}
            >
              {cuisine}
            </button>
          );
        })}
      </div>

      {/* 3-Column Restaurant Grid */}
      {filteredRestaurants.length === 0 ? (
        <div className="py-16 text-center border border-zinc-200 rounded-xl bg-white">
          <p className="text-base font-medium text-zinc-900">No restaurants match your filters</p>
          <p className="text-sm text-zinc-500 mt-1">
            Try clearing your search or switching back to All Kitchens.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCuisine('All Kitchens');
              setPureVegOnly(false);
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-[#C2410C] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => (
            <article
              key={restaurant.id}
              onClick={() => onSelectRestaurant(restaurant)}
              className="group bg-white border border-zinc-200 rounded-xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer flex flex-col"
            >
              {/* Uniform 4:3 Imagery */}
              <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden relative">
                {!failedImages[restaurant.id] ? (
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [restaurant.id]: true }))
                    }
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-zinc-100 to-zinc-200">
                    <span className="font-display text-lg font-semibold text-zinc-900">
                      {restaurant.name}
                    </span>
                    <span className="text-xs text-zinc-600 mt-1">{restaurant.cuisineDetail}</span>
                  </div>
                )}
              </div>

              {/* Clean Card Body — Identical Field Order & Unboxed Metadata */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span className="truncate">
                      {restaurant.cuisine} · {restaurant.locality}
                    </span>
                    {restaurant.pureVeg && (
                      <span className="text-[#15803D] font-medium shrink-0">Pure Veg</span>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-zinc-900 group-hover:text-[#C2410C] transition-colors">
                    {restaurant.name}
                  </h3>

                  <p className="text-xs text-zinc-600 truncate">{restaurant.cuisineDetail}</p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-700 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-zinc-900">
                      <Star className="w-3.5 h-3.5 fill-[#C2410C] text-[#C2410C]" aria-hidden="true" />
                      {restaurant.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{restaurant.etaMinutes} mins</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatINR(restaurant.costForTwo)} for two</span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C2410C] whitespace-nowrap shrink-0">
                    Menu
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
