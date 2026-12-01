import React from 'react';
import { ArrowRight, FileText, Truck } from 'lucide-react';
import { Order } from '../types/food';
import { formatINR } from '../utils/billing';

interface PastOrdersViewProps {
  orders: Order[];
  onTrackOrder: (order: Order) => void;
  onViewBill: (order: Order) => void;
  onBrowseRestaurants: () => void;
}

export const PastOrdersView: React.FC<PastOrdersViewProps> = ({
  orders,
  onTrackOrder,
  onViewBill,
  onBrowseRestaurants,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-zinc-200 pb-4 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-zinc-900">
            Orders &amp; Restaurant Bills
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Review active deliveries, handover PINs, and itemized restaurant GST bills.
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="p-12 bg-white border border-zinc-200 rounded-xl text-center space-y-3">
          <FileText className="w-10 h-10 text-zinc-300 mx-auto" aria-hidden="true" />
          <p className="text-base font-semibold text-zinc-900">No orders placed yet</p>
          <p className="text-sm text-zinc-500 max-w-sm mx-auto">
            Once you order from a restaurant and verify delivery with your SMS PIN, your official restaurant bill appears here.
          </p>
          <button
            type="button"
            onClick={onBrowseRestaurants}
            className="mt-2 px-5 py-2.5 text-xs font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
          >
            Explore Restaurants
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-mono font-semibold text-zinc-900">{order.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{order.createdAt}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-medium ${
                      order.stage === 'DELIVERED' ? 'text-[#15803D]' : 'text-[#C2410C]'
                    }`}
                  >
                    {order.stage === 'DELIVERED' ? 'Delivered & PIN Verified' : 'In Progress'}
                  </span>
                </div>

                <h2 className="text-lg font-semibold text-zinc-900">
                  {order.restaurant.name}
                </h2>

                <p className="text-xs text-zinc-600 truncate">
                  {order.items
                    .map((item) => `${item.quantity}× ${item.menuItem.name}`)
                    .join(', ')}
                </p>

                <p className="text-xs text-zinc-500">
                  Residency: {order.residency.flatNumber}, {order.residency.residencyName} ·{' '}
                  <span className="font-mono">{order.payment.method}</span>
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                <span className="text-base font-semibold font-mono tabular-nums text-zinc-900">
                  {formatINR(order.grandTotal)}
                </span>

                {order.stage === 'DELIVERED' ? (
                  <button
                    type="button"
                    onClick={() => onViewBill(order)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Restaurant Bill</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTrackOrder(order)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Track &amp; Enter PIN</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
