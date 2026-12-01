import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { CheckoutView } from './components/CheckoutView';
import { ActiveView, Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { KartDrawer } from './components/KartDrawer';
import { OrderTrackingView } from './components/OrderTrackingView';
import { PastOrdersView } from './components/PastOrdersView';
import { RestaurantBillView } from './components/RestaurantBillView';
import { RestaurantGrid } from './components/RestaurantGrid';
import { RestaurantMenuView } from './components/RestaurantMenuView';
import { SmsInboxModal } from './components/SmsInboxModal';
import { DEFAULT_RESIDENCY, RESTAURANTS } from './data/restaurants';
import {
  CartItem,
  MenuItem,
  Order,
  OrderStage,
  PaymentDetails,
  ResidencyAddress,
  Restaurant,
  SmsMessage,
} from './types/food';
import {
  calculateBill,
  generateBillNumber,
  generateDeliveryPin,
  generateOrderId,
} from './utils/billing';

const STAGE_SEQUENCE: OrderStage[] = [
  'CONFIRMED',
  'PREPARING',
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
];

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('browse');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  const [residency, setResidency] = useState<ResidencyAddress>(DEFAULT_RESIDENCY);
  const [kartRestaurant, setKartRestaurant] = useState<Restaurant | null>(null);
  const [kartItems, setKartItems] = useState<CartItem[]>([]);
  const [cookingInstructions, setCookingInstructions] = useState('');
  const [isKartOpen, setIsKartOpen] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);

  const [smsMessages, setSmsMessages] = useState<SmsMessage[]>([]);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);
  const [smsToast, setSmsToast] = useState<SmsMessage | null>(null);

  const kartCount = useMemo(
    () => kartItems.reduce((sum, item) => sum + item.quantity, 0),
    [kartItems],
  );
  const kartBill = useMemo(() => calculateBill(kartItems), [kartItems]);

  const activeTrackingOrder = useMemo(() => {
    if (focusedOrderId) {
      const found = orders.find((o) => o.id === focusedOrderId);
      if (found) return found;
    }
    return orders.find((o) => o.stage !== 'DELIVERED') ?? orders[0] ?? null;
  }, [orders, focusedOrderId]);

  const unreadSmsCount = useMemo(
    () => smsMessages.filter((m) => !m.read).length,
    [smsMessages],
  );

  // Smooth real-time order progress simulation up to OUT_FOR_DELIVERY
  useEffect(() => {
    const inTransitOrders = orders.filter(
      (o) =>
        o.stage === 'CONFIRMED' ||
        o.stage === 'PREPARING' ||
        o.stage === 'PICKED_UP',
    );
    if (inTransitOrders.length === 0) return;

    const timer = window.setInterval(() => {
      setOrders((prev) =>
        prev.map((order) => {
          const idx = STAGE_SEQUENCE.indexOf(order.stage);
          if (idx >= 0 && idx < STAGE_SEQUENCE.length - 1) {
            return { ...order, stage: STAGE_SEQUENCE[idx + 1] };
          }
          return order;
        }),
      );
    }, 3500);

    return () => window.clearInterval(timer);
  }, [orders]);

  const navigateTo = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    navigateTo('menu');
  };

  const handleAddItem = (restaurant: Restaurant, item: MenuItem) => {
    if (kartRestaurant && kartRestaurant.id !== restaurant.id) {
      setKartRestaurant(restaurant);
      setKartItems([{ menuItem: item, quantity: 1 }]);
      setCookingInstructions('');
      return;
    }

    setKartRestaurant(restaurant);
    setKartItems((prev) => {
      const existing = prev.find((entry) => entry.menuItem.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.menuItem.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setKartItems((prev) => {
      const updated = prev
        .map((entry) =>
          entry.menuItem.id === itemId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0);
      if (updated.length === 0) {
        setKartRestaurant(null);
      }
      return updated;
    });
  };

  const handleClearKart = () => {
    setKartItems([]);
    setKartRestaurant(null);
    setCookingInstructions('');
    if (activeView === 'checkout') {
      navigateTo(selectedRestaurant ? 'menu' : 'browse');
    }
  };

  const handleConfirmOrder = (
    confirmedResidency: ResidencyAddress,
    payment: PaymentDetails,
  ) => {
    if (!kartRestaurant || kartItems.length === 0) return;

    setResidency(confirmedResidency);

    const orderId = generateOrderId();
    const deliveryPin = generateDeliveryPin();
    const bill = calculateBill(kartItems);
    const createdAt = formatCurrentTime();

    const newOrder: Order = {
      id: orderId,
      billNumber: generateBillNumber(kartRestaurant),
      restaurant: kartRestaurant,
      items: [...kartItems],
      cookingInstructions: cookingInstructions.trim(),
      residency: confirmedResidency,
      payment,
      itemSubtotal: bill.itemSubtotal,
      cgstAmount: bill.cgstAmount,
      sgstAmount: bill.sgstAmount,
      deliveryFee: bill.deliveryFee,
      packagingFee: bill.packagingFee,
      grandTotal: bill.grandTotal,
      deliveryPin,
      stage: 'CONFIRMED',
      createdAt,
      pinVerified: false,
    };

    const newSms: SmsMessage = {
      id: `sms-${Date.now()}`,
      sender: 'VM-RASOIW',
      recipientPhone: confirmedResidency.phone,
      orderId,
      deliveryPin,
      timestamp: createdAt,
      read: false,
      body: `Rasoiwala: Order ${orderId} from ${kartRestaurant.name} confirmed (${payment.method}). Your 4-digit Delivery PIN is ${deliveryPin}. Share this PIN with delivery partner ${kartRestaurant.deliveryPartner.name} ONLY when receiving your order & restaurant bill.`,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setFocusedOrderId(orderId);
    setSmsMessages((prev) => [newSms, ...prev]);
    setSmsToast(newSms);

    // Clear kart and open live order tracking
    setKartItems([]);
    setKartRestaurant(null);
    setCookingInstructions('');
    navigateTo('tracking');
  };

  const handleAdvanceStage = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = STAGE_SEQUENCE.indexOf(order.stage);
        if (idx >= 0 && idx < STAGE_SEQUENCE.length - 1) {
          return { ...order, stage: STAGE_SEQUENCE[idx + 1] };
        }
        return order;
      }),
    );
  };

  const handleVerifyPin = (orderId: string, enteredPin: string): boolean => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.deliveryPin !== enteredPin) {
      return false;
    }

    const deliveredAt = formatCurrentTime();
    const updatedOrder: Order = {
      ...target,
      stage: 'DELIVERED',
      pinVerified: true,
      deliveredAt,
    };

    setOrders((prev) => prev.map((o) => (o.id === orderId ? updatedOrder : o)));
    setFocusedOrderId(orderId);
    navigateTo('bill');
    return true;
  };

  const handleOpenSmsInbox = () => {
    setSmsToast(null);
    setSmsMessages((prev) => prev.map((m) => ({ ...m, read: true })));
    setIsSmsModalOpen(true);
  };

  const scrollToRestaurants = () => {
    const el = document.getElementById('restaurants-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-zinc-900">
      <Header
        activeView={activeView}
        onNavigate={navigateTo}
        onOpenSmsInbox={handleOpenSmsInbox}
        onOpenKart={() => setIsKartOpen(true)}
        kartCount={kartCount}
        kartTotal={kartBill.grandTotal}
        hasActiveOrder={orders.some((o) => o.stage !== 'DELIVERED')}
        unreadSmsCount={unreadSmsCount}
      />

      {/* Non-sticky mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden flex items-center gap-5 px-4 py-2.5 bg-white border-b border-zinc-200 overflow-x-auto text-xs font-medium text-zinc-600 no-print"
      >
        <button
          type="button"
          onClick={() => navigateTo('browse')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'browse' || activeView === 'menu' ? 'text-[#C2410C] font-semibold' : ''
          }`}
        >
          Restaurants
        </button>
        <button
          type="button"
          onClick={() => navigateTo('tracking')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'tracking' ? 'text-[#C2410C] font-semibold' : ''
          }`}
        >
          Track Order
        </button>
        <button
          type="button"
          onClick={handleOpenSmsInbox}
          className="whitespace-nowrap shrink-0 tabular-nums"
        >
          {unreadSmsCount > 0 ? `SMS Inbox (${unreadSmsCount})` : 'SMS Inbox'}
        </button>
        <button
          type="button"
          onClick={() => navigateTo('history')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'history' || activeView === 'bill' ? 'text-[#C2410C] font-semibold' : ''
          }`}
        >
          Past Bills
        </button>
      </nav>

      {/* Incoming SMS Notification Banner (Step 5) */}
      {smsToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 w-[calc(100%-2.5rem)] max-w-sm bg-zinc-900 text-white rounded-xl p-4 shadow-xl border border-zinc-800 no-print"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
              <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>SMS · {smsToast.sender}</span>
            </div>
            <button
              type="button"
              onClick={() => setSmsToast(null)}
              aria-label="Dismiss SMS notification"
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-zinc-200 leading-relaxed mt-2">{smsToast.body}</p>
          <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-xs">
            <span className="font-mono text-white font-semibold tabular-nums">
              Delivery PIN: {smsToast.deliveryPin}
            </span>
            <button
              type="button"
              onClick={handleOpenSmsInbox}
              className="text-amber-400 hover:underline font-medium cursor-pointer"
            >
              Open SMS Inbox
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {activeView === 'browse' && (
          <>
            <HeroSection
              residency={residency}
              onUpdateResidency={setResidency}
              onExploreRestaurants={scrollToRestaurants}
            />
            <RestaurantGrid
              restaurants={RESTAURANTS}
              onSelectRestaurant={handleSelectRestaurant}
            />
          </>
        )}

        {activeView === 'menu' && selectedRestaurant && (
          <RestaurantMenuView
            restaurant={selectedRestaurant}
            kartRestaurant={kartRestaurant}
            kartItems={kartItems}
            onBack={() => navigateTo('browse')}
            onAddItem={handleAddItem}
            onUpdateQty={handleUpdateQty}
            onOpenKart={() => setIsKartOpen(true)}
            onProceedToCheckout={() => navigateTo('checkout')}
          />
        )}

        {activeView === 'checkout' && kartRestaurant && kartItems.length > 0 && (
          <CheckoutView
            restaurant={kartRestaurant}
            items={kartItems}
            residency={residency}
            cookingInstructions={cookingInstructions}
            onBackToMenu={() => {
              setSelectedRestaurant(kartRestaurant);
              navigateTo('menu');
            }}
            onConfirmOrder={handleConfirmOrder}
          />
        )}

        {activeView === 'tracking' && (
          <OrderTrackingView
            order={activeTrackingOrder}
            onAdvanceStage={handleAdvanceStage}
            onVerifyPin={handleVerifyPin}
            onOpenSmsInbox={handleOpenSmsInbox}
            onViewBill={(order) => {
              setFocusedOrderId(order.id);
              navigateTo('bill');
            }}
            onBrowseRestaurants={() => navigateTo('browse')}
          />
        )}

        {activeView === 'bill' && activeTrackingOrder && (
          <RestaurantBillView
            order={activeTrackingOrder}
            onBackToTracking={() => navigateTo('tracking')}
            onOrderAgain={() => navigateTo('browse')}
          />
        )}

        {activeView === 'history' && (
          <PastOrdersView
            orders={orders}
            onTrackOrder={(order) => {
              setFocusedOrderId(order.id);
              navigateTo('tracking');
            }}
            onViewBill={(order) => {
              setFocusedOrderId(order.id);
              navigateTo('bill');
            }}
            onBrowseRestaurants={() => navigateTo('browse')}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-200 bg-white mt-16 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-zinc-900">
              Rasoiwala
            </span>
            <span aria-hidden="true">·</span>
            <span>Residency Food Delivery across Bengaluru</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigateTo('browse')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Restaurants
            </button>
            <button
              type="button"
              onClick={handleOpenSmsInbox}
              className="hover:text-zinc-900 cursor-pointer"
            >
              SMS Inbox
            </button>
            <button
              type="button"
              onClick={() => navigateTo('history')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Past Bills
            </button>
          </div>
        </div>
      </footer>

      {/* Drawers & Modals */}
      <KartDrawer
        isOpen={isKartOpen}
        onClose={() => setIsKartOpen(false)}
        restaurant={kartRestaurant}
        items={kartItems}
        cookingInstructions={cookingInstructions}
        onUpdateInstructions={setCookingInstructions}
        onUpdateQty={handleUpdateQty}
        onClearKart={handleClearKart}
        onProceedToCheckout={() => {
          if (kartRestaurant && kartItems.length > 0) {
            navigateTo('checkout');
          }
        }}
      />

      <SmsInboxModal
        isOpen={isSmsModalOpen}
        onClose={() => setIsSmsModalOpen(false)}
        messages={smsMessages}
        phone={residency.phone}
      />
    </div>
  );
}
