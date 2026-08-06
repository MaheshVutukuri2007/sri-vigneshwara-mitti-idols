export type UserRole = 'admin' | 'customer';

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  locationNotes?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  isDefault?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
  addresses?: Address[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  displayOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  material: string;
  height: string;
  weight: string;
  dimensions: string;
  deliveryTime: string;
  sku: string;
  price: number;
  offerPrice: number;
  stock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isEnabled: boolean;
  images: string[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  addedAt: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Payment Pending'
  | 'Payment Verified'
  | 'Processing'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Rejected';

export type PaymentMethod = 'COD' | 'UPI_QR';

export type PaymentStatus = 'Unpaid' | 'Pending Verification' | 'Paid' | 'Rejected' | 'Refunded';

export interface PaymentVerification {
  status: 'Pending' | 'Verified' | 'Rejected';
  transactionId: string;
  screenshotUrl: string;
  uploadedAt: string;
  verifiedAt?: string;
  adminNotes?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  sku: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  items: OrderItem[];
  shippingAddress: Address;
  totalAmount: number;
  discountAmount: number;
  couponCode?: string;
  shippingFee: number;
  finalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentDetails?: PaymentVerification;
  orderStatus: OrderStatus;
  isAccepted?: boolean;
  trackingNumber?: string;
  carrier?: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  expiryDate: string;
  isActive: boolean;
  usageCount: number;
}

export interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  mobileImageUrl?: string;
  targetUrl: string;
  displayOrder: number;
  isActive: boolean;
  showTextOverlay?: boolean;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  adminResponse?: string;
}

export interface StoreSettings {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  upiVpa: string;
  upiName: string;
  qrImageUrl?: string;
  customLogoUrl?: string;
  gpayNumber: string;
  phonepeNumber: string;
  paytmNumber: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankAccountHolder?: string;
  whatsappApiEnabled: boolean;
  whatsappBusinessNumber: string;
  whatsappApiKey?: string;
  whatsappPhoneNumberId?: string;
  shippingFee: number;
  freeShippingThreshold: number;
  codFee: number;
  deliveryNotice: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  details: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'New' | 'Read' | 'Responded';
}
