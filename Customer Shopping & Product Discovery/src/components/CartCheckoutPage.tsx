import { useMemo, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Gift,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react'
import { findProduct, type CartItem, type OrderGiftWrap } from '../data/cart'
import { getDefaultAddressId, getSavedAddresses, saveSavedAddresses, type SavedAddress } from '../data/addresses'
import { getGiftCardByCode, validateAndRedeem } from '../data/giftCards'
import {
  calculateBogoDiscount,
  earnPurchasePoints,
  getRewardsState,
  mockCoupons,
  redeemRewardPoints,
  rewardRules,
  validatePromotionCoupon,
} from '../data/promotions'
import { createMockOrder } from '../data/orders'

const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`
const savedCartKey = 'baggrabs-saved-for-later'

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return Array.isArray(saved) ? saved as T : fallback
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error)
    return fallback
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error)
  }
}

function getCouponResult(code: string, amount: number, items: CartItem[]) {
  const collections = items.map((item) => findProduct(item.productId).category)
  return validatePromotionCoupon(code, amount, collections)
}

type CartProps = {
  cartItems: CartItem[]
  onUpdateCart: (items: CartItem[]) => void
  onRemoveCartItem: (item: CartItem) => void
  onToggleWishlist: (id: number) => void
  onContinueShopping: () => void
  onProceedCheckout: () => void
  onNotify: (tone: 'success' | 'error', message: string) => void
}

export function CartPage({
  cartItems,
  onUpdateCart,
  onRemoveCartItem,
  onToggleWishlist,
  onContinueShopping,
  onProceedCheckout,
  onNotify,
}: CartProps) {
  const [savedForLater, setSavedForLater] = useState<CartItem[]>(() => readStorage(savedCartKey, []))
  const [couponInput, setCouponInput] = useState('')
  const [couponCode, setCouponCode] = useState(() => localStorage.getItem('baggrabs-coupon') ?? '')
  const [couponMessage, setCouponMessage] = useState('')

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + findProduct(item.productId).price * item.quantity + (item.gift?.wrappingCharge ?? 0) * item.quantity, 0),
    [cartItems],
  )
  const bogoDiscount = calculateBogoDiscount(cartItems.map(({ productId, quantity }) => ({ productId, quantity })))
  const couponResult = couponCode ? getCouponResult(couponCode, subtotal - bogoDiscount, cartItems) : null
  const couponDiscount = couponResult?.success ? couponResult.discount : 0
  const shipping = subtotal >= 2999 || subtotal === 0 ? 0 : 149
  const total = Math.max(0, subtotal - bogoDiscount - couponDiscount + shipping)
  const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0)

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase()
    const result = getCouponResult(code, subtotal - bogoDiscount, cartItems)
    setCouponMessage(result.message)
    onNotify(result.success ? 'success' : 'error', result.success ? 'Coupon Applied Successfully!' : result.message)
    if (!result.success) return
    setCouponCode(code)
    localStorage.setItem('baggrabs-coupon', code)
    setCouponInput('')
  }

  const removeCoupon = () => {
    setCouponCode('')
    localStorage.removeItem('baggrabs-coupon')
    setCouponMessage('Coupon removed.')
    onNotify('success', 'Coupon removed.')
  }

  const updateQuantity = (key: string, quantity: number) => {
    onUpdateCart(cartItems.map((item) => item.key === key ? { ...item, quantity: Math.max(1, quantity) } : item))
  }

  const moveToWishlist = (item: CartItem) => {
    onToggleWishlist(item.productId)
    onUpdateCart(cartItems.filter((cartItem) => cartItem.key !== item.key))
  }

  const saveForLater = (item: CartItem) => {
    const nextSaved = [...savedForLater.filter((saved) => saved.key !== item.key), item]
    setSavedForLater(nextSaved)
    writeStorage(savedCartKey, nextSaved)
    onUpdateCart(cartItems.filter((cartItem) => cartItem.key !== item.key))
  }

  const restoreSavedItem = (item: CartItem) => {
    const existing = cartItems.find((cartItem) => cartItem.key === item.key)
    onUpdateCart(existing
      ? cartItems.map((cartItem) => cartItem.key === item.key ? { ...cartItem, quantity: cartItem.quantity + item.quantity } : cartItem)
      : [...cartItems, item])
    const nextSaved = savedForLater.filter((saved) => saved.key !== item.key)
    setSavedForLater(nextSaved)
    writeStorage(savedCartKey, nextSaved)
  }

  const removeSavedItem = (key: string) => {
    const nextSaved = savedForLater.filter((item) => item.key !== key)
    setSavedForLater(nextSaved)
    writeStorage(savedCartKey, nextSaved)
  }

  return (
    <div className="cart-page cart-page-luxury">
      {!cartItems.length ? (
        <div className="cart-empty">
          <div className="cart-empty-mark"><ShoppingIcon /></div>
          <p>YOUR BAG</p>
          <h1>Your bag is <em>waiting.</em></h1>
          <span>Discover pieces that feel beautifully yours.</span>
          <button className="cart-primary-button" onClick={onContinueShopping}>Continue Shopping <ArrowRight size={16} /></button>
        </div>
      ) : (
        <>
          <div className="cart-page-heading">
            <div><p>YOUR EDIT</p><h1>Shopping <em>Bag</em></h1></div>
            <span>{itemCount} {itemCount === 1 ? 'piece' : 'pieces'}</span>
          </div>
          <div className="cart-layout">
            <section className="cart-items" aria-label="Items in your shopping bag">
              <AnimatePresence initial={false}>
                {cartItems.map((item) => {
                  const product = findProduct(item.productId)
                  return (
                    <motion.article
                      className="cart-item"
                      key={item.key}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.22 }}
                    >
                      <button className="cart-item-image" onClick={onContinueShopping} aria-label={`Continue shopping for ${product.name}`}>
                        <img src={product.image} alt={product.name} />
                      </button>
                      <div className="cart-item-details">
                        <p>{item.gift ? 'GIFT ORDER' : product.category}</p>
                        {item.gift && <div className="gift-cart-badge">Gift for {item.gift.recipientName || 'Recipient'} · {item.gift.wrapping}</div>}
                        <h2>{product.name}</h2>
                        <div className="cart-item-options">
                          <span>Colour: <strong>{item.colour}</strong></span>
                          <span>Size: <strong>{item.size}</strong></span>
                        </div>
                        {item.gift?.message && <p className="gift-message-preview">“{item.gift.message}”</p>}
                        <div className="cart-item-price">
                          <strong>{formatPrice(product.price * item.quantity + (item.gift?.wrappingCharge ?? 0) * item.quantity)}</strong>
                          {product.oldPrice > product.price && <s>{formatPrice(product.oldPrice * item.quantity)}</s>}
                        </div>
                        <div className="cart-item-actions">
                          <div className="cart-quantity" aria-label={`Quantity ${item.quantity}`}>
                            <button aria-label={`Decrease ${product.name} quantity`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.key, item.quantity - 1)}><Minus size={14} /></button>
                            <strong aria-live="polite">{item.quantity}</strong>
                            <button aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(item.key, item.quantity + 1)}><Plus size={14} /></button>
                          </div>
                          <button onClick={() => saveForLater(item)}><Heart size={14} /> Save for Later</button>
                          <button onClick={() => moveToWishlist(item)}><Heart size={14} /> Move to Wishlist</button>
                          <button className="remove-cart" onClick={() => onRemoveCartItem(item)}><Trash2 size={14} /> Remove</button>
                        </div>
                      </div>
                    </motion.article>
                  )
                })}
              </AnimatePresence>
            </section>

            <aside className="cart-summary">
              <p>ORDER SUMMARY</p><h2>Your Selection</h2>
              <div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              {bogoDiscount > 0 && <div className="summary-line discount"><span>Automatic offer saving</span><strong>-{formatPrice(bogoDiscount)}</strong></div>}
              {couponDiscount > 0 && <div className="summary-line discount"><span>Coupon saving</span><strong>-{formatPrice(couponDiscount)}</strong></div>}
              <div className="summary-line"><span>Delivery</span><strong>{shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</strong></div>
              <div className="summary-total"><span>Payable Amount</span><motion.strong key={total} initial={{ opacity: 0.45, y: 4 }} animate={{ opacity: 1, y: 0 }}>{formatPrice(total)}</motion.strong></div>

              <div className="coupon-box">
                <label htmlFor="coupon"><Tag size={14} /> Apply a coupon</label>
                <div><input id="coupon" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applyCoupon() } }} placeholder="Enter code" /><button type="button" onClick={applyCoupon}>Apply</button></div>
                {couponCode && couponDiscount > 0 && <div className="applied-coupon"><span>{couponCode}</span><button type="button" onClick={removeCoupon}>Remove</button></div>}
                {(couponMessage || (couponCode && !couponResult?.success && couponResult?.message)) && <p className={couponMessage.includes('successfully') || couponMessage.includes('removed') ? 'success' : ''} role="status">{couponMessage || couponResult?.message}</p>}
              </div>
              <div className="coupon-hint"><strong>Offers to explore</strong>{mockCoupons.map((coupon) => <span key={coupon.code}>{coupon.code} · {coupon.type === 'percentage' ? `${coupon.value}% off` : `${formatPrice(coupon.value)} off`}</span>)}</div>
              <button className="checkout-button" onClick={onProceedCheckout}>Proceed to Checkout <ArrowRight size={17} /></button>
              <button className="continue-shopping" onClick={onContinueShopping}>Continue Shopping</button>
              <div className="cart-assurance"><span><ShieldCheck size={15} /> Simulated secure checkout</span><span><Truck size={15} /> Delivery options at checkout</span></div>
            </aside>
          </div>
        </>
      )}

      <AnimatePresence>
        {savedForLater.length > 0 && (
          <motion.section className="saved-for-later" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-label="Saved for later">
            <div className="saved-for-later-heading"><p>KEPT FOR ANOTHER TIME</p><h2>Saved for <em>Later</em></h2></div>
            {savedForLater.map((item) => {
              const product = findProduct(item.productId)
              return (
                <article className="saved-for-later-item" key={item.key}>
                  <img src={product.image} alt={product.name} />
                  <div><strong>{product.name}</strong><span>{item.colour} · {item.size} · Qty {item.quantity}</span><b>{formatPrice(product.price)}</b></div>
                  <button onClick={() => restoreSavedItem(item)}>Move to Bag</button>
                  <button aria-label={`Remove ${product.name} from saved items`} onClick={() => removeSavedItem(item.key)}><Trash2 size={15} /></button>
                </article>
              )
            })}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}

export type CheckoutConfirmation = {
  orderId: string
  paymentMethod: string
  address: string
  amount: number
  amountDue?: number
  giftCardAmount?: number
  products: CartItem[]
  giftWrap?: OrderGiftWrap
}

type CheckoutProps = {
  cartItems: CartItem[]
  onComplete: (confirmation: CheckoutConfirmation) => void
  onContinueShopping: () => void
  customer?: { name: string; email: string; mobile: string } | null
  onNotify: (tone: 'success' | 'error', message: string) => void
}

const emptyAddress: SavedAddress = { id: '', house: '', street: '', city: '', state: '', pincode: '', landmark: '' }

export function CheckoutPage({ cartItems, onComplete, onContinueShopping, customer, onNotify }: CheckoutProps) {
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(getSavedAddresses)
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const defaultId = getDefaultAddressId()
    return savedAddresses.some((address) => address.id === defaultId) ? defaultId : ''
  })
  const [couponInput, setCouponInput] = useState(() => localStorage.getItem('baggrabs-coupon') ?? '')
  const [couponCode, setCouponCode] = useState(() => localStorage.getItem('baggrabs-coupon') ?? '')
  const [couponMessage, setCouponMessage] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState<'Standard' | 'Express'>('Standard')
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash on Delivery'>('UPI')
  const [upiApp, setUpiApp] = useState('Google Pay')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [saveAddress, setSaveAddress] = useState(false)
  const [form, setForm] = useState({
    name: customer?.name ?? '',
    email: customer?.email ?? '',
    mobile: customer?.mobile.replace(/\D/g, '').slice(-10) ?? '',
    ...(savedAddresses.find((address) => address.id === getDefaultAddressId()) ?? emptyAddress),
  })
  const [giftWrapEnabled, setGiftWrapEnabled] = useState(false)
  const [giftWrapping, setGiftWrapping] = useState<OrderGiftWrap['wrapping']>('Classic Emerald')
  const [giftMessage, setGiftMessage] = useState('')
  const [giftCardCode, setGiftCardCode] = useState('')
  const [giftCardMessage, setGiftCardMessage] = useState('')
  const [giftCardAvailableBalance, setGiftCardAvailableBalance] = useState(0)
  const [appliedGiftCardCode, setAppliedGiftCardCode] = useState('')
  const [rewardDeduction, setRewardDeduction] = useState(0)
  const [rewardMessage, setRewardMessage] = useState('')

  const subtotal = cartItems.reduce((sum, item) => sum + findProduct(item.productId).price * item.quantity + (item.gift?.wrappingCharge ?? 0) * item.quantity, 0)
  const bogoDiscount = calculateBogoDiscount(cartItems.map(({ productId, quantity }) => ({ productId, quantity })))
  const couponResult = couponCode ? getCouponResult(couponCode, subtotal - bogoDiscount, cartItems) : null
  const discount = couponResult?.success ? couponResult.discount : 0
  const shipping = deliveryMethod === 'Express' ? 299 : subtotal >= 2999 ? 0 : 149
  const wrappingCharge = giftWrapEnabled ? giftWrapping === 'Celebration Floral' ? 450 : 350 : 0
  const giftWrap = giftWrapEnabled ? { wrapping: giftWrapping, message: giftMessage.trim(), charge: wrappingCharge } : undefined
  const totalBeforeRewards = Math.max(0, subtotal - discount - bogoDiscount + shipping + wrappingCharge)
  const payableBeforeGiftCard = Math.max(0, totalBeforeRewards - rewardDeduction)
  const giftCardDeduction = appliedGiftCardCode ? Math.min(giftCardAvailableBalance, payableBeforeGiftCard) : 0
  const giftCardBalance = Math.max(0, giftCardAvailableBalance - giftCardDeduction)
  const total = Math.max(0, payableBeforeGiftCard - giftCardDeduction)
  const rewardPoints = getRewardsState().points

  const update = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (['house', 'street', 'city', 'state', 'pincode', 'landmark'].includes(field)) setSelectedAddressId('')
  }

  const applyAddress = (address: SavedAddress) => {
    setSelectedAddressId(address.id)
    setForm((current) => ({ ...current, ...address }))
    setErrors((current) => ({ ...current, house: '', street: '', city: '', state: '', pincode: '' }))
  }

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase()
    const result = getCouponResult(code, subtotal - bogoDiscount, cartItems)
    setCouponMessage(result.message)
    onNotify(result.success ? 'success' : 'error', result.success ? 'Coupon Applied Successfully!' : result.message)
    if (!result.success) return
    setCouponCode(code)
    setCouponInput(code)
    localStorage.setItem('baggrabs-coupon', code)
  }

  const removeCoupon = () => {
    setCouponCode('')
    setCouponInput('')
    setCouponMessage('Coupon removed.')
    localStorage.removeItem('baggrabs-coupon')
    onNotify('success', 'Coupon removed.')
  }

  const applyGiftCard = () => {
    const normalizedCode = giftCardCode.trim().toUpperCase()
    if (!normalizedCode) {
      setGiftCardMessage('Enter a gift card code.')
      return
    }
    if (appliedGiftCardCode === normalizedCode) {
      setGiftCardMessage('This gift card is already applied to this checkout.')
      return
    }
    const card = getGiftCardByCode(normalizedCode)
    if (!card) {
      setGiftCardMessage('This gift card code is invalid.')
      return
    }
    if (card.expiresAt && new Date(card.expiresAt).getTime() < Date.now()) {
      setGiftCardMessage('This gift card has expired.')
      return
    }
    if (card.balance <= 0 || card.status === 'Fully Redeemed') {
      setGiftCardMessage('This gift card has a zero balance.')
      return
    }
    if (totalBeforeRewards <= 0) {
      setGiftCardMessage('There is no payable amount to redeem.')
      return
    }
    const deduction = Math.min(card.balance, Math.max(0, totalBeforeRewards - rewardDeduction))
    if (deduction > 0) {
      setAppliedGiftCardCode(normalizedCode)
      setGiftCardMessage(`Gift card ready to use. Remaining balance after order: ${formatPrice(card.balance - deduction)}.`)
      setGiftCardAvailableBalance(card.balance)
    }
  }

  const applyRewardPoints = () => {
    if (rewardDeduction > 0) return
    const points = Math.min(500, rewardPoints)
    if (points < rewardRules.minimumRedemptionPoints) {
      setRewardMessage('You do not have enough redeemable points.')
      return
    }
    const value = Math.floor(points / rewardRules.pointsPerRupeeRedeemed)
    setRewardDeduction(Math.min(value, totalBeforeRewards))
    setRewardMessage(`${points} points will be redeemed when you place the order.`)
  }

  const placeOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cartItems.length || submitting) return
    const nextErrors: Record<string, string> = {}
    if (!form.name.trim()) nextErrors.name = 'Full name is required.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!/^\d{10}$/.test(form.mobile)) nextErrors.mobile = 'Enter a valid 10-digit mobile number.'
    if (!form.house.trim()) nextErrors.house = 'House or flat number is required.'
    if (!form.street.trim()) nextErrors.street = 'Street address is required.'
    if (!form.city.trim()) nextErrors.city = 'City is required.'
    if (!form.state.trim()) nextErrors.state = 'State is required.'
    if (!/^\d{6}$/.test(form.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    if (saveAddress) {
      const { house, street, city, state, pincode, landmark } = form
      const duplicate = savedAddresses.find((address) => address.house === house && address.street === street && address.pincode === pincode)
      if (!duplicate) {
        const nextAddresses = [...savedAddresses, { id: `address-${Date.now()}`, house, street, city, state, pincode, landmark }]
        if (saveSavedAddresses(nextAddresses)) setSavedAddresses(nextAddresses)
        else onNotify('error', 'Your address could not be saved on this device.')
      }
    }

    setSubmitting(true)
    window.setTimeout(() => {
      const orderId = `BG${new Date().getFullYear()}${String(Date.now()).slice(-7)}`
      const address = `${form.house}, ${form.street}, ${form.city}, ${form.state} ${form.pincode}${form.landmark ? `, Near ${form.landmark}` : ''}`
      let redeemedGiftCard = 0
      if (appliedGiftCardCode) {
        const redemption = validateAndRedeem(appliedGiftCardCode, orderId, Math.max(0, totalBeforeRewards - rewardDeduction))
        if (!redemption.success) {
          setGiftCardMessage(redemption.message)
          setSubmitting(false)
          return
        }
        redeemedGiftCard = redemption.deducted
      }
      if (rewardDeduction > 0) {
        const redemption = redeemRewardPoints(Math.min(500, getRewardsState().points))
        if (!redemption.success) {
          setRewardMessage(redemption.message)
          setSubmitting(false)
          return
        }
      }
      const orderTotal = Math.max(0, totalBeforeRewards - rewardDeduction)
      const finalAmount = Math.max(0, orderTotal - redeemedGiftCard)
      const confirmedPaymentMethod = paymentMethod === 'UPI' ? `UPI · ${upiApp} (demo)` : 'Cash on Delivery (COD)'
      const orderPaymentMethod = redeemedGiftCard > 0
        ? finalAmount === 0 ? 'Digital Gift Card (demo)' : `${confirmedPaymentMethod} + Digital Gift Card`
        : confirmedPaymentMethod
      const confirmation: CheckoutConfirmation = { orderId, paymentMethod: orderPaymentMethod, address, amount: orderTotal, amountDue: finalAmount, giftCardAmount: redeemedGiftCard, products: cartItems, giftWrap }
      earnPurchasePoints(finalAmount)
      createMockOrder({ orderId, amount: orderTotal, amountDue: finalAmount, giftCardAmount: redeemedGiftCard, paymentMethod: orderPaymentMethod, address, items: cartItems, giftWrap })
      onComplete(confirmation)
      setSubmitting(false)
    }, 450)
  }

  if (!cartItems.length) {
    return <div className="cart-empty"><p>CHECKOUT</p><h1>Your bag is <em>empty.</em></h1><button className="cart-primary-button" onClick={onContinueShopping}>Continue Shopping <ArrowRight size={16} /></button></div>
  }

  return (
    <div className="checkout-page checkout-page-luxury">
      <div className="checkout-heading">
        <p>SECURE CHECKOUT · FRONTEND DEMO</p><h1>Complete Your <em>Order</em></h1>
        <div className="checkout-progress" aria-label="Checkout progress"><span className="active">01&nbsp; Information</span><ChevronRight size={13} /><span className="active">02&nbsp; Delivery & Payment</span><ChevronRight size={13} /><span>03&nbsp; Confirmation</span></div>
      </div>
      <form className="checkout-layout" onSubmit={placeOrder} noValidate>
        <div className="checkout-form">
          <section>
            <div className="checkout-section-heading"><span>01</span><h2>Customer Information</h2></div>
            <div className="form-grid">
              <Field label="Full name" value={form.name} error={errors.name} onChange={(value) => update('name', value)} placeholder="Full name" autoComplete="name" />
              <Field label="Email address" value={form.email} error={errors.email} onChange={(value) => update('email', value)} placeholder="name@example.com" type="email" autoComplete="email" />
              <Field label="Mobile number" value={form.mobile} error={errors.mobile} onChange={(value) => update('mobile', value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" inputMode="numeric" autoComplete="tel" />
            </div>
          </section>

          <section>
            <div className="checkout-section-heading"><span>02</span><h2>Delivery Address</h2></div>
            {savedAddresses.length > 0 && <div className="saved-addresses" role="group" aria-label="Saved delivery addresses"><p>Choose a saved address</p>{savedAddresses.map((address) => <button type="button" key={address.id} className={selectedAddressId === address.id ? 'active' : ''} aria-pressed={selectedAddressId === address.id} onClick={() => applyAddress(address)}><strong>{address.house}, {address.street}</strong><span>{address.city}, {address.state} {address.pincode}</span></button>)}</div>}
            <div className="form-grid">
              <Field label="House / Flat number" value={form.house} error={errors.house} onChange={(value) => update('house', value)} placeholder="House or flat number" autoComplete="address-line1" />
              <Field label="Street / Area" value={form.street} error={errors.street} onChange={(value) => update('street', value)} placeholder="Street and area" autoComplete="address-line2" />
              <Field label="City" value={form.city} error={errors.city} onChange={(value) => update('city', value)} placeholder="City" autoComplete="address-level2" />
              <Field label="State" value={form.state} error={errors.state} onChange={(value) => update('state', value)} placeholder="State" autoComplete="address-level1" />
              <Field label="Pincode" value={form.pincode} error={errors.pincode} onChange={(value) => update('pincode', value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit pincode" inputMode="numeric" autoComplete="postal-code" />
              <Field label="Landmark (optional)" value={form.landmark} onChange={(value) => update('landmark', value)} placeholder="Nearby landmark" />
            </div>
            <label className="save-address"><input type="checkbox" checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} /> Save this address for future orders on this device</label>
          </section>

          <section>
            <div className="checkout-section-heading"><span>03</span><h2>Delivery Method</h2></div>
            <div className="delivery-options">
              <button type="button" className={deliveryMethod === 'Standard' ? 'active' : ''} aria-pressed={deliveryMethod === 'Standard'} onClick={() => setDeliveryMethod('Standard')}><span><strong>Standard Delivery</strong><small>Estimated 4–6 working days</small></span><strong>{subtotal >= 2999 ? 'Complimentary' : '₹149'}</strong></button>
              <button type="button" className={deliveryMethod === 'Express' ? 'active' : ''} aria-pressed={deliveryMethod === 'Express'} onClick={() => setDeliveryMethod('Express')}><span><strong>Express Delivery</strong><small>Estimated 1–2 working days</small></span><strong>₹299</strong></button>
            </div>
            <p className="checkout-demo-note">Delivery choices are illustrative; live availability and timing are not connected.</p>
          </section>

          <section>
            <div className="checkout-section-heading"><span>04</span><h2>A Thoughtful Gift</h2></div>
            <label className="gift-wrap-toggle"><input type="checkbox" checked={giftWrapEnabled} onChange={(event) => setGiftWrapEnabled(event.target.checked)} /><span><Gift size={18} /><strong>Add gift wrapping</strong><small>Optional packaging is added to this order total.</small></span></label>
            {giftWrapEnabled && <div className="gift-wrap-options">
              {(['Classic Emerald', 'Antique Gold', 'Celebration Floral'] as const).map((wrapping) => <button type="button" key={wrapping} className={giftWrapping === wrapping ? 'active' : ''} aria-pressed={giftWrapping === wrapping} onClick={() => setGiftWrapping(wrapping)}><span>{wrapping}</span><strong>{wrapping === 'Celebration Floral' ? '₹450' : '₹350'}</strong>{giftWrapping === wrapping && <Check size={15} />}</button>)}
              <label className="gift-message-field">Gift message (optional)<textarea value={giftMessage} maxLength={180} onChange={(event) => setGiftMessage(event.target.value)} placeholder="Add a personal note for the recipient" /><small>{giftMessage.length}/180</small></label>
            </div>}
          </section>

          <section>
            <div className="checkout-section-heading"><span>05</span><h2>Payment Method</h2></div>
            <div className="payment-options" role="radiogroup" aria-label="Payment method">
              {(['UPI', 'Cash on Delivery'] as const).map((method) => <button type="button" role="radio" key={method} className={paymentMethod === method ? 'active' : ''} aria-checked={paymentMethod === method} onClick={() => setPaymentMethod(method)}><span>{method === 'Cash on Delivery' ? 'Cash on Delivery (COD)' : method}</span>{paymentMethod === method && <Check size={15} />}</button>)}
            </div>
            {paymentMethod === 'UPI'
              ? <div className="upi-app-picker" role="radiogroup" aria-label="UPI app">
                <span>Choose a UPI app</span>
                <div>{['Google Pay', 'PhonePe', 'Paytm'].map((app) => <button type="button" role="radio" key={app} aria-checked={upiApp === app} className={upiApp === app ? 'active' : ''} onClick={() => setUpiApp(app)}>{app}{upiApp === app && <Check size={13} />}</button>)}</div>
                <p className="simulated-payment"><ShieldCheck size={15} /> UPI selection is a frontend demo. No payment gateway is connected and no payment will be processed.</p>
              </div>
              : <p className="cod-payment-note"><Truck size={15} /> Cash on Delivery selected. Pay the delivery agent when your order arrives; this demo does not collect payment.</p>}
          </section>
        </div>

        <aside className="checkout-summary">
          <p>ORDER SUMMARY</p><h2>{cartItems.length} {cartItems.length === 1 ? 'Piece' : 'Pieces'}</h2>
          <div className="checkout-products">{cartItems.map((item) => {
            const product = findProduct(item.productId)
            return <div className="checkout-product" key={item.key}><img src={product.image} alt={product.name} /><div><strong>{item.gift ? `Gift · ${product.name}` : product.name}</strong><span>{item.colour} · {item.size} · Qty {item.quantity}{item.gift ? ` · ${item.gift.wrapping}` : ''}</span></div><b>{formatPrice(product.price * item.quantity + (item.gift?.wrappingCharge ?? 0) * item.quantity)}</b></div>
          })}</div>

          <div className="checkout-coupon">
            <label htmlFor="checkout-coupon">Coupon or offer</label>
            <div><input id="checkout-coupon" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder="Enter coupon code" /><button type="button" onClick={applyCoupon}>Apply</button></div>
            {couponCode && discount > 0 && <p className="checkout-applied-coupon">{couponCode} applied <button type="button" onClick={removeCoupon}>Remove</button></p>}
            {(couponMessage || (couponCode && !couponResult?.success && couponResult?.message)) && <p role="status" className={couponMessage.includes('successfully') || couponMessage.includes('applied') ? 'success' : ''}>{couponMessage || couponResult?.message}</p>}
            <details><summary>Eligible offers</summary>{mockCoupons.map((coupon) => <p key={coupon.code}><strong>{coupon.code}</strong> · {coupon.type === 'percentage' ? `${coupon.value}% off` : `${formatPrice(coupon.value)} off`} · Min. {formatPrice(coupon.minimum)}</p>)}</details>
          </div>

          <div className="checkout-rewards"><label>Royal Rewards</label><div><span>{rewardPoints.toLocaleString('en-IN')} points available</span><button type="button" disabled={rewardDeduction > 0 || rewardPoints < 500} onClick={applyRewardPoints}>{rewardDeduction > 0 ? 'Applied' : 'Redeem 500'}</button></div>{rewardMessage && <p role="status">{rewardMessage}</p>}</div>
          <div className="checkout-gift-card"><label htmlFor="checkout-gift-card">Digital gift card</label><div><input id="checkout-gift-card" value={giftCardCode} onChange={(event) => setGiftCardCode(event.target.value.toUpperCase())} placeholder="Enter gift card code" /><button type="button" onClick={applyGiftCard}>Apply</button></div>{giftCardMessage && <p role="status">{giftCardMessage}</p>}{giftCardDeduction > 0 && <div className="gift-card-balance"><span>Gift card saving: <strong>-{formatPrice(giftCardDeduction)}</strong></span><small>{appliedGiftCardCode} · Remaining balance: {formatPrice(giftCardBalance)}</small></div>}</div>

          <div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          {bogoDiscount > 0 && <div className="summary-line discount"><span>Automatic offer</span><strong>-{formatPrice(bogoDiscount)}</strong></div>}
          {discount > 0 && <div className="summary-line discount"><span>Coupon saving</span><strong>-{formatPrice(discount)}</strong></div>}
          {rewardDeduction > 0 && <div className="summary-line discount"><span>Reward points</span><strong>-{formatPrice(rewardDeduction)}</strong></div>}
          <div className="summary-line"><span>Delivery</span><strong>{shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</strong></div>
          {wrappingCharge > 0 && <div className="summary-line"><span>Gift wrapping</span><strong>{formatPrice(wrappingCharge)}</strong></div>}
          {giftCardDeduction > 0 && <div className="summary-line discount"><span>Gift card</span><strong>-{formatPrice(giftCardDeduction)}</strong></div>}
          <div className="summary-total"><span>Final Amount</span><motion.strong key={total} initial={{ opacity: 0.45, y: 4 }} animate={{ opacity: 1, y: 0 }}>{formatPrice(total)}</motion.strong></div>
          <button className="place-order-button" type="submit" disabled={submitting}>{submitting ? 'Confirming Order…' : 'Place Simulated Order'} {!submitting && <ArrowRight size={17} />}</button>
          <p className="checkout-terms-note">Placing an order records a local demo order only. Payment is not collected.</p>
        </aside>
      </form>
    </div>
  )
}

function Field({
  label,
  value,
  error,
  onChange,
  placeholder,
  type = 'text',
  inputMode,
  autoComplete,
}: {
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  placeholder: string
  type?: string
  inputMode?: 'numeric'
  autoComplete?: string
}) {
  const id = `checkout-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return (
    <label className="checkout-field" htmlFor={id}>
      <span>{label}</span>
      <input id={id} type={type} inputMode={inputMode} autoComplete={autoComplete} value={value} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {error && <small id={`${id}-error`} role="alert">{error}</small>}
    </label>
  )
}

function ShoppingIcon() {
  return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 16h24l-2 24H14z" /><path d="M18 18V12a6 6 0 0112 0v6" /></svg>
}
