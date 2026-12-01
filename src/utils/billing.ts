import { CartItem, Order, Restaurant } from '../types/food';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export interface BillBreakdown {
  itemSubtotal: number;
  cgstAmount: number;
  sgstAmount: number;
  packagingFee: number;
  deliveryFee: number;
  grandTotal: number;
}

export function calculateBill(items: CartItem[]): BillBreakdown {
  const itemSubtotal = items.reduce(
    (sum, item) => sum + item.menuItem.price * item.quantity,
    0,
  );
  const cgstAmount = Math.round(itemSubtotal * 0.025 * 100) / 100;
  const sgstAmount = Math.round(itemSubtotal * 0.025 * 100) / 100;
  const packagingFee = itemSubtotal > 0 ? 20 : 0;
  const deliveryFee = itemSubtotal === 0 || itemSubtotal >= 499 ? 0 : 40;
  const grandTotal = Math.round(
    itemSubtotal + cgstAmount + sgstAmount + packagingFee + deliveryFee,
  );

  return {
    itemSubtotal,
    cgstAmount,
    sgstAmount,
    packagingFee,
    deliveryFee,
    grandTotal,
  };
}

export function generateDeliveryPin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function generateOrderId(): string {
  const digits = Math.floor(10000 + Math.random() * 90000);
  return `RS-${digits}`;
}

export function generateBillNumber(restaurant: Restaurant): string {
  const prefix = restaurant.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 3);
  const seq = Math.floor(1000 + Math.random() * 9000);
  return `INV/${prefix}/2026/${seq}`;
}

export function generateTransactionRef(method: 'UPI' | 'CARD' | 'COD'): string {
  const rand = Math.floor(10000000 + Math.random() * 90000000);
  if (method === 'UPI') return `UPI${rand}`;
  if (method === 'CARD') return `TXN${rand}`;
  return `COD${rand}`;
}

export function formatReceiptText(order: Order): string {
  const lines: string[] = [
    '====================================================',
    `          ${order.restaurant.name.toUpperCase()}`,
    `     ${order.restaurant.address}`,
    `  FSSAI Lic: ${order.restaurant.fssaiLicense} | GSTIN: ${order.restaurant.gstin}`,
    '====================================================',
    `TAX INVOICE / RESTAURANT BILL`,
    `Bill No     : ${order.billNumber}`,
    `Order ID    : ${order.id}`,
    `Order Time  : ${order.createdAt}`,
    `Delivered   : ${order.deliveredAt ?? 'Pending'}`,
    `PIN Handover: Verified (PIN ${order.deliveryPin})`,
    '----------------------------------------------------',
    `Deliver To  : ${order.residency.fullName}`,
    `Residency   : ${order.residency.flatNumber}, ${order.residency.residencyName}`,
    `              ${order.residency.streetLocality}`,
    `              ${order.residency.city} - ${order.residency.pinCode}`,
    `Mobile      : +91 ${order.residency.phone}`,
    '----------------------------------------------------',
    `ITEM                          QTY      AMOUNT (INR)`,
    '----------------------------------------------------',
    ...order.items.map((entry) => {
      const name = entry.menuItem.name.slice(0, 28).padEnd(29, ' ');
      const qty = String(entry.quantity).padStart(3, ' ');
      const amt = (entry.menuItem.price * entry.quantity).toFixed(2).padStart(14, ' ');
      return `${name}${qty}${amt}`;
    }),
    '----------------------------------------------------',
    `Item Subtotal                         ${order.itemSubtotal.toFixed(2).padStart(12, ' ')}`,
    `CGST @ 2.5%                           ${order.cgstAmount.toFixed(2).padStart(12, ' ')}`,
    `SGST @ 2.5%                           ${order.sgstAmount.toFixed(2).padStart(12, ' ')}`,
    `Packaging Charges                     ${order.packagingFee.toFixed(2).padStart(12, ' ')}`,
    `Delivery Fee                          ${order.deliveryFee.toFixed(2).padStart(12, ' ')}`,
    '====================================================',
    `GRAND TOTAL                           ${order.grandTotal.toFixed(2).padStart(12, ' ')}`,
    '====================================================',
    `Payment Mode: ${order.payment.method} (${order.payment.transactionRef})`,
    `Delivered By: ${order.restaurant.deliveryPartner.name} (${order.restaurant.deliveryPartner.vehicleNumber})`,
    '',
    'Thank you for ordering with Rasoiwala.',
  ];
  return lines.join('\n');
}
