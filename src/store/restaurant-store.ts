"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, CustomerPaymentMethod, MenuItem, Order, PaymentTiming, TableSession } from "@/lib/types";

const GST_RATE = 0.05;
export const MANDATORY_WATER_ITEM_ID = "table-water-bottle";

export const mandatoryWaterItem: MenuItem = {
  id: MANDATORY_WATER_ITEM_ID,
  image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80",
  name: "Table Water Bottle",
  description: "Complimentary first water bottle served by the waiter. Increase quantity if you need more.",
  category: "drinks",
  type: "veg",
  spicyLevel: 0,
  price: 0,
  preparationTime: 1,
  availability: true,
  available: true,
  quantityAvailable: 999,
  lowStockThreshold: 20,
  rating: 5,
  ingredients: ["Packaged drinking water"],
};

interface RestaurantState {
  session?: TableSession;
  favorites: string[];
  cart: CartItem[];
  currentOrder?: Order;
  demoOrderVisible: boolean;
  setSession: (session: TableSession) => void;
  toggleFavorite: (itemId: string) => void;
  addToCart: (item: MenuItem, notes?: string[], customNote?: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  clearCurrentOrder: () => void;
  placeOrder: (payload: {
    customerName: string;
    transactionId?: string;
    screenshotUrl?: string;
    paymentTiming?: PaymentTiming;
    paymentMethod?: CustomerPaymentMethod;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  }) => Order;
  updateOrderStatus: (status: Order["status"]) => void;
}

function totals(cart: CartItem[]) {
  const billableCart = ensureMandatoryWater(cart);
  const subtotal = billableCart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const gst = Math.round(subtotal * GST_RATE);
  const serviceCharge = Math.round(subtotal * 0.05);
  const discount = 0;
  return { subtotal, gst, serviceCharge, discount, grandTotal: subtotal + gst + serviceCharge - discount };
}

function ensureMandatoryWater(cart: CartItem[]) {
  const existing = cart.find((entry) => entry.item.id === MANDATORY_WATER_ITEM_ID);
  if (existing) {
    return cart.map((entry) =>
      entry.item.id === MANDATORY_WATER_ITEM_ID
        ? { ...entry, item: mandatoryWaterItem, quantity: Math.max(1, entry.quantity), notes: ["First bottle served by waiter"] }
        : entry,
    );
  }
  return [
    {
      item: mandatoryWaterItem,
      quantity: 1,
      notes: ["First bottle served by waiter"],
    },
    ...cart,
  ];
}

export const useRestaurantStore = create<RestaurantState>()(
  persist(
    (set, get) => ({
      favorites: [],
      cart: [ensureMandatoryWater([])[0]],
      demoOrderVisible: true,
      setSession: (session) => set({ session }),
      toggleFavorite: (itemId) =>
        set((state) => ({
          favorites: state.favorites.includes(itemId)
            ? state.favorites.filter((id) => id !== itemId)
            : [...state.favorites, itemId],
        })),
      addToCart: (item, notes = [], customNote) =>
        set((state) => {
          const currentCart = ensureMandatoryWater(state.cart);
          const existing = currentCart.find((entry) => entry.item.id === item.id);
          if (existing) {
            return {
              cart: currentCart.map((entry) =>
                entry.item.id === item.id
                  ? { ...entry, quantity: entry.quantity + 1, notes: item.id === MANDATORY_WATER_ITEM_ID ? entry.notes : notes, customNote }
                  : entry,
              ),
            };
          }
          return { cart: ensureMandatoryWater([...currentCart, { item, quantity: 1, notes, customNote }]) };
        }),
      updateQuantity: (itemId, quantity) =>
        set((state) => ({
          cart: ensureMandatoryWater(state.cart)
            .map((entry) => (entry.item.id === itemId ? { ...entry, quantity: itemId === MANDATORY_WATER_ITEM_ID ? Math.max(1, quantity) : quantity } : entry))
            .filter((entry) => entry.quantity > 0),
        })),
      removeFromCart: (itemId) =>
        set((state) => ({
          cart: itemId === MANDATORY_WATER_ITEM_ID ? ensureMandatoryWater(state.cart) : ensureMandatoryWater(state.cart.filter((entry) => entry.item.id !== itemId)),
        })),
      clearCart: () => set({ cart: ensureMandatoryWater([]) }),
      clearCurrentOrder: () => set({ currentOrder: undefined, demoOrderVisible: false }),
      placeOrder: ({
        customerName,
        transactionId,
        screenshotUrl,
        paymentTiming = "PREPAY",
        paymentMethod = "UPI_NOW",
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      }) => {
        const state = get();
        const orderCart = ensureMandatoryWater(state.cart);
        const total = totals(orderCart);
        const currentOrder = state.currentOrder;
        const sessionId = state.session?.sessionId;
        let previousBatch = 0;
        if (currentOrder && currentOrder.sessionId === sessionId) {
          previousBatch = currentOrder.batchNumber ?? 1;
        }
        const order: Order = {
          id: `UP-${Math.floor(1000 + Math.random() * 9000)}`,
          tableId: state.session?.tableId ?? "TBL-01",
          sessionId: state.session?.sessionId ?? "demo-session",
          customerName: customerName || "Guest Customer",
          items: orderCart.map((entry, index) => ({
            ...entry,
            lineId: `line_${Date.now()}_${index}`,
            status: "Pending",
          })),
          batchNumber: previousBatch + 1,
          queueNumber: Math.floor(10 + Math.random() * 80),
          priority: "Normal",
          kitchenColumn: "New Orders",
          ...total,
          paymentStatus: paymentTiming === "PREPAY" && paymentMethod === "RAZORPAY_NOW" ? "Verified" : paymentTiming === "PREPAY" ? "Verifying" : "Pending",
          paymentTiming,
          paymentMethod,
          paymentHistory:
            paymentTiming === "PREPAY"
              ? [{
                  id: `PAY-${Date.now()}`,
                  status: paymentMethod === "RAZORPAY_NOW" ? "Verified" : "Verifying",
                  amount: total.grandTotal,
                  remarks: paymentMethod === "RAZORPAY_NOW" ? "Customer prepaid online with Razorpay." : "Customer prepaid by UPI and submitted payment.",
                  transactionId,
                  createdAt: new Date().toISOString(),
                }]
              : [{ id: `PAY-${Date.now()}`, status: "Pending", amount: total.grandTotal, remarks: paymentMethod === "CASH_AT_END" ? "Customer chose cash payment at the end." : "Customer chose UPI payment at the end.", createdAt: new Date().toISOString() }],
          status: paymentTiming === "PREPAY" && paymentMethod === "RAZORPAY_NOW" ? "Order Accepted" : paymentTiming === "PREPAY" ? "Payment Verifying" : "Order Accepted",
          transactionId,
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature,
          screenshotUrl,
          estimatedMinutes: 15,
          createdAt: new Date().toISOString(),
        };
        set({ currentOrder: order, cart: ensureMandatoryWater([]), demoOrderVisible: true });
        return order;
      },
      updateOrderStatus: (status) =>
        set((state) => ({
          currentOrder: state.currentOrder
            ? {
                ...state.currentOrder,
                status,
                paymentStatus: status === "Order Accepted" ? "Verified" : state.currentOrder.paymentStatus,
              }
            : undefined,
        })),
    }),
    { name: "urban-platter-state" },
  ),
);

export function selectCartTotals(cart: CartItem[]) {
  return totals(cart);
}

export function selectCartWithMandatoryWater(cart: CartItem[]) {
  return ensureMandatoryWater(cart);
}
