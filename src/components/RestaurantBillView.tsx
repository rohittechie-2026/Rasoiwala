import React from 'react';
import { ArrowLeft, CheckCircle2, Download, Printer } from 'lucide-react';
import { Order } from '../types/food';
import { formatINR, formatReceiptText } from '../utils/billing';
import { FoodSymbol } from './FoodSymbol';

interface RestaurantBillViewProps {
  order: Order;
  onBackToTracking: () => void;
  onOrderAgain: () => void;
}

export const RestaurantBillView: React.FC<RestaurantBillViewProps> = ({
  order,
  onBackToTracking,
  onOrderAgain,
}) => {
  const handleDownloadBill = () => {
    const content = formatReceiptText(order);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${order.id}-restaurant-bill.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <button
          type="button"
          onClick={onBackToTracking}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Order Status</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBill}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 hover:border-zinc-400 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Bill</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>

      {/* Confirmation Banner */}
      <div className="p-4 bg-[#15803D]/5 border border-[#15803D]/30 rounded-xl flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-zinc-900">
              Delivery Completed · Food Order &amp; Restaurant Bill Received
            </p>
            <p className="text-xs text-zinc-600">
              Handover verified with Delivery PIN {order.deliveryPin} at {order.deliveredAt}.
            </p>
          </div>
        </div>
      </div>

      {/* Official Indian Restaurant Tax Invoice */}
      <article className="bg-white border border-zinc-300 rounded-xl overflow-hidden shadow-sm">
        {/* Restaurant Invoice Header */}
        <div className="p-6 sm:p-8 border-b border-zinc-200 bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#C2410C] font-semibold">
              TAX INVOICE / RESTAURANT BILL
            </p>
            <h1 className="font-display text-2xl font-semibold text-zinc-900">
              {order.restaurant.name}
            </h1>
            <p className="text-xs text-zinc-600 max-w-md">{order.restaurant.address}</p>
            <p className="text-xs font-mono text-zinc-500 pt-1">
              FSSAI Lic: {order.restaurant.fssaiLicense} · GSTIN: {order.restaurant.gstin}
            </p>
          </div>

          <div className="sm:text-right space-y-1 text-xs font-mono tabular-nums">
            <p className="text-zinc-500">
              Bill No: <span className="text-zinc-900 font-semibold">{order.billNumber}</span>
            </p>
            <p className="text-zinc-500">
              Order ID: <span className="text-zinc-900 font-semibold">{order.id}</span>
            </p>
            <p className="text-zinc-500">Ordered: {order.createdAt}</p>
            <p className="text-[#15803D] font-semibold">
              Delivered: {order.deliveredAt} (PIN Verified)
            </p>
          </div>
        </div>

        {/* Customer Residency & Partner Strip */}
        <div className="px-6 sm:px-8 py-5 border-b border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <p className="text-zinc-500 font-medium">Delivered to Residency</p>
            <p className="text-sm font-semibold text-zinc-900">{order.residency.fullName}</p>
            <p className="text-zinc-700">
              {order.residency.flatNumber}, {order.residency.residencyName}
            </p>
            <p className="text-zinc-600">
              {order.residency.streetLocality}, {order.residency.city} — {order.residency.pinCode}
            </p>
            <p className="font-mono text-zinc-600">+91 {order.residency.phone}</p>
          </div>

          <div className="space-y-1 sm:text-right">
            <p className="text-zinc-500 font-medium">Payment &amp; Handover</p>
            <p className="text-sm font-semibold text-zinc-900">
              {order.payment.method === 'UPI'
                ? `UPI (${order.payment.upiApp ?? 'UPI'})`
                : order.payment.method === 'CARD'
                  ? `Card •••• ${order.payment.cardLast4}`
                  : 'Cash on Delivery (Settled)'}
            </p>
            <p className="font-mono text-zinc-600">Ref: {order.payment.transactionRef}</p>
            <p className="text-zinc-600">
              Rider: {order.restaurant.deliveryPartner.name} ({order.restaurant.deliveryPartner.vehicleNumber})
            </p>
            <p className="font-mono text-[#15803D]">
              Handover PIN: {order.deliveryPin}
            </p>
          </div>
        </div>

        {/* Itemized Bill Table */}
        <div className="px-6 sm:px-8 py-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                <th className="pb-3 font-medium">Item Description</th>
                <th className="pb-3 font-medium text-right">Qty</th>
                <th className="pb-3 font-medium text-right">Rate</th>
                <th className="pb-3 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {order.items.map(({ menuItem, quantity }) => (
                <tr key={menuItem.id}>
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2">
                      <FoodSymbol isVeg={menuItem.isVeg} />
                      <span className="font-medium text-zinc-900">{menuItem.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-right font-mono tabular-nums text-zinc-700">
                    {quantity}
                  </td>
                  <td className="py-3.5 text-right font-mono tabular-nums text-zinc-700">
                    {formatINR(menuItem.price)}
                  </td>
                  <td className="py-3.5 text-right font-mono tabular-nums font-medium text-zinc-900">
                    {formatINR(menuItem.price * quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Tax & Total Summary */}
          <div className="mt-6 pt-5 border-t border-zinc-200 max-w-xs ml-auto space-y-2 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Item Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(order.itemSubtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>CGST @ 2.5%</span>
              <span className="font-mono tabular-nums">{formatINR(order.cgstAmount)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>SGST @ 2.5%</span>
              <span className="font-mono tabular-nums">{formatINR(order.sgstAmount)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Restaurant Packaging</span>
              <span className="font-mono tabular-nums">{formatINR(order.packagingFee)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Delivery Fee</span>
              <span className="font-mono tabular-nums">
                {order.deliveryFee === 0 ? 'FREE' : formatINR(order.deliveryFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-zinc-300 flex justify-between text-base font-semibold text-zinc-900">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">{formatINR(order.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Invoice Footer */}
        <div className="px-6 sm:px-8 py-4 bg-[#FAFAFA] border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <span>Computer-generated restaurant invoice · Verified by Rasoiwala</span>
          <button
            type="button"
            onClick={onOrderAgain}
            className="text-xs font-semibold text-[#C2410C] hover:underline no-print text-left sm:text-right cursor-pointer"
          >
            Order Another Meal →
          </button>
        </div>
      </article>
    </div>
  );
};
