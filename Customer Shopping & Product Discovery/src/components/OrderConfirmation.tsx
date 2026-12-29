import { Check, ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { findProduct, type CartItem, type OrderGiftWrap } from '../data/cart'

const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`

export type ConfirmationProps = {
  orderId: string
  paymentMethod: string
  address: string
  amount: number
  amountDue?: number
  giftCardAmount?: number
  products: CartItem[]
  giftWrap?: OrderGiftWrap
  onContinueShopping: () => void
}

export default function OrderConfirmation({ orderId, paymentMethod, address, amount, amountDue, giftCardAmount, products, giftWrap, onContinueShopping }: ConfirmationProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div className="confirmation-page" initial={{ opacity: prefersReducedMotion ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}>
      <div className="confirmation-decoration" />
      <motion.div className="confirmation-card" initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: prefersReducedMotion ? 0 : 0.08 }}>
        <motion.div className="confirmation-mark" initial={prefersReducedMotion ? false : { scale: 0 }} animate={{ scale: 1 }} transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 16, delay: 0.2 }}><Check size={28}/></motion.div>
        <p>ORDER CONFIRMED</p>
        <h1>Thank you for your <em>purchase.</em></h1>
        <span className="order-id">Order ID: {orderId}</span>
        <p className="confirmation-demo-note">Local demo order only — no payment was collected.</p>
        <div className="confirmation-grid">
          <div><span>Payment Method</span><strong>{paymentMethod}</strong></div>
          <div><span>Order Total</span><strong>{formatPrice(amount)}</strong></div>
          <div className="confirmation-address"><span>Delivery Address</span><strong>{address}</strong></div>
        </div>
        {giftCardAmount ? <div className="confirmation-payment-breakdown">
          <div><span>Digital gift card applied</span><strong>−{formatPrice(giftCardAmount)}</strong></div>
          <div><span>Amount due</span><strong>{formatPrice(amountDue ?? amount - giftCardAmount)}</strong></div>
        </div> : null}
        {giftWrap && <div className="confirmation-gift-wrap"><strong>Gift wrapping · {giftWrap.wrapping}</strong>{giftWrap.message && <span>“{giftWrap.message}”</span>}<small>Gift wrap charge: {formatPrice(giftWrap.charge)}</small></div>}
        <div className="confirmation-products">{products.map((item) => { const product = findProduct(item.productId); const itemTotal = product.price * item.quantity + (item.gift?.wrappingCharge ?? 0) * item.quantity; return <div key={item.key}><img src={product.image} alt={product.name}/><span><strong>{product.name}</strong><small>{item.colour} · {item.size} · Qty {item.quantity}</small></span><b>{formatPrice(itemTotal)}</b></div> })}</div>
        <button className="cart-primary-button" onClick={onContinueShopping}>Continue Shopping <ArrowRight size={16}/></button>
      </motion.div>
    </motion.div>
  )
}
