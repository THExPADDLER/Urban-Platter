export type UserRole = "guest" | "customer" | "waiter" | "kitchen" | "cashier" | "admin";
export type StaffRole = "SUPER_ADMIN" | "ADMIN" | "WAITER" | "KITCHEN" | "CASHIER";
export type FoodType = "veg" | "non-veg";
export type TableStatus = "available" | "occupied" | "preparing-bill" | "cleaning" | "reserved";
export type PaymentStatus =
  | "Pending"
  | "Verifying"
  | "Verified"
  | "Rejected"
  | "Refunded"
  | "Payment Pending"
  | "Payment Verifying"
  | "Payment Accepted"
  | "Payment Rejected";
export type PaymentTiming = "PREPAY" | "PAY_AT_END";
export type CustomerPaymentMethod = "UPI_NOW" | "RAZORPAY_NOW" | "CASH_AT_END" | "UPI_AT_END";
export type ItemStatus = "Pending" | "Preparing" | "Ready" | "Served" | "Cancelled";
export type OrderStatus =
  | "Payment Pending"
  | "Payment Verifying"
  | "Order Accepted"
  | "Preparing"
  | "Ready"
  | "Served"
  | "Cancelled";
export type KitchenColumn = "New Orders" | "Accepted" | "Preparing" | "Ready" | "Served";

export interface TableToken {
  tableId: string;
  secureToken: string;
  sessionExpiry: string;
  isActive: boolean;
}

export interface DiningTable extends TableToken {
  tableNumber: number;
  status: TableStatus;
  qrUrl: string;
  activeOrders?: number;
  currentBill?: number;
  occupiedSince?: string;
}

export interface TableSession {
  sessionId: string;
  tableId: string;
  sessionToken: string;
  deviceFingerprint: string;
  ipAddress: string;
  startedAt: string;
  expiresAt: string;
  isActive: boolean;
  closedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface MenuItem {
  id: string;
  image: string;
  name: string;
  description: string;
  category: string;
  type: FoodType;
  spicyLevel: 0 | 1 | 2 | 3;
  price: number;
  preparationTime: number;
  availability: boolean;
  available?: boolean;
  quantityAvailable?: number;
  lowStockThreshold?: number;
  rating: number;
  ingredients: string[];
  popular?: boolean;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  notes: string[];
  customNote?: string;
  status?: ItemStatus;
}

export interface OrderItem extends CartItem {
  lineId: string;
  status: ItemStatus;
}

export interface OrderBatch {
  batchId: string;
  batchNumber: number;
  orderId: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  gst: number;
  serviceCharge: number;
  discount: number;
  grandTotal: number;
}

export interface PaymentEvent {
  id: string;
  status: PaymentStatus;
  amount: number;
  remarks: string;
  transactionId?: string;
  createdAt: string;
  staffName?: string;
}

export interface Order {
  id: string;
  tableId: string;
  sessionId: string;
  customerName: string;
  items: OrderItem[];
  batchNumber?: number;
  queueNumber?: number;
  priority?: "Normal" | "High" | "Rush";
  kitchenColumn?: KitchenColumn;
  subtotal: number;
  gst: number;
  serviceCharge?: number;
  discount?: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  paymentTiming?: PaymentTiming;
  paymentMethod?: CustomerPaymentMethod;
  paymentHistory?: PaymentEvent[];
  status: OrderStatus;
  transactionId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  screenshotUrl?: string;
  estimatedMinutes: number;
  createdAt: string;
}

export interface TableBill {
  billId: string;
  tableId: string;
  sessionId: string;
  orders: Order[];
  subtotal: number;
  gst: number;
  serviceCharge: number;
  discount: number;
  grandTotal: number;
  paymentMethod: "UPI QR" | "Cash" | "Card";
  generatedAt: string;
}

export interface StaffUser {
  id: string;
  name: string;
  username?: string;
  userId?: string;
  role: StaffRole;
  permissions: string[];
  active: boolean;
  createdAt?: string;
}

export interface RestaurantSettings {
  restaurantName: string;
  logoUrl: string;
  primaryColor: string;
  goldColor: string;
  upiQrUrl: string;
  upiId: string;
  gstPercentage: number;
  serviceChargePercentage: number;
  currency: "INR" | "USD";
  defaultPreparationTime: number;
  openHours: string;
  closeHours: string;
  contactNumber: string;
  address: string;
}

export interface ServiceRequest {
  id: string;
  tableId: string;
  type: "Call Waiter" | "Request Water" | "Request Bill";
  status: "new" | "acknowledged" | "resolved";
  createdAt: string;
}
