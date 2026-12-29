import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, Check, Heart, History, Menu, Search, ShoppingBag, SlidersHorizontal, UserRound, X } from 'lucide-react'
import { BrandMark } from '@baggrabs/ui'
import './CustomerLayout.css'

export type AddToBagDetails = {
  name: string
  image: string
  size: string
  colour: string
  quantity: number
  price: number
}

export type StoreNotification =
  | { id: number; kind: 'added'; product: AddToBagDetails }
  | { id: number; kind: 'status'; tone: 'success' | 'error'; message: string }

export type StoreNotificationInput =
  | { kind: 'added'; product: AddToBagDetails }
  | { kind: 'status'; tone: 'success' | 'error'; message: string }

type Props = {
  path: string
  cartCount: number
  wishlistCount: number
  customerName?: string
  searchQuery: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  onNavigate: (path: string) => void
  onLogout: () => void
  notification: StoreNotification | null
  onDismissNotification: () => void
  children: ReactNode
}

const navigation = [
  { label: 'New Arrivals', path: '/shop' },
  { label: 'Sarees', path: '/category/sarees' },
  { label: 'Salwars', path: '/category/salwars' },
  { label: 'Collections', path: '/shop' },
]

export default function CustomerLayout({
  path,
  cartCount,
  wishlistCount,
  customerName,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onLogout,
  notification,
  onDismissNotification,
  children,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [notificationPaused, setNotificationPaused] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const isHome = path === '/'

  useEffect(() => {
    const closeTransientPanels = () => {
      setMenuOpen(false)
      setSearchOpen(false)
      setProfileOpen(false)
    }
    window.addEventListener('popstate', closeTransientPanels)
    return () => window.removeEventListener('popstate', closeTransientPanels)
  }, [])

  useEffect(() => {
    if (!notification || notificationPaused) return
    const timer = window.setTimeout(onDismissNotification, 4000)
    return () => window.clearTimeout(timer)
  }, [notification, notificationPaused, onDismissNotification])

  useEffect(() => {
    if (!menuOpen && !searchOpen && !profileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      setSearchOpen(false)
      setProfileOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen, searchOpen, profileOpen])

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        setScrollProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0)
      })
    }
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    updateProgress()
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const navigate = (nextPath: string) => {
    setMenuOpen(false)
    setProfileOpen(false)
    onNavigate(nextPath)
  }

  const openFilters = () => {
    setMenuOpen(false)
    if (path !== '/shop') onNavigate('/shop')
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('baggrabs-open-filters')), 100)
  }

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearchOpen(false)
    onSearchSubmit()
  }

  return (
    <div className={`storefront unified-storefront${isHome ? ' home-route' : ''}`}>
      <div className="unified-scroll-progress" aria-hidden="true"><span style={{ transform: `scaleX(${scrollProgress})` }} /></div>
      <div className="announcement">
        Complimentary shipping across India on orders above ₹2,999
        <button onClick={() => navigate('/shop')}>Discover More</button>
      </div>

      <header className={`unified-site-header${isHome ? ' unified-site-header-home' : ''}`}>
        <button className="unified-menu-button" aria-label="Open navigation" aria-expanded={menuOpen} aria-controls="customer-mobile-navigation" onClick={() => setMenuOpen(true)}>
          <Menu size={21} />
        </button>
        <button className="unified-brand-button" aria-label="BAGGRABS home" onClick={() => navigate('/')}>
          <BrandMark />
        </button>
        <nav className="unified-desktop-nav" aria-label="Primary navigation">
          {navigation.map((item) => (
            <button key={item.label} onClick={() => navigate(item.path)}>{item.label}</button>
          ))}
        </nav>
        <div className="unified-header-actions">
          <button className="unified-icon-button" aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen(true)}><Search size={19} /></button>
          <button className="unified-icon-button" aria-label="Recently Viewed" title="Recently Viewed" onClick={() => navigate('/recently-viewed')}><History size={19} /></button>
          <button className="unified-icon-button" aria-label={`Wishlist with ${wishlistCount} items`} onClick={() => navigate('/wishlist')}>
            <Heart size={19} />{wishlistCount > 0 && <span className="unified-count">{wishlistCount}</span>}
          </button>
          <button className="unified-icon-button unified-account-button" aria-label={customerName ? 'Account menu' : 'Sign in'} onClick={() => customerName ? setProfileOpen((open) => !open) : navigate('/login')}>
            {customerName ? <span className="unified-profile-initial">{customerName[0]}</span> : <UserRound size={19} />}
          </button>
          <button className="unified-icon-button" aria-label={`Shopping bag with ${cartCount} items`} onClick={() => navigate('/cart')}>
            <ShoppingBag size={19} /><span className="unified-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {profileOpen && customerName && (
          <motion.div className="unified-profile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <strong>{customerName}</strong>
            <button onClick={() => navigate('/account')}>My Account</button>
            <button onClick={() => navigate('/track-order')}>Track Order</button>
            <button onClick={() => navigate('/rewards')}>Rewards & Offers</button>
            <button onClick={() => navigate('/style-quiz')}>Discover Your Style</button>
            <button onClick={() => { setProfileOpen(false); onLogout() }}>Sign Out</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button className="unified-menu-backdrop" aria-label="Close navigation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} />
            <motion.nav id="customer-mobile-navigation" className="unified-mobile-menu" aria-label="Mobile navigation" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}>
              <button className="unified-menu-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X /></button>
              <BrandMark />
              {[...navigation, { label: 'Salwar Materials', path: '/category/salwar-materials' }, { label: 'Fabrics', path: '/category/fabrics' }].map((item) => (
                <button key={item.label} onClick={() => navigate(item.path)}>{item.label}</button>
              ))}
              <button type="button" onClick={openFilters}><SlidersHorizontal size={16} /> Filters</button>
              <button onClick={() => navigate('/gift-card')}>Digital Gift Cards</button>
              <button onClick={() => navigate(customerName ? '/account' : '/login')}>{customerName ? 'My Account' : 'Sign In'}</button>
              <button onClick={() => navigate('/wishlist')}>Wishlist</button>
              <button onClick={() => navigate('/recently-viewed')}>Recently Viewed</button>
              <button onClick={() => navigate('/customer-reviews')}>Customer Reviews</button>
              <button onClick={() => navigate('/track-order')}>Track an Order</button>
              <button onClick={() => navigate('/about')}>About BAGGRABS</button>
              <button onClick={() => navigate('/contact')}>Contact</button>
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div className="unified-search-overlay" role="dialog" aria-modal="true" aria-label="Search BAGGRABS" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="unified-search-close" aria-label="Close search" onClick={() => setSearchOpen(false)}><X /></button>
            <form onSubmit={submitSearch}>
              <p>What are you looking for?</p>
              <div><Search /><input autoFocus value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search sarees, salwars, fabrics..." /><button type="submit">Search</button></div>
              <span>Trending</span>
              <section>{['Silk Sarees', 'Festive Salwars', 'Designer Fabrics'].map((term) => <button type="button" key={term} onClick={() => { onSearchChange(term); setSearchOpen(false); onSearchSubmit() }}>{term}</button>)}</section>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={path} className="unified-page-transition" initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -5 }} transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}>
          {children}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {notification && <motion.aside
          key={notification.id}
          className={`bag-notification${notification.kind === 'status' ? ` bag-notification-status bag-notification-${notification.tone}` : ''}`}
          role="status"
          aria-live={notification.kind === 'status' && notification.tone === 'error' ? 'assertive' : 'polite'}
          initial={{ opacity: 0, x: prefersReducedMotion ? 0 : 28, y: prefersReducedMotion ? 0 : -5 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: prefersReducedMotion ? 0 : 18 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
          onMouseEnter={() => setNotificationPaused(true)}
          onMouseLeave={() => setNotificationPaused(false)}
          onFocusCapture={() => setNotificationPaused(true)}
          onBlurCapture={(event) => {
            const nextTarget = event.relatedTarget
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setNotificationPaused(false)
          }}
          onTouchStart={() => setNotificationPaused(true)}
          onTouchEnd={() => setNotificationPaused(false)}
        >
          <div className="bag-notification-content">
            <motion.span
              className="bag-notification-icon"
              initial={prefersReducedMotion ? false : { scale: 0.7, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 280, damping: 17 }}
            >
              {notification.kind === 'added'
                ? <Check size={19} />
                : notification.tone === 'error' ? <AlertCircle size={19} /> : <Heart size={18} />}
            </motion.span>
            <div className="bag-notification-copy">
              <h2>{notification.kind === 'added' ? 'Added to Your Bag!' : notification.message}</h2>
              {notification.kind === 'added' && <p>{notification.product.name}</p>}
            </div>
            <button type="button" className="bag-notification-close" aria-label="Close notification" onClick={onDismissNotification}><X size={17} /></button>
          </div>

          {notification.kind === 'added' && <>
            <div className="bag-notification-product">
              <img src={notification.product.image} alt="" />
              <div><span>{notification.product.size} · {notification.product.colour}</span><span>Qty {notification.product.quantity}</span></div>
              <strong>₹{notification.product.price.toLocaleString('en-IN')}</strong>
            </div>
            <div className="bag-notification-actions">
              <button type="button" onClick={() => { onDismissNotification(); navigate('/cart') }}>View My Bag</button>
              <button type="button" onClick={() => navigate('/shop')}>Continue Shopping</button>
            </div>
          </>}
        </motion.aside>}
      </AnimatePresence>

      <footer className="unified-footer">
        <div className="unified-footer-main">
          <section><button className="unified-footer-brand" onClick={() => navigate('/')}><BrandMark inverse /></button><p>Women’s fashion and fabrics for celebrations, everyday elegance and everything between.</p><span>Jaipur, Rajasthan, India</span></section>
          <section><h2>Collections</h2>{['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics'].map((name) => <button key={name} onClick={() => navigate(`/category/${name.toLowerCase().replaceAll(' ', '-')}`)}>{name}</button>)}</section>
          <section><h2>Discover</h2><button onClick={() => navigate('/about')}>Our Story</button><button onClick={() => navigate('/style-quiz')}>Style Quiz</button><button onClick={() => navigate('/gift-card')}>Digital Gift Cards</button><button onClick={() => navigate('/rewards')}>Rewards & Offers</button><button onClick={() => navigate('/customer-reviews')}>Customer Reviews</button></section>
          <section><h2>Customer Care</h2><button onClick={() => navigate('/account')}>My Account</button><button onClick={() => navigate('/recently-viewed')}>Recently Viewed</button><button onClick={() => navigate('/track-order')}>Track an Order</button><button onClick={() => navigate('/contact')}>Contact Us</button></section>
        </div>
        <div className="unified-footer-bottom"><span>© 2026 BAGGRABS. All rights reserved.</span></div>
      </footer>
    </div>
  )
}
