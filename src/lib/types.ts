export const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Side", "Dessert", "Beverage", "Other"] as const;

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  packageCount: number;
}

export interface PackageManager {
  name?: string;
  image?: string;
  businessName?: string;
}

export interface PackageListItem {
  _id: string;
  name: string;
  description: string;
  pricePerPerson: number;
  minGuests: number;
  image?: string;
  menuPreview?: string[];
  menuItemsCount: number;
  category?: { _id: string; name: string };
  manager?: PackageManager;
}

export interface MenuItem {
  name: string;
  description?: string;
  foodCategory: (typeof FOOD_CATEGORIES)[number];
  image?: string;
}

export interface PackageDetail extends Omit<PackageListItem, "image" | "menuPreview" | "menuItemsCount"> {
  images: string[];
  menuItems: MenuItem[];
  additionalInfo?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type BookingStatus = "Pending" | "Confirmed" | "Preparation" | "In Progress" | "Completed" | "Rejected" | "Cancelled";
export type PaymentStatus = "Unpaid" | "Pending" | "Paid" | "Failed" | "Refunded";

export interface BookingListItem {
  _id: string;
  packageSnapshot: { name: string; pricePerPerson: number; category?: string };
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  flagged?: boolean;
  createdAt: string;
  customer?: { name?: string; email?: string; phone?: string };
  manager?: { name?: string; businessName?: string; phone?: string };
}

export interface BookingDetail extends Omit<BookingListItem, "packageSnapshot"> {
  packageId: string;
  packageSnapshot: { name: string; pricePerPerson: number; category?: string; menuItems: MenuItem[] };
  specialInstructions?: string;
  rejectionReason?: string;
  flagReason?: string;
  adminNote?: string;
  statusHistory: { status: BookingStatus; at: string; note?: string }[];
  dateConflicts: number;
  review?: { rating: number; comment: string; createdAt: string } | null;
}

export interface PaymentItem {
  _id: string;
  bookingId: string;
  amount: number;
  gateway: string;
  transactionId: string;
  status: PaymentStatus;
  createdAt: string;
  paidAt?: string;
  note?: string;
  booking?: { packageSnapshot?: { name?: string }; eventDate?: string; eventType?: string };
  customer?: { name?: string; email?: string };
  manager?: { name?: string; businessName?: string };
}

export interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  name: string;
  packageName?: string;
  eventType?: string;
}

export interface Profile {
  name: string;
  email: string;
  phone?: string;
  image?: string;
  role: "admin" | "manager" | "customer";
  businessName?: string;
  businessDescription?: string;
  address?: string;
  businessImage?: string;
}
