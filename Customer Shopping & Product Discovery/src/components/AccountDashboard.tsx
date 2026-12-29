import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Crown,
  Eye,
  Gift,
  Heart,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  TicketPercent,
  Trash2,
  Truck,
  UserRound,
  X,
} from 'lucide-react'
import { shopProducts } from '../data/shopProducts'
import { getDefaultAddressId, getSavedAddresses, saveDefaultAddressId, saveSavedAddresses, type SavedAddress } from '../data/addresses'
import { getRewardsState, getAvailableCoupons, generateBirthdayOffer, bogoOffers } from '../data/promotions'
import { getGiftCards, getGiftCardRedemptions } from '../data/giftCards'
import { getMockOrders, updateMockOrderStatus, addOrderNotification, getOrderNotifications, markNotificationRead, markAllNotificationsRead, type MockOrder } from '../data/orders'
import type { MockCustomer } from '../data/auth'
import './AccountDashboard.css'

const formatPrice = (value: number) => `₹${value.toLocaleString('en-IN')}`
const emptyAddress: SavedAddress = { id: '', house: '', street: '', city: '', state: '', pincode: '', landmark: '' }
const accountLoadedAt = Date.now()

const sections = ['Overview', 'My Orders', 'My Wishlist', 'My Profile', 'My Addresses', 'Rewards & Offers', 'Recently Viewed', 'My Gift Cards', 'Notifications'] as const
export type AccountSection = (typeof sections)[number]

type AccountProfile = MockCustomer & { dob: string }

function getSavedProfile(customer: MockCustomer): AccountProfile {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('baggrabs-profile') ?? 'null')
    if (saved && typeof saved === 'object') {
      const profile = saved as Partial<AccountProfile>
      return {
        name: typeof profile.name === 'string' ? profile.name : customer.name,
        email: typeof profile.email === 'string' ? profile.email : customer.email,
        mobile: typeof profile.mobile === 'string' ? profile.mobile : customer.mobile,
        dob: typeof profile.dob === 'string' ? profile.dob : localStorage.getItem('baggrabs-date-of-birth') ?? '',
      }
    }
  } catch (error) {
    console.error('Could not read the saved customer profile.', error)
  }
  return { ...customer, dob: localStorage.getItem('baggrabs-date-of-birth') ?? '' }
}

function getRecentlyViewed() {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('baggrabs-recently-viewed') ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved.map((id) => shopProducts.find((product) => product.id === id))
      .filter((product): product is (typeof shopProducts)[number] => Boolean(product))
  } catch (error) {
    console.error('Could not read recently viewed products.', error)
    return []
  }
}

