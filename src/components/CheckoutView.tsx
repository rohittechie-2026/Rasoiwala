import React, { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
} from 'lucide-react';
import {
  CartItem,
  PaymentDetails,
  PaymentMethod,
  ResidencyAddress,
  Restaurant,
} from '../types/food';
import { calculateBill, formatINR, generateTransactionRef } from '../utils/billing';
import { FoodSymbol } from './FoodSymbol';

interface CheckoutViewProps {
  restaurant: Restaurant;
  items: CartItem[];
  residency: ResidencyAddress;
  cookingInstructions: string;
  onBackToMenu: () => void;
  onConfirmOrder: (residency: ResidencyAddress, payment: PaymentDetails) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  restaurant,
  items,
  residency,
  cookingInstructions,
  onBackToMenu,
  onConfirmOrder,
}) => {
  const [address, setAddress] = useState<ResidencyAddress>(residency);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm' | 'BHIM'>('GPay');
  const [upiId, setUpiId] = useState('aarav.sharma@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 8810 2940 6128');
  const [cardHolder, setCardHolder] = useState(residency.fullName);
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvv, setCardCvv] = useState('418');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const bill = calculateBill(items);

  const handleCardNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    const spaced = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(spaced);
  };

  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (address.phone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number to receive your SMS Delivery PIN.');
      return;
    }

    if (address.pinCode.length !== 6) {
      setErrorMsg('Please enter a valid 6-digit residency PIN code.');
      return;
    }

    if (paymentMethod === 'UPI' && !upiId.includes('@')) {
      setErrorMsg('Please enter a valid UPI ID (e.g., name@okhdfcbank or number@ybl).');
      return;
    }

    if (paymentMethod === 'CARD') {
      const cleanCard = cardNumber.replace(/\s/g, '');
      if (cleanCard.length < 16) {
        setErrorMsg('Please enter a valid 16-digit credit or debit card number.');
        return;
      }
      if (cardExpiry.length < 5 || cardCvv.length < 3) {
        setErrorMsg('Please enter complete card expiry (MM/YY) and 3-digit CVV.');
        return;
      }
    }

    setIsProcessing(true);

    window.setTimeout(() => {
      const payment: PaymentDetails = {
        method: paymentMethod,
        upiId: paymentMethod === 'UPI' ? upiId : undefined,
        upiApp: paymentMethod === 'UPI' ? upiApp : undefined,
        cardLast4:
          paymentMethod === 'CARD' ? cardNumber.replace(/\s/g, '').slice(-4) : undefined,
        cardHolder: paymentMethod === 'CARD' ? cardHolder : undefined,
        transactionRef: generateTransactionRef(paymentMethod),
      };

      setIsProcessing(false);
      onConfirmOrder(address, payment);
    }, 450);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to {restaurant.name}</span>
        </button>
      </div>

      <div className="border-b border-zinc-200 pb-4">
        <h1 className="font-display text-3xl font-semibold text-zinc-900">
          Residency Details &amp; Payment
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Complete your payment via UPI, Card, or Cash on Delivery. An SMS with your 4-digit delivery PIN will be sent to your mobile number immediately.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-[#B91C1C]/30 rounded-xl text-sm text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Residency Form + Payment Options */}
        <div className="lg:col-span-7 space-y-8">
          {/* Residency Address Card */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-base font-semibold text-zinc-900">
                1. Residency Delivery Address &amp; SMS Contact
              </h2>
              <span className="text-xs text-zinc-500">For PIN SMS delivery</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="res-name" className="block text-xs font-medium text-zinc-700">
                  Customer Full Name
                </label>
                <input
                  id="res-name"
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="res-phone" className="block text-xs font-medium text-zinc-700">
                  Mobile Number (10 digits for SMS PIN)
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 text-xs font-mono text-zinc-600 bg-zinc-100 border border-r-0 border-zinc-200 rounded-l-lg">
                    +91
                  </span>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    maxLength={10}
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({
                        ...address,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAFA] border border-zinc-200 rounded-r-lg focus:outline-none focus:border-[#C2410C]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="res-flat" className="block text-xs font-medium text-zinc-700">
                  Flat / House / Villa No.
                </label>
                <input
                  id="res-flat"
                  type="text"
                  required
                  value={address.flatNumber}
                  onChange={(e) => setAddress({ ...address, flatNumber: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="res-building" className="block text-xs font-medium text-zinc-700">
                  Apartment / Residency Complex
                </label>
                <input
                  id="res-building"
                  type="text"
                  required
                  value={address.residencyName}
                  onChange={(e) => setAddress({ ...address, residencyName: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="res-street" className="block text-xs font-medium text-zinc-700">
                  Street / Cross / Locality
                </label>
                <input
                  id="res-street"
                  type="text"
                  required
                  value={address.streetLocality}
                  onChange={(e) => setAddress({ ...address, streetLocality: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="res-city" className="block text-xs font-medium text-zinc-700">
                  City
                </label>
                <input
                  id="res-city"
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="res-pin" className="block text-xs font-medium text-zinc-700">
                  PIN Code
                </label>
                <input
                  id="res-pin"
                  type="text"
                  required
                  maxLength={6}
                  value={address.pinCode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-base font-semibold text-zinc-900">
                2. Select Payment Method
              </h2>
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Encrypted Checkout
              </span>
            </div>

            {/* Payment Option Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Payment method">
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'UPI'}
                onClick={() => setPaymentMethod('UPI')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'UPI'
                    ? 'border-[#C2410C] bg-[#C2410C]/5'
                    : 'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <Smartphone
                  className={`w-5 h-5 ${
                    paymentMethod === 'UPI' ? 'text-[#C2410C]' : 'text-zinc-600'
                  }`}
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-zinc-900 mt-2">UPI</p>
                <p className="text-xs text-zinc-500 mt-0.5">GPay, PhonePe, Paytm</p>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'CARD'}
                onClick={() => setPaymentMethod('CARD')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'CARD'
                    ? 'border-[#C2410C] bg-[#C2410C]/5'
                    : 'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <CreditCard
                  className={`w-5 h-5 ${
                    paymentMethod === 'CARD' ? 'text-[#C2410C]' : 'text-zinc-600'
                  }`}
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-zinc-900 mt-2">Card</p>
                <p className="text-xs text-zinc-500 mt-0.5">Visa, Mastercard, RuPay</p>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'COD'}
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                  paymentMethod === 'COD'
                    ? 'border-[#C2410C] bg-[#C2410C]/5'
                    : 'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <Banknote
                  className={`w-5 h-5 ${
                    paymentMethod === 'COD' ? 'text-[#C2410C]' : 'text-zinc-600'
                  }`}
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-zinc-900 mt-2">Cash on Delivery</p>
                <p className="text-xs text-zinc-500 mt-0.5">Pay at your residency</p>
              </button>
            </div>

            {/* Active Payment Sub-Form */}
            {paymentMethod === 'UPI' && (
              <div className="pt-2 space-y-4">
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-zinc-700">
                    Choose UPI App
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(['GPay', 'PhonePe', 'Paytm', 'BHIM'] as const).map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiApp(app)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          upiApp === app
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-[#FAFAFA] text-zinc-700 border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="upi-id" className="block text-xs font-medium text-zinc-700">
                    UPI ID / VPA
                  </label>
                  <input
                    id="upi-id"
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okhdfcbank"
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="card-num" className="block text-xs font-medium text-zinc-700">
                    Card Number
                  </label>
                  <input
                    id="card-num"
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    placeholder="4532 8810 2940 6128"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="card-name" className="block text-xs font-medium text-zinc-700">
                    Name on Card
                  </label>
                  <input
                    id="card-name"
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="card-exp" className="block text-xs font-medium text-zinc-700">
                    Expiry (MM/YY)
                  </label>
                  <input
                    id="card-exp"
                    type="text"
                    required
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => handleExpiryChange(e.target.value)}
                    placeholder="MM/YY"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="card-cvv" className="block text-xs font-medium text-zinc-700">
                    CVV
                  </label>
                  <input
                    id="card-cvv"
                    type="password"
                    required
                    maxLength={3}
                    value={cardCvv}
                    onChange={(e) =>
                      setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))
                    }
                    placeholder="•••"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAFAFA] border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'COD' && (
              <div className="p-4 bg-[#FAFAFA] border border-zinc-200 rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Pay {formatINR(bill.grandTotal)} upon Delivery</span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Pay in cash or scan the rider&apos;s QR code at your residency doorstep. Please keep your 4-digit SMS Delivery PIN ready to complete handover and collect your restaurant bill.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Sticky Order & Bill Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-zinc-200">
            <p className="text-xs text-zinc-500">Ordering from</p>
            <h2 className="font-display text-xl font-semibold text-zinc-900 mt-0.5">
              {restaurant.name}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">{restaurant.locality}</p>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map(({ menuItem, quantity }) => (
              <div key={menuItem.id} className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-2 min-w-0">
                  <div className="mt-1">
                    <FoodSymbol isVeg={menuItem.isVeg} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900 truncate">
                      {menuItem.name}
                    </p>
                    <p className="text-xs text-zinc-500 font-mono tabular-nums">
                      Qty {quantity} × {formatINR(menuItem.price)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-medium font-mono tabular-nums text-zinc-900 shrink-0">
                  {formatINR(menuItem.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          {cookingInstructions.trim() && (
            <div className="p-3 bg-[#FAFAFA] border border-zinc-200 rounded-lg text-xs text-zinc-600">
              <span className="font-medium text-zinc-800">Note:</span> {cookingInstructions}
            </div>
          )}

          <div className="pt-4 border-t border-zinc-200 space-y-2 text-xs">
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
              <span>Delivery Fee</span>
              <span className="font-mono tabular-nums">
                {bill.deliveryFee === 0 ? 'FREE' : formatINR(bill.deliveryFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-zinc-200 flex justify-between text-base font-semibold text-zinc-900">
              <span>Bill Total</span>
              <span className="font-mono tabular-nums">{formatINR(bill.grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {isProcessing
              ? 'Processing & Generating SMS PIN...'
              : paymentMethod === 'COD'
                ? `Place COD Order · ${formatINR(bill.grandTotal)}`
                : `Pay ${formatINR(bill.grandTotal)} via ${paymentMethod === 'UPI' ? upiApp : 'Card'}`}
          </button>

          <p className="text-xs text-zinc-500 text-center leading-relaxed">
            A 4-digit delivery PIN will be sent to{' '}
            <span className="font-mono text-zinc-700">+91 {address.phone}</span> via SMS upon order confirmation.
          </p>
        </aside>
      </form>
    </div>
  );
};
