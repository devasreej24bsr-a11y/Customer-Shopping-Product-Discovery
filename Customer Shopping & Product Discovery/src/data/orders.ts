import { findProduct, type CartItem, type OrderGiftWrap } from './cart'

export type MockOrderStatus = 'Order Placed' | 'Order Confirmed' | 'Processing' | 'Packed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled'

export type MockOrder = {
  id: string
  date: string
  amount: number
  amountDue?: number
  giftCardAmount?: number
  paymentMethod: string
  paymentStatus: 'Paid' | 'Pending' | 'Refunded'
  deliveryStatus: MockOrderStatus
  address: string
  items: CartItem[]
  giftWrap?: OrderGiftWrap
  trackingNumber: string
  courier: string
  estimatedDelivery: string
}

export type OrderNotification = {
  id: string
  title: string
  text: string
  time: string
  unread: boolean
}

const ordersKey = 'baggrabs-orders'
const notificationsKey = 'baggrabs-notifications'

const fallbackOrders: MockOrder[] = [
  {
    id: 'BG2026123456', date: '06 Dec 2026', amount: 12990, paymentMethod: 'UPI', paymentStatus: 'Paid', deliveryStatus: 'Delivered', address: '42 Rosewood Avenue, Jaipur, Rajasthan 302001', items: [{ key: '1-default', productId: 1, quantity: 1, size: 'Free Size', colour: 'Emerald' }], trackingNumber: 'BGTRK348291', courier: 'Delhivery', estimatedDelivery: '10 Dec 2026',
  },
  {
    id: 'BG2026129871', date: '28 Nov 2026', amount: 6480, paymentMethod: 'Credit / Debit Card', paymentStatus: 'Paid', deliveryStatus: 'Shipped', address: '18 Palace Road, Jaipur, Rajasthan 302001', items: [{ key: '7-default', productId: 7, quantity: 1, size: 'M', colour: 'Blue' }], trackingNumber: 'BGTRK982173', courier: 'Blue Dart', estimatedDelivery: '12 Dec 2026',
  },
]

export const getMockOrders = (): MockOrder[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(ordersKey) ?? 'null')
    return Array.isArray(stored) ? stored : fallbackOrders
  } catch { return fallbackOrders }
}

export const saveMockOrders = (orders: MockOrder[]) => localStorage.setItem(ordersKey, JSON.stringify(orders))

export const createMockOrder = (input: { orderId: string; amount: number; amountDue?: number; giftCardAmount?: number; paymentMethod: string; address: string; items: CartItem[]; giftWrap?: OrderGiftWrap }): MockOrder => {
  const order: MockOrder = {
    id: input.orderId,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    amount: input.amount,
    amountDue: input.amountDue,
    giftCardAmount: input.giftCardAmount,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'Pending',
    deliveryStatus: 'Order Confirmed',
    address: input.address,
    items: input.items,
    giftWrap: input.giftWrap,
    trackingNumber: `BGTRK${String(Date.now()).slice(-8)}`,
    courier: 'Baggrabs Express',
    estimatedDelivery: new Date(Date.now() + 5 * 86400000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
  }
  saveMockOrders([order, ...getMockOrders()])
  addOrderNotification({ id: `note-${order.id}-placed`, title: 'Order placed successfully', text: `${order.id} has been placed.`, time: 'Just now', unread: true })
  return order
}

export const updateMockOrderStatus = (orderId: string, status: MockOrderStatus) => {
  const orders = getMockOrders().map((order) => order.id === orderId
    ? { ...order, deliveryStatus: status, paymentStatus: status === 'Cancelled' && order.paymentStatus === 'Paid' ? 'Refunded' as const : order.paymentStatus }
    : order)
  saveMockOrders(orders)
}

export const getOrderNotifications = (): OrderNotification[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(notificationsKey) ?? 'null')
    return Array.isArray(stored) ? stored : fallbackNotifications
  } catch { return fallbackNotifications }
}

export const saveOrderNotifications = (notifications: OrderNotification[]) => localStorage.setItem(notificationsKey, JSON.stringify(notifications))

export const addOrderNotification = (notification: OrderNotification) => {
  saveOrderNotifications([notification, ...getOrderNotifications()])
}

export const markNotificationRead = (id: string) => {
  saveOrderNotifications(getOrderNotifications().map((notification) => notification.id === id ? { ...notification, unread: false } : notification))
}

export const markAllNotificationsRead = () => {
  saveOrderNotifications(getOrderNotifications().map((notification) => ({ ...notification, unread: false })))
}

export const getOrderItemDetails = (order: MockOrder) => order.items.map((item) => ({ item, product: findProduct(item.productId) }))

const fallbackNotifications: OrderNotification[] = [
  { id: 'order-shipped', title: 'Order shipped', text: 'BG2026129871 is on the way.', time: '2 hours ago', unread: true },
  { id: 'payment-success', title: 'Payment successful', text: 'Your payment for BG2026123456 was received.', time: 'Yesterday', unread: false },
]