export default function AccountDashboard({
  customer,
  wishlist,
  onNavigate,
  onLogout,
  onToggleWishlist,
  onAddToCart,
  onCustomerUpdate,
}: {
  customer: MockCustomer
  wishlist: number[]
  onNavigate: (path: string) => void
  onLogout: () => void
  onToggleWishlist: (id: number) => void
  onAddToCart: (productId: number, quantity?: number, size?: string, colour?: string) => boolean | void
  onCustomerUpdate: (customer: MockCustomer) => void
}) {
  const [active, setActive] = useState<AccountSection>('Overview')
  const [profile, setProfile] = useState<AccountProfile>(() => getSavedProfile(customer))
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [mockOrders, setMockOrders] = useState(getMockOrders)
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null)
  const [savedAddresses, setSavedAddresses] = useState(getSavedAddresses)
  const [defaultAddressId, setDefaultAddressId] = useState(() => {
    const savedDefault = getDefaultAddressId()
    return savedAddresses.some((address) => address.id === savedDefault) ? savedDefault : ''
  })
  const [addressForm, setAddressForm] = useState<SavedAddress>(emptyAddress)
  const [editingAddressId, setEditingAddressId] = useState('')
  const [addressError, setAddressError] = useState('')
  const [addressMessage, setAddressMessage] = useState('')
  const [orderNotifications, setOrderNotifications] = useState(getOrderNotifications)

  const rewards = getRewardsState()
  const coupons = getAvailableCoupons()
  const activeCoupons = useMemo(() => coupons.filter((coupon) =>
    coupon.used < coupon.usageLimit && new Date(coupon.expiry).getTime() >= accountLoadedAt,
  ), [coupons])
  const giftCards = getGiftCards()
  const recentlyViewed = getRecentlyViewed()
  const wishlistProducts = shopProducts.filter((product) => wishlist.includes(product.id))
  const birthdayOffer = useMemo(
    () => profile.dob ? generateBirthdayOffer(profile.dob) : null,
    [profile.dob],
  )
  const hasSavedOrders = localStorage.getItem('baggrabs-orders') !== null

  const saveProfile = () => {
    setProfileError('')
    if (!profile.name.trim()) {
      setProfileError('Enter your full name.')
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(profile.email.trim())) {
      setProfileError('Enter a valid email address.')
      return
    }
    const mobileDigits = profile.mobile.replace(/\D/g, '')
    if (!/^(?:\d{10}|91\d{10})$/.test(mobileDigits)) {
      setProfileError('Enter a valid 10-digit mobile number, with or without the +91 country code.')
      return
    }
    try {
      const updatedProfile = { ...profile, name: profile.name.trim(), email: profile.email.trim(), mobile: profile.mobile.trim() }
      localStorage.setItem('baggrabs-date-of-birth', updatedProfile.dob)
      localStorage.setItem('baggrabs-profile', JSON.stringify(updatedProfile))
      onCustomerUpdate({ name: updatedProfile.name, email: updatedProfile.email, mobile: updatedProfile.mobile })
      setProfile(updatedProfile)
      setProfileSaved(true)
      window.setTimeout(() => setProfileSaved(false), 1800)
    } catch (error) {
      console.error('Could not save customer profile changes.', error)
      setProfileError('Your changes could not be saved on this device. Please try again.')
    }
  }

  const cancelAccountOrder = (orderId: string) => {
    updateMockOrderStatus(orderId, 'Cancelled')
    addOrderNotification({ id: `note-${orderId}-cancelled`, title: 'Order cancelled', text: `${orderId} was cancelled successfully.`, time: 'Just now', unread: true })
    setMockOrders(getMockOrders())
    setOrderNotifications(getOrderNotifications())
  }

  const reorder = (order: MockOrder) => {
    order.items.forEach((item) => {
      const product = shopProducts.find((entry) => entry.id === item.productId)
      if (product) onAddToCart(product.id, item.quantity, item.size, item.colour)
    })
  }

  const trackOrder = (orderId: string) => {
    localStorage.setItem('baggrabs-track-order-id', orderId)
    onNavigate('/track-order')
  }

  const beginAddressEdit = (address: SavedAddress) => {
    setEditingAddressId(address.id)
    setAddressForm(address)
    setAddressError('')
    setAddressMessage('')
  }

  const saveAddress = () => {
    setAddressError('')
    setAddressMessage('')
    if (!addressForm.house.trim() || !addressForm.street.trim() || !addressForm.city.trim() || !addressForm.state.trim()) {
      setAddressError('Complete the house, street, city and state fields.')
      return
    }
    if (!/^\d{6}$/.test(addressForm.pincode.trim())) {
      setAddressError('Enter a valid 6-digit PIN code.')
      return
    }

    const address = {
      ...addressForm,
      id: editingAddressId || `address-${Date.now()}`,
      house: addressForm.house.trim(),
      street: addressForm.street.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      pincode: addressForm.pincode.trim(),
      landmark: addressForm.landmark.trim(),
    }
    const nextAddresses = editingAddressId
      ? savedAddresses.map((item) => item.id === editingAddressId ? address : item)
      : [...savedAddresses, address]

    if (!saveSavedAddresses(nextAddresses)) {
      setAddressError('Your address could not be saved on this device. Please try again.')
      return
    }
    setSavedAddresses(nextAddresses)
    let defaultSaveFailed = false
    if (!defaultAddressId) {
      if (saveDefaultAddressId(address.id)) setDefaultAddressId(address.id)
      else {
        defaultSaveFailed = true
        setAddressError('The address was saved, but its default selection could not be saved.')
      }
    }
    setAddressForm(emptyAddress)
    setEditingAddressId('')
    setAddressMessage(defaultSaveFailed ? 'Address saved. Set it as default when browser storage is available.' : editingAddressId ? 'Address updated.' : 'Address added.')
  }

  const removeAddress = (id: string) => {
    const nextAddresses = savedAddresses.filter((address) => address.id !== id)
    if (!saveSavedAddresses(nextAddresses)) {
      setAddressError('The address could not be removed from this device.')
      return
    }
    setSavedAddresses(nextAddresses)
    if (defaultAddressId === id) {
      const nextDefaultId = nextAddresses[0]?.id ?? ''
      if (saveDefaultAddressId(nextDefaultId)) setDefaultAddressId(nextDefaultId)
      else setAddressError('The address was removed, but its default selection could not be updated.')
    }
    if (editingAddressId === id) {
      setEditingAddressId('')
      setAddressForm(emptyAddress)
    }
    setAddressMessage('Address removed.')
    if (defaultAddressId !== id) setAddressError('')
  }

  const makeDefaultAddress = (id: string) => {
    if (!saveDefaultAddressId(id)) {
      setAddressError('The default address could not be saved on this device.')
      return
    }
    setDefaultAddressId(id)
    setAddressMessage('Default delivery address updated.')
    setAddressError('')
  }

  const selectSection = (section: AccountSection) => setActive(section)

  return (
    <div className="account-dashboard">
      <aside className="account-sidebar">
        <div className="account-member">
          <div>{profile.name.trim().charAt(0).toUpperCase() || <UserRound />}</div>
          <strong>{profile.name}</strong>
          <span>{rewards.level}</span>
        </div>
        <nav aria-label="Customer account">
          {sections.map((section) => (
            <button key={section} className={active === section ? 'active' : ''} aria-current={active === section ? 'page' : undefined} onClick={() => selectSection(section)}>
              {section === 'Overview' && <UserRound />}
              {section === 'My Orders' && <Package />}
              {section === 'My Wishlist' && <Heart />}
              {section === 'Recently Viewed' && <Eye />}
              {section === 'Rewards & Offers' && <Crown />}
              {section === 'My Gift Cards' && <Gift />}
              {section === 'My Profile' && <Settings />}
              {section === 'My Addresses' && <MapPin />}
              {section === 'Notifications' && <Bell />}
              <span>{section}</span>
              {section === 'Notifications' && orderNotifications.filter((item) => item.unread).length > 0 && <small>{orderNotifications.filter((item) => item.unread).length}</small>}
            </button>
          ))}
        </nav>
        <button className="account-logout" onClick={onLogout}><LogOut /> Log Out</button>
      </aside>

      <main className="account-content">
        <div className="account-mobile-select">
          <label htmlFor="account-section-select">Your account</label>
          <select id="account-section-select" value={active} onChange={(event) => selectSection(event.target.value as AccountSection)}>
            {sections.map((section) => <option key={section}>{section}</option>)}
          </select>
          <button onClick={onLogout}><LogOut size={15} /> Log Out</button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={active} className="account-section-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            {active === 'Overview' && (
              <>
                <div className="account-welcome">
                  <div><p>MEMBER OVERVIEW</p><h1>Welcome back, <em>{profile.name.split(' ')[0]}.</em></h1><span>Explore your BAGGRABS wardrobe and member benefits.</span></div>
                  <button onClick={() => onNavigate('/shop')}>Continue Shopping <ArrowRight size={15} /></button>
                </div>
                <div className="account-stat-grid">
                  <button onClick={() => setActive('My Orders')}><Package /><span>Total Orders</span><strong>{mockOrders.length}</strong></button>
                  <button onClick={() => setActive('My Wishlist')}><Heart /><span>Wishlist Items</span><strong>{wishlist.length}</strong></button>
                  <button onClick={() => setActive('Rewards & Offers')}><Crown /><span>Reward Points</span><strong>{rewards.points.toLocaleString('en-IN')}</strong></button>
                  <button onClick={() => setActive('Rewards & Offers')}><TicketPercent /><span>Active Coupons</span><strong>{activeCoupons.length}</strong></button>
                </div>
                {!hasSavedOrders && <p className="account-demo-note">Order history shown here is sample data for this local demo. Orders created in this browser will appear here.</p>}
                <div className="account-overview-grid">
                  <section>
                    <div className="account-section-heading"><h2>Recent Orders</h2><button onClick={() => setActive('My Orders')}>View All</button></div>
                    {mockOrders.length ? mockOrders.slice(0, 3).map((order) => (
                      <article className="account-order-mini" key={order.id}>
                        <div>{order.items.slice(0, 2).map((item) => { const product = shopProducts.find((entry) => entry.id === item.productId); return product ? <img key={item.key} src={product.image} alt={product.name} /> : null })}</div>
                        <span><strong>{order.id}</strong><small>{order.date} · {order.deliveryStatus}</small></span><b>{formatPrice(order.amount)}</b>
                      </article>
                    )) : <p className="account-inline-empty">No orders have been placed from this account yet.</p>}
                  </section>
                  <section>
                    <div className="account-section-heading"><h2>Recent Activity</h2><button onClick={() => setActive('Notifications')}>View Updates</button></div>
                    {orderNotifications.slice(0, 3).map((item) => <div className="account-activity" key={item.id}><Activity /><span><strong>{item.title}</strong><small>{item.text}</small></span></div>)}
                    <div className="account-benefit"><TicketPercent /><span><strong>{activeCoupons.length} active offers</strong><small>Available in your local demo account</small></span></div>
                  </section>
                </div>
              </>
            )}

            {active === 'My Orders' && (
              <>
                <div className="account-page-heading"><p>MY ORDERS</p><h1>Order <em>history</em></h1><span>Orders saved in this browser, including local demo order records.</span></div>
                {!hasSavedOrders && <p className="account-demo-note">The orders below are sample records supplied by the existing local demo.</p>}
                <div className="account-orders">
                  {mockOrders.length ? mockOrders.map((order) => (
                    <article key={order.id}>
                      <div className="account-order-top">
                        <div><span>ORDER</span><strong>{order.id}</strong></div>
                        <div><span>PLACED</span><strong>{order.date}</strong></div>
                        <div><span>STATUS</span><strong className="account-status">{order.deliveryStatus}</strong></div>
                        <b>{formatPrice(order.amount)}</b>
                      </div>
                      <div className="account-order-products">{order.items.map((item) => { const product = shopProducts.find((entry) => entry.id === item.productId); return product ? <div key={item.key}><img src={product.image} alt={product.name} /><span><strong>{product.name}</strong><small>Qty {item.quantity} · {item.size} · {item.colour}</small></span></div> : null })}</div>
                      <div className="account-order-actions">
                        <span>{order.paymentStatus} · {order.deliveryStatus}</span>
                        <button onClick={() => reorder(order)}><RotateCcw size={14} /> Reorder</button>
                        <button disabled={!['Processing', 'Packed', 'Order Confirmed', 'Order Placed'].includes(order.deliveryStatus)} onClick={() => cancelAccountOrder(order.id)}>Cancel</button>
                        <button onClick={() => setSelectedOrder(order)}>View Details</button>
                        <button onClick={() => trackOrder(order.id)}><Truck size={14} /> Track Order</button>
                      </div>
                    </article>
                  )) : <div className="account-empty"><Package /><h2>No orders yet.</h2><button onClick={() => onNavigate('/shop')}>Discover Collections</button></div>}
                </div>
              </>
            )}

            {active === 'My Wishlist' && (
              <>
                <div className="account-page-heading"><p>MY WISHLIST</p><h1>Saved <em>pieces</em></h1></div>
                {wishlistProducts.length ? <div className="account-product-grid">{wishlistProducts.map((product) => (
                  <article key={product.id}>
                    <div><button className="account-product-open" onClick={() => onNavigate(`/product/${product.id}`)} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} /></button><button className="account-remove-product" onClick={() => onToggleWishlist(product.id)} aria-label={`Remove ${product.name} from wishlist`}><Trash2 size={15} /></button></div>
                    <p>{product.category}</p><h3>{product.name}</h3><strong>{formatPrice(product.price)}</strong>
                    <span className={`account-availability ${product.inStock ? 'available' : 'unavailable'}`}>{product.inStock ? 'Available' : 'Currently unavailable'}</span>
                    <button disabled={!product.inStock} onClick={() => { onAddToCart(product.id, 1, product.sizes[0] ?? 'Free Size', product.colour); onToggleWishlist(product.id) }}><ShoppingBag size={14} /> Move to Cart</button>
                  </article>
                ))}</div> : <div className="account-empty"><Heart /><h2>Your wishlist is waiting.</h2><button onClick={() => onNavigate('/shop')}>Discover Collections</button></div>}
              </>
            )}

            {active === 'Recently Viewed' && (
              <>
                <div className="account-page-heading"><p>RECENTLY VIEWED</p><h1>Continue <em>exploring</em></h1></div>
                {recentlyViewed.length ? <div className="account-product-grid">{recentlyViewed.map((product) => (
                  <article key={product.id}>
                    <div><button className="account-product-open" onClick={() => onNavigate(`/product/${product.id}`)} aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} /></button><button className="account-remove-product" onClick={() => onToggleWishlist(product.id)} aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Add'} ${product.name} ${wishlist.includes(product.id) ? 'from' : 'to'} wishlist`}><Heart size={15} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /></button></div>
                    <p>{product.category}</p><h3>{product.name}</h3><strong>{formatPrice(product.price)}</strong>
                    <span className={`account-availability ${product.inStock ? 'available' : 'unavailable'}`}>{product.inStock ? 'Available' : 'Currently unavailable'}</span>
                    <button disabled={!product.inStock} onClick={() => onAddToCart(product.id, 1, product.sizes[0] ?? 'Free Size', product.colour)}><ShoppingBag size={14} /> Add to Bag</button>
                  </article>
                ))}</div> : <div className="account-empty"><Eye /><h2>No recent visits yet.</h2><button onClick={() => onNavigate('/shop')}>Continue Shopping</button></div>}
              </>
            )}

            {active === 'Rewards & Offers' && (
              <>
                <div className="account-page-heading"><p>REWARDS & OFFERS</p><h1>Royal <em>Rewards</em></h1><span>Rewards and promotions are stored locally for this frontend demo.</span></div>
                <div className="account-rewards-hero">
                  <div><Crown /><p>AVAILABLE BALANCE</p><strong>{rewards.points.toLocaleString('en-IN')}</strong><span>Reward points</span></div>
                  <div><p>{rewards.level}</p><span>1 point for every ₹100 spent</span><button onClick={() => onNavigate('/rewards')}>Explore Rewards <ArrowRight size={14} /></button></div>
                </div>
                <section className="account-offers"><div className="account-section-heading"><h2>Available Coupons</h2><span>{activeCoupons.length} active</span></div>
                  {activeCoupons.length ? <div className="account-coupon-grid">{activeCoupons.map((coupon) => <article key={coupon.code}><TicketPercent /><strong>{coupon.code}</strong><span>{coupon.type === 'percentage' ? `${coupon.value}% off` : `${formatPrice(coupon.value)} off`} · Minimum spend {formatPrice(coupon.minimum)}</span><small>Valid through {coupon.expiry}</small></article>)}</div> : <p className="account-inline-empty">No active coupons are available right now.</p>}
                </section>
                {birthdayOffer?.eligible && <div className="account-birthday-offer"><CalendarDays /><span><strong>Your birthday offer: {birthdayOffer.code}</strong><small>Valid until {birthdayOffer.expiry}. This is a local demo offer.</small></span></div>}
                <section className="account-offers"><div className="account-section-heading"><h2>Collection Offers</h2><button onClick={() => onNavigate('/bogo')}>Explore Offers</button></div>{bogoOffers.map((offer) => <article className="account-offer-row" key={offer.id}><Gift /><span><strong>{offer.title}</strong><small>{offer.description}</small></span><ChevronRight /></article>)}</section>
                <section className="account-offers"><div className="account-section-heading"><h2>Rewards History</h2><span>{rewards.transactions.length} records</span></div><div className="account-reward-history">{rewards.transactions.length ? rewards.transactions.map((transaction) => <div key={transaction.id}><span className={transaction.type}>{transaction.points > 0 ? '+' : ''}{transaction.points}</span><div><strong>{transaction.description}</strong><small>{transaction.date}</small></div></div>) : <p className="account-inline-empty">No rewards activity yet.</p>}</div></section>
              </>
            )}

            {active === 'My Gift Cards' && (
              <>
                <div className="account-page-heading"><p>MY GIFT CARDS</p><h1>Digital <em>Gift Cards</em></h1></div>
                {giftCards.length ? <div className="account-gift-grid">{giftCards.map((card) => <article key={card.code}><div><span>BAGGRABS</span><small>{card.design}</small></div><strong>{formatPrice(card.balance)}</strong><p>Original {formatPrice(card.amount)}</p><code>{card.code}</code><small>{card.status}</small><div className="account-gift-history">{getGiftCardRedemptions(card.code).map((record) => <span key={record.redeemedAt}>{formatPrice(record.amount)} redeemed · Balance {formatPrice(record.remainingBalance)}</span>)}</div></article>)}</div> : <div className="account-empty"><Gift /><h2>No gift cards saved here yet.</h2><button onClick={() => onNavigate('/gift-card')}>Explore Gift Cards</button></div>}
              </>
            )}

            {active === 'My Profile' && (
              <>
                <div className="account-page-heading"><p>MY PROFILE</p><h1>Personal <em>details</em></h1></div>
                <div className="account-profile">
                  <div className="account-avatar"><div>{profile.name.trim().charAt(0).toUpperCase() || <UserRound />}</div><span>Account profile</span></div>
                  <div className="account-profile-form">
                    <label>Full name<input autoComplete="name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
                    <label>Email<input type="email" autoComplete="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} /></label>
                    <label>Mobile number<input type="tel" inputMode="numeric" autoComplete="tel" value={profile.mobile} onChange={(event) => setProfile({ ...profile, mobile: event.target.value })} /></label>
                    <label>Date of birth<input type="date" value={profile.dob} onChange={(event) => setProfile({ ...profile, dob: event.target.value })} /></label>
                    {profileError && <p className="account-form-error" role="alert">{profileError}</p>}
                    <button onClick={saveProfile}>{profileSaved ? <><Check size={15} /> Saved</> : 'Save Changes'}</button>
                  </div>
                </div>
                <div className="account-profile-note"><Settings /><span><strong>Password changes are not available in this demo.</strong><small>There is no connected authentication service, so credentials cannot be changed here.</small></span></div>
                <button className="account-style-preferences" onClick={() => onNavigate('/style-quiz')}>Update Fashion Preferences <ArrowRight size={15} /></button>
              </>
            )}

            {active === 'My Addresses' && (
              <>
                <div className="account-page-heading"><p>MY ADDRESSES</p><h1>Delivery <em>book</em></h1><span>Saved addresses stay in this browser and can be selected as your checkout default.</span></div>
                <div className="account-address-layout">
                  <section className="account-address-list">
                    {savedAddresses.length ? savedAddresses.map((address) => <article className={address.id === defaultAddressId ? 'default' : ''} key={address.id}>
                      <div className="account-address-title"><MapPin /><span><strong>{address.house}</strong>{address.id === defaultAddressId && <small>Default delivery address</small>}</span></div>
                      <p>{address.street}<br />{address.city}, {address.state} {address.pincode}{address.landmark ? <><br />Near {address.landmark}</> : null}</p>
                      <div className="account-address-actions">
                        {address.id !== defaultAddressId && <button onClick={() => makeDefaultAddress(address.id)}>Set as default</button>}
                        <button onClick={() => beginAddressEdit(address)}><Pencil size={14} /> Edit</button>
                        <button className="danger" onClick={() => removeAddress(address.id)}><Trash2 size={14} /> Remove</button>
                      </div>
                    </article>) : <div className="account-empty"><MapPin /><h2>No saved addresses.</h2><p>Add an address here to select it in checkout later.</p></div>}
                  </section>
                  <section className="account-address-editor">
                    <div className="account-section-heading"><h2>{editingAddressId ? 'Edit Address' : 'Add an Address'}</h2>{editingAddressId && <button onClick={() => { setEditingAddressId(''); setAddressForm(emptyAddress); setAddressError('') }}>Cancel Edit</button>}</div>
                    <div className="account-address-form">
                      <label>House / Flat<input autoComplete="address-line1" value={addressForm.house} onChange={(event) => setAddressForm({ ...addressForm, house: event.target.value })} /></label>
                      <label>Street / Area<input autoComplete="address-line2" value={addressForm.street} onChange={(event) => setAddressForm({ ...addressForm, street: event.target.value })} /></label>
                      <label>City<input autoComplete="address-level2" value={addressForm.city} onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })} /></label>
                      <label>State<input autoComplete="address-level1" value={addressForm.state} onChange={(event) => setAddressForm({ ...addressForm, state: event.target.value })} /></label>
                      <label>PIN code<input inputMode="numeric" autoComplete="postal-code" maxLength={6} value={addressForm.pincode} onChange={(event) => setAddressForm({ ...addressForm, pincode: event.target.value })} /></label>
                      <label>Landmark <span>(optional)</span><input value={addressForm.landmark} onChange={(event) => setAddressForm({ ...addressForm, landmark: event.target.value })} /></label>
                      {addressError && <p className="account-form-error" role="alert">{addressError}</p>}
                      {addressMessage && <p className="account-form-success" role="status">{addressMessage}</p>}
                      <button onClick={saveAddress}>{editingAddressId ? <><Check size={15} /> Save Address</> : <><Plus size={15} /> Add Address</>}</button>
                    </div>
                  </section>
                </div>
              </>
            )}

            {active === 'Notifications' && (
              <>
                <div className="account-page-heading account-notification-heading"><div><p>NOTIFICATIONS</p><h1>Member <em>updates</em></h1></div><button onClick={() => { markAllNotificationsRead(); setOrderNotifications(getOrderNotifications()) }}>Mark All Read</button></div>
                <div className="account-notifications">{orderNotifications.length ? orderNotifications.map((notification) => <article key={notification.id} className={notification.unread ? 'unread' : ''}><button onClick={() => { markNotificationRead(notification.id); setOrderNotifications(getOrderNotifications()) }}><Bell /><div><strong>{notification.title}</strong><span>{notification.text}</span></div><small>{notification.time}</small></button></article>) : <div className="account-empty"><Bell /><h2>No new updates.</h2></div>}</div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {selectedOrder && <motion.div className="account-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedOrder(null)}>
          <motion.section className="account-order-modal" role="dialog" aria-modal="true" aria-labelledby="account-order-title" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} onClick={(event) => event.stopPropagation()}>
            <button className="account-modal-close" onClick={() => setSelectedOrder(null)} aria-label="Close order details"><X /></button>
            <p>ORDER DETAILS</p><h2 id="account-order-title">{selectedOrder.id}</h2>
            <div className="account-modal-summary"><span>{selectedOrder.date}</span><strong>{formatPrice(selectedOrder.amount)}</strong><span>{selectedOrder.deliveryStatus}</span></div>
            {selectedOrder.items.map((item) => { const product = shopProducts.find((entry) => entry.id === item.productId); return product ? <div className="account-modal-product" key={item.key}><img src={product.image} alt={product.name} /><span><strong>{product.name}</strong><small>{item.quantity} × {item.size} · {item.colour}</small></span><b>{formatPrice(product.price * item.quantity)}</b></div> : null })}
            <div className="account-modal-address"><MapPin /><span>{selectedOrder.address}</span></div>
            <button className="account-modal-track" onClick={() => { setSelectedOrder(null); trackOrder(selectedOrder.id) }}><Truck size={15} /> Track Order</button>
          </motion.section>
        </motion.div>}
      </AnimatePresence>
    </div>
  )
}
