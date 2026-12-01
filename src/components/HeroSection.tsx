import React, { useState } from 'react';
import { ArrowRight, Check, MapPin, Pencil } from 'lucide-react';
import { ResidencyAddress } from '../types/food';

interface HeroSectionProps {
  residency: ResidencyAddress;
  onUpdateResidency: (updated: ResidencyAddress) => void;
  onExploreRestaurants: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  residency,
  onUpdateResidency,
  onExploreRestaurants,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ResidencyAddress>(residency);
  const [imageFailed, setImageFailed] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateResidency(draft);
    setIsEditing(false);
  };

  return (
    <section className="border-b border-zinc-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Focus + Residency Address Setup */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#C2410C]">
                Direct Residency Delivery · Verified PIN Handover
              </p>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-900 leading-[1.1] max-w-xl [text-wrap:balance]">
                Regional kitchens of India, delivered to your residency.
              </h1>

              <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
                Choose from neighbourhood kitchens, pay seamlessly via UPI, Card, or Cash on Delivery, receive your 4-digit SMS delivery PIN, and verify handover at your doorstep with an itemized restaurant GST bill.
              </p>
            </div>

            {/* Interactive Residency Delivery Card */}
            <div className="border border-zinc-200 rounded-xl p-5 bg-[#FAFAFA]">
              {!isEditing ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                      <MapPin className="w-3.5 h-3.5 text-[#C2410C] shrink-0" aria-hidden="true" />
                      <span>Delivering to Residency</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">+91 {residency.phone}</span>
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {residency.flatNumber}, {residency.residencyName}
                    </p>
                    <p className="text-xs text-zinc-600 truncate">
                      {residency.streetLocality}, {residency.city} — {residency.pinCode}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(residency);
                        setIsEditing(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:border-zinc-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Change Address</span>
                    </button>

                    <button
                      type="button"
                      onClick={onExploreRestaurants}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Choose Restaurant</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">
                      Update Residency Delivery Address
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="text-xs text-zinc-500 hover:text-zinc-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={draft.flatNumber}
                      onChange={(e) => setDraft({ ...draft, flatNumber: e.target.value })}
                      placeholder="Flat / Villa No."
                      aria-label="Flat or Villa Number"
                      className="px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                    />
                    <input
                      type="text"
                      required
                      value={draft.residencyName}
                      onChange={(e) => setDraft({ ...draft, residencyName: e.target.value })}
                      placeholder="Apartment / Residency Name"
                      aria-label="Apartment or Residency Name"
                      className="px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                    />
                    <input
                      type="text"
                      required
                      value={draft.streetLocality}
                      onChange={(e) => setDraft({ ...draft, streetLocality: e.target.value })}
                      placeholder="Street / Locality"
                      aria-label="Street or Locality"
                      className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                    />
                    <input
                      type="text"
                      required
                      value={draft.city}
                      onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                      placeholder="City"
                      aria-label="City"
                      className="px-3 py-2 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                    />
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      maxLength={10}
                      value={draft.phone}
                      onChange={(e) =>
                        setDraft({ ...draft, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                      }
                      placeholder="10-digit Mobile for SMS PIN"
                      aria-label="10-digit Mobile Number"
                      className="px-3 py-2 text-sm font-mono bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save Residency</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Editorial 4:3 Culinary Photograph */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-full rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
              {!imageFailed ? (
                <img
                  src="/src/assets/images/rest_awadhi_biryani_1796130292610.jpg"
                  alt="Awadhi dum biryani served in hammered copper handi with seekh kebabs and raita"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-zinc-100 to-zinc-200">
                  <span className="font-display text-2xl font-semibold text-zinc-800">
                    Awadhi Royal Kitchen
                  </span>
                  <span className="text-sm text-zinc-600 mt-1">
                    Slow-sealed Lucknowi Dum Biryani &amp; Kebabs
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <p className="text-xs text-zinc-200">
                  Featured Kitchen · Indiranagar
                </p>
                <p className="font-display text-lg font-semibold text-white mt-0.5">
                  Awadhi Royal Kitchen
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Service Process Strip */}
        <div className="mt-10 pt-8 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#C2410C]">01. Select &amp; Kart</p>
            <p className="text-sm font-semibold text-zinc-900">Choose Kitchen &amp; Dishes</p>
            <p className="text-xs text-zinc-600">Browse 6 regional Indian restaurants and build your kart.</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#C2410C]">02. Flexible Pay</p>
            <p className="text-sm font-semibold text-zinc-900">UPI, Card or Cash on Delivery</p>
            <p className="text-xs text-zinc-600">Pay via GPay/PhonePe UPI, debit/credit card, or COD.</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#C2410C]">03. SMS Security</p>
            <p className="text-sm font-semibold text-zinc-900">4-Digit Delivery PIN via SMS</p>
            <p className="text-xs text-zinc-600">Instant SMS PIN sent to your phone for doorstep verification.</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#C2410C]">04. Handover &amp; Bill</p>
            <p className="text-sm font-semibold text-zinc-900">Track Live &amp; Receive GST Bill</p>
            <p className="text-xs text-zinc-600">Share PIN with rider to receive your food &amp; official invoice.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
