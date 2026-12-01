import React, { useState } from 'react';
import {
  CheckCircle2,
  FastForward,
  FileText,
  KeyRound,
  MapPin,
  MessageSquare,
  Phone,
  Truck,
} from 'lucide-react';
import { Order, OrderStage } from '../types/food';
import { formatINR } from '../utils/billing';

interface OrderTrackingViewProps {
  order: Order | null;
  onAdvanceStage: (orderId: string) => void;
  onVerifyPin: (orderId: string, enteredPin: string) => boolean;
  onOpenSmsInbox: () => void;
  onViewBill: (order: Order) => void;
  onBrowseRestaurants: () => void;
}

const STAGES: Array<{ key: OrderStage; label: string; detail: string }> = [
  {
    key: 'CONFIRMED',
    label: 'Order Confirmed',
    detail: 'Kitchen accepted your order & SMS PIN issued',
  },
  {
    key: 'PREPARING',
    label: 'Preparing in Kitchen',
    detail: 'Chefs are freshly cooking and packing your dishes',
  },
  {
    key: 'PICKED_UP',
    label: 'Picked Up',
    detail: 'Delivery partner collected order & restaurant bill',
  },
  {
    key: 'OUT_FOR_DELIVERY',
    label: 'Out for Delivery',
    detail: 'Arriving at your residency — share 4-digit PIN at handover',
  },
  {
    key: 'DELIVERED',
    label: 'Delivered & Verified',
    detail: 'PIN verified at doorstep · Food & GST bill handed over',
  },
];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  order,
  onAdvanceStage,
  onVerifyPin,
  onOpenSmsInbox,
  onViewBill,
  onBrowseRestaurants,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <div className="p-10 bg-white border border-zinc-200 rounded-xl space-y-4">
          <Truck className="w-10 h-10 text-zinc-300 mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-zinc-900">
            No Active Order to Track
          </h1>
          <p className="text-sm text-zinc-600 max-w-md mx-auto">
            Select a restaurant, add items to your kart, and pay via UPI, Card, or Cash on Delivery to track your order live.
          </p>
          <button
            type="button"
            onClick={onBrowseRestaurants}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors cursor-pointer"
          >
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }

  const currentStageIndex = STAGES.findIndex((s) => s.key === order.stage);
  const progressPercent = (currentStageIndex / (STAGES.length - 1)) * 100;

  const riderCoordinates = (() => {
    switch (order.stage) {
      case 'CONFIRMED':
        return { x: 65, y: 125 };
      case 'PREPARING':
        return { x: 110, y: 115 };
      case 'PICKED_UP':
        return { x: 250, y: 80 };
      case 'OUT_FOR_DELIVERY':
        return { x: 410, y: 78 };
      case 'DELIVERED':
        return { x: 515, y: 65 };
    }
  })();

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);

    if (pinInput.trim().length !== 4) {
      setPinError('Enter the 4-digit delivery PIN received via SMS.');
      return;
    }

    const ok = onVerifyPin(order.id, pinInput.trim());
    if (!ok) {
      setPinError(
        `Incorrect PIN. Please check SMS Inbox for order ${order.id} (+91 ${order.residency.phone}).`,
      );
    } else {
      setPinInput('');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Status Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span className="font-mono font-semibold text-zinc-900">{order.id}</span>
            <span aria-hidden="true">·</span>
            <span>{order.restaurant.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{order.createdAt}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-zinc-900">
            {order.stage === 'DELIVERED'
              ? 'Order Delivered & Verified'
              : `Tracking Order · ${STAGES[currentStageIndex].label}`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenSmsInbox}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 hover:border-zinc-400 rounded-lg transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            <span>Open SMS Inbox</span>
          </button>

          {order.stage !== 'OUT_FOR_DELIVERY' && order.stage !== 'DELIVERED' && (
            <button
              type="button"
              onClick={() => onAdvanceStage(order.id)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Advance Delivery Stage</span>
            </button>
          )}

          {order.stage === 'DELIVERED' && (
            <button
              type="button"
              onClick={() => onViewBill(order)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>View Restaurant Bill</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Tracking Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: Live Route Map + Timeline */}
        <div className="lg:col-span-7 space-y-6">
          {/* Neighbourhood Route Map Visualization */}
          <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>
                Route: {order.restaurant.locality} → {order.residency.residencyName}
              </span>
              <span className="font-mono tabular-nums text-zinc-900 font-medium">
                {order.stage === 'DELIVERED'
                  ? 'Arrived'
                  : `ETA ${Math.max(4, Math.round(order.restaurant.etaMinutes * (1 - progressPercent / 100)))} mins`}
              </span>
            </div>

            <div className="w-full rounded-lg overflow-hidden border border-zinc-200 bg-[#FAFAFA]">
              <svg
                viewBox="0 0 580 185"
                className="w-full h-auto block"
                role="img"
                aria-label="Live delivery route from restaurant to customer residency"
              >
                {/* Clean Street Grid Lines */}
                <line x1="0" y1="45" x2="580" y2="45" stroke="#E4E4E7" strokeWidth="1" />
                <line x1="0" y1="100" x2="580" y2="100" stroke="#E4E4E7" strokeWidth="1" />
                <line x1="0" y1="150" x2="580" y2="150" stroke="#E4E4E7" strokeWidth="1" />
                <line x1="140" y1="0" x2="140" y2="185" stroke="#E4E4E7" strokeWidth="1" />
                <line x1="300" y1="0" x2="300" y2="185" stroke="#E4E4E7" strokeWidth="1" />
                <line x1="450" y1="0" x2="450" y2="185" stroke="#E4E4E7" strokeWidth="1" />

                {/* Full Planned Route */}
                <path
                  d="M 65 125 L 180 125 L 250 80 L 410 78 L 515 65"
                  fill="none"
                  stroke="#D4D4D8"
                  strokeWidth="4"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Active Route Segment */}
                <path
                  d={`M 65 125 ${
                    currentStageIndex >= 2 ? 'L 180 125 L 250 80' : ''
                  } ${currentStageIndex >= 3 ? 'L 410 78' : ''} ${
                    currentStageIndex >= 4 ? 'L 515 65' : ''
                  }`}
                  fill="none"
                  stroke="#C2410C"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Kitchen Origin */}
                <circle cx="65" cy="125" r="9" fill="#18181B" />
                <circle cx="65" cy="125" r="3.5" fill="#FFFFFF" />
                <text
                  x="65"
                  y="152"
                  textAnchor="middle"
                  className="fill-zinc-700 text-[10px] font-medium"
                >
                  Kitchen
                </text>

                {/* Residency Destination */}
                <circle cx="515" cy="65" r="9" fill="#15803D" />
                <circle cx="515" cy="65" r="3.5" fill="#FFFFFF" />
                <text
                  x="515"
                  y="46"
                  textAnchor="middle"
                  className="fill-zinc-900 text-[10px] font-semibold"
                >
                  {order.residency.flatNumber} Residency
                </text>

                {/* Rider Position */}
                <g transform={`translate(${riderCoordinates.x}, ${riderCoordinates.y})`}>
                  <circle r="13" fill="#C2410C" fillOpacity="0.18" />
                  <circle r="7" fill="#C2410C" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              </svg>
            </div>
          </div>

          {/* 5-Stage Progression Timeline */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-zinc-900">Delivery Timeline</h2>

            <ol className="space-y-4">
              {STAGES.map((stage, idx) => {
                const isDone = idx <= currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                return (
                  <li key={stage.key} className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono shrink-0 border ${
                        isDone
                          ? 'bg-[#C2410C] border-[#C2410C] text-white'
                          : 'bg-white border-zinc-300 text-zinc-400'
                      }`}
                    >
                      {isDone ? '✓' : idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-sm font-medium ${
                            isCurrent
                              ? 'text-[#C2410C]'
                              : isDone
                                ? 'text-zinc-900'
                                : 'text-zinc-400'
                          }`}
                        >
                          {stage.label}
                        </p>
                        {isCurrent && order.stage !== 'DELIVERED' && (
                          <span className="text-xs font-medium text-[#C2410C]">In Progress</span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">{stage.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Right 5 Cols: Delivery Partner, PIN Verification Handover, & Order Info */}
        <div className="lg:col-span-5 space-y-6">
          {/* Step 7: Doorstep PIN Verification Card */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-medium text-[#C2410C]">
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>Doorstep Delivery Handover</span>
                </div>
                <h2 className="font-display text-xl font-semibold text-zinc-900">
                  {order.stage === 'DELIVERED'
                    ? 'Handover Complete'
                    : 'Share 4-Digit Delivery PIN'}
                </h2>
              </div>
            </div>

            {order.stage === 'DELIVERED' ? (
              <div className="p-4 bg-[#15803D]/5 border border-[#15803D]/30 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>PIN {order.deliveryPin} Verified</span>
                </div>
                <p className="text-xs text-zinc-700 leading-relaxed">
                  You have received your food order and official restaurant tax invoice from{' '}
                  <span className="font-medium">{order.restaurant.deliveryPartner.name}</span> at{' '}
                  <span className="font-mono">{order.deliveredAt}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => onViewBill(order)}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
                >
                  Open Restaurant Bill &amp; Invoice
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {order.stage === 'OUT_FOR_DELIVERY'
                    ? `${order.restaurant.deliveryPartner.name} is at ${order.residency.residencyName}. Give your SMS Delivery PIN to the delivery person to receive your food order and restaurant bill.`
                    : `Once your rider arrives at ${order.residency.residencyName}, share the 4-digit SMS PIN sent to +91 ${order.residency.phone} to complete delivery.`}
                </p>

                {order.stage !== 'OUT_FOR_DELIVERY' && (
                  <div className="p-3 bg-[#FAFAFA] border border-zinc-200 rounded-lg flex items-center justify-between gap-2 text-xs">
                    <span className="text-zinc-600">
                      Rider is currently <strong className="text-zinc-900">{STAGES[currentStageIndex].label}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdvanceStage(order.id)}
                      className="text-[#C2410C] font-medium hover:underline shrink-0 cursor-pointer"
                    >
                      Simulate Arrival
                    </button>
                  </div>
                )}

                <form onSubmit={handlePinSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="handover-pin-input"
                      className="block text-xs font-medium text-zinc-700"
                    >
                      Enter 4-Digit Delivery PIN (sent via SMS)
                    </label>
                    <input
                      id="handover-pin-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => {
                        setPinError(null);
                        setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      }}
                      placeholder="• • • •"
                      className="w-full px-4 py-3 text-center text-2xl tracking-[0.5em] font-mono font-semibold bg-[#FAFAFA] border border-zinc-300 rounded-lg focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>

                  {pinError && (
                    <p role="alert" className="text-xs text-[#B91C1C]">
                      {pinError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={order.stage !== 'OUT_FOR_DELIVERY'}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:bg-zinc-300 disabled:text-zinc-500 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {order.stage === 'OUT_FOR_DELIVERY'
                      ? 'Verify PIN & Complete Delivery'
                      : 'Available When Out for Delivery'}
                  </button>
                </form>

                <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                  <span>Forgot your PIN?</span>
                  <button
                    type="button"
                    onClick={onOpenSmsInbox}
                    className="font-medium text-zinc-900 hover:text-[#C2410C] underline cursor-pointer"
                  >
                    Check SMS Inbox
                  </button>
                </div>
              </>
            )}
          </section>

          {/* Delivery Partner & Residency Summary */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-900">Delivery Partner</h3>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {order.restaurant.deliveryPartner.name}
                </p>
                <p className="text-xs text-zinc-500 font-mono mt-0.5">
                  {order.restaurant.deliveryPartner.vehicleNumber} · ★{' '}
                  {order.restaurant.deliveryPartner.rating}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-700 bg-[#FAFAFA] border border-zinc-200 px-3 py-1.5 rounded-lg">
                <Phone className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                {order.restaurant.deliveryPartner.phone}
              </span>
            </div>

            <div className="pt-4 border-t border-zinc-200 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-zinc-500">
                <MapPin className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                <span>Residency Destination</span>
              </div>
              <p className="font-medium text-zinc-900">
                {order.residency.flatNumber}, {order.residency.residencyName}
              </p>
              <p className="text-zinc-600">
                {order.residency.streetLocality}, {order.residency.city} — {order.residency.pinCode}
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-200 flex items-center justify-between text-xs">
              <span className="text-zinc-600">
                Payment ({order.payment.method})
              </span>
              <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                {formatINR(order.grandTotal)}{' '}
                {order.payment.method === 'COD' && order.stage !== 'DELIVERED'
                  ? '· Pay on Arrival'
                  : '· Paid'}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
