export type CuisineCategory =
  | 'All Kitchens'
  | 'North Indian'
  | 'South Indian'
  | 'Coastal'
  | 'Street & Rolls'
  | 'Royal Thalis';

export type MenuCategory = 'Starters' | 'Mains' | 'Breads & Rice' | 'Desserts & Drinks';

export type SpiceLevel = 'Mild' | 'Medium' | 'Fiery' | 'Sweet';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  isVeg: boolean;
  spiceLevel: SpiceLevel;
  bestseller?: boolean;
  servingInfo: string;
}

export interface DeliveryPartner {
  name: string;
  vehicleNumber: string;
  phone: string;
  rating: number;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: Exclude<CuisineCategory, 'All Kitchens'>;
  cuisineDetail: string;
  locality: string;
  address: string;
  city: string;
  rating: number;
  reviewCount: number;
  etaMinutes: number;
  costForTwo: number;
  distanceKm: number;
  pureVeg: boolean;
  fssaiLicense: string;
  gstin: string;
  imageUrl: string;
  imageAlt: string;
  deliveryPartner: DeliveryPartner;
  menu: MenuItem[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface ResidencyAddress {
  fullName: string;
  phone: string;
  flatNumber: string;
  residencyName: string;
  streetLocality: string;
  city: string;
  pinCode: string;
}

export type PaymentMethod = 'UPI' | 'CARD' | 'COD';

export interface PaymentDetails {
  method: PaymentMethod;
  upiId?: string;
  upiApp?: 'GPay' | 'PhonePe' | 'Paytm' | 'BHIM';
  cardLast4?: string;
  cardHolder?: string;
  transactionRef: string;
}

export type OrderStage =
  | 'CONFIRMED'
  | 'PREPARING'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export interface SmsMessage {
  id: string;
  sender: string;
  recipientPhone: string;
  orderId: string;
  deliveryPin: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface Order {
  id: string;
  billNumber: string;
  restaurant: Restaurant;
  items: CartItem[];
  cookingInstructions: string;
  residency: ResidencyAddress;
  payment: PaymentDetails;
  itemSubtotal: number;
  cgstAmount: number;
  sgstAmount: number;
  deliveryFee: number;
  packagingFee: number;
  grandTotal: number;
  deliveryPin: string;
  stage: OrderStage;
  createdAt: string;
  deliveredAt?: string;
  pinVerified: boolean;
}
