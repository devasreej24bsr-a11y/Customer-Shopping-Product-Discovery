import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode, type SyntheticEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import type Lenis from 'lenis'
import {
  ChevronLeft,
  ChevronRight,
  X,
  ArrowUpRight,
  Star,
} from 'lucide-react'
import './App.css'
import './AppLuxury.css'
import ShopPage from './components/ShopPage'
import ProductDetailsPage from './components/ProductDetailsPage'
import { CartPage, CheckoutPage, type CheckoutConfirmation } from './components/CartCheckoutPage'
import OrderConfirmation from './components/OrderConfirmation'
import { getCartCount, getCartItems, saveCartItems, type CartItem } from './data/cart'
import { getMockOrders } from './data/orders'
import { LoginPage, RegisterPage, OTPPage, ForgotPasswordPage, WelcomePage } from './components/AuthPages'
import { clearMockCustomer, getMockCustomer, updateMockCustomer, type MockCustomer } from './data/auth'
import StyleQuizPage from './components/StyleQuizPage'
import GiftCardPage from './components/GiftCardPage'
import RewardsPage from './components/RewardsPage'
import BogoPage from './components/BogoPage'
import AccountDashboard from './components/AccountDashboard'
import TrackOrderPage from './components/TrackOrderPage'
import CustomerLayout, { type AddToBagDetails, type StoreNotification, type StoreNotificationInput } from './components/CustomerLayout'
import SavedProductsPage from './components/SavedProductsPage'
import BrandInfoPage from './components/BrandInfoPage'
import CustomerReviewsPage from './components/CustomerReviewsPage'
import {
  HomeBackToTop,
  HomeBogoBundles,
  HomeCampaignFilm,
  HomeCouponOffers,
  HomeProductRail,
} from './components/HomepageSections'
import { shopProducts, type ShopProduct } from './data/shopProducts'

const heroSlides = [
  {
    eyebrow: 'Saree Celebration',
    title: 'Draped in',
    accent: 'Royalty',
    copy: 'Sarees in silk, zari and luminous festive colour for moments to remember.',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=2400&h=1500&q=88&crop=faces',
    mobileImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&h=1500&q=88&crop=faces',
  },
  {
    eyebrow: 'Salwar Edit',
    title: 'An Ode to',
    accent: 'Modern India',
    copy: 'Contemporary salwars and elegant silhouettes rooted in Indian craft.',
    image: 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=2400&h=1500&q=88&crop=faces',
    mobileImage: 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=1000&h=1500&q=88&crop=faces',
  },
  {
    eyebrow: 'Ethnic Fashion',
    title: 'Made for',
    accent: 'Every Moment',
    copy: 'Discover expressive Indian silhouettes and vibrant designs for every celebration.',
    image: 'https://images.unsplash.com/photo-1759840278381-bf7d5e332050?auto=format&fit=crop&w=2400&h=1500&q=88&crop=faces',
    mobileImage: 'https://images.unsplash.com/photo-1759840278381-bf7d5e332050?auto=format&fit=crop&w=1000&h=1500&q=88&crop=faces',
  },
  {
    eyebrow: 'Premium Fabrics',
    title: 'Colour, Woven',
    accent: 'with Joy',
    copy: 'Discover rich textiles and considered fabrics for the brightest celebrations.',
    image: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=2400&h=1500&q=88',
    mobileImage: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=1000&h=1500&q=88',
  },
]

const categories = [
  { name: 'Sarees', count: '86 styles', image: 'https://images.unsplash.com/photo-1610030468706-9a6dbad49b0a?auto=format&fit=crop&w=900&q=85' },
  { name: 'Salwars', count: '64 styles', image: 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=900&q=85' },
  { name: 'Salwar Materials', count: '52 styles', image: 'https://images.unsplash.com/photo-1758278212585-c050f6ee5742?auto=format&fit=crop&w=900&q=85' },
  { name: 'Fabrics', count: '29 styles', image: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=900&q=85' },
]

const marqueeMessages = [
  'DISCOVER YOUR SIGNATURE STYLE',
  'ELEGANT SAREES • BEAUTIFUL SALWARS',
  'EXPLORE OUR EXCLUSIVE COLLECTIONS',
  'PREMIUM FABRICS • TIMELESS DESIGNS',
  'YOUR STYLE, YOUR STORY',
  'NEW ARRIVALS – EXPLORE NOW',
]

const newArrivalProducts = shopProducts.filter((product) => product.tag === 'New Arrival')
const trendingProducts = [...shopProducts].sort((first, second) => second.popularity - first.popularity)
const fallbackCampaignImage = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=85'

const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`
const authRoutes = ['/login', '/register', '/otp', '/forgot-password', '/welcome']
const lastOrderIdKey = 'baggrabs-last-order-id'

const normalizePath = (path: string) => path === '/gifts' ? '/gift-card' : path
const letterVariants: Variants = {
  hidden: { opacity: 0, y: '85%' },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
}

function MagneticButton({ children, className, onClick }: { children: ReactNode; className: string; onClick: () => void }) {
  const moveMagnet = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.1
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.1
    event.currentTarget.style.setProperty('--magnetic-x', `${x}px`)
    event.currentTarget.style.setProperty('--magnetic-y', `${y}px`)
  }

  const resetMagnet = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.style.setProperty('--magnetic-x', '0px')
    event.currentTarget.style.setProperty('--magnetic-y', '0px')
  }

  return (
    <button type="button" className={`button ${className}`} onClick={onClick} onPointerMove={moveMagnet} onPointerLeave={resetMagnet}>
      {children}
    </button>
  )
}

function handleHomepageImageError(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  if (image.src.includes('photo-1610030469983-98e550d6193c')) {
    console.error('The homepage campaign fallback image failed to load.')
    image.style.display = 'none'
    return
  }
  console.warn('A homepage fashion image failed to load; showing the campaign fallback.', image.src)
  image.parentElement?.querySelector('source')?.removeAttribute('srcset')
  image.src = fallbackCampaignImage
}

function handleProductImageError(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  const fallback = image.dataset.fallbackSrc
  if (fallback && fallback !== image.getAttribute('src') && !image.dataset.fallbackTried) {
    image.dataset.fallbackTried = 'true'
    image.src = fallback
    return
  }
  console.error('A catalogue product image failed to load.', image.src)
  image.style.visibility = 'hidden'
}

const readWishlist = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('baggrabs-wishlist') ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is number => Number.isInteger(id)) : []
  } catch {
    return []
  }
}

const readRecentlyViewed = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('baggrabs-recently-viewed') ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is number => Number.isInteger(id)) : []
  } catch {
    return []
  }
}

function App() {
  const [slide, setSlide] = useState(0)
  const [carouselPaused, setCarouselPaused] = useState(false)
  const [wishlist, setWishlist] = useState<number[]>(readWishlist)
  const [quickView, setQuickView] = useState<ShopProduct | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>(getCartItems)
  const [notification, setNotification] = useState<StoreNotification | null>(null)
  const notificationSequenceRef = useRef(0)
  const pendingCartNotificationRef = useRef<AddToBagDetails | null>(null)
  const [path, setPath] = useState(() => {
    const initialPath = normalizePath(window.location.pathname)
    return initialPath === '/account' && !getMockCustomer() ? '/login' : initialPath
  })
  const [searchQuery, setSearchQuery] = useState(() => localStorage.getItem('baggrabs-search-query') ?? '')
  const cartCount = getCartCount(cartItems)
  const productMatch = path.match(/^\/product\/(\d+)$/)
  const productId = productMatch ? Number(productMatch[1]) : null
  const cartOpen = path === '/cart'
  const checkoutOpen = path === '/checkout'
  const [confirmation, setConfirmation] = useState<CheckoutConfirmation | null>(() => {
    if (normalizePath(window.location.pathname) !== '/confirmation') return null
    const orderId = sessionStorage.getItem(lastOrderIdKey)
    if (!orderId) return null
    const order = getMockOrders().find((item) => item.id === orderId)
    return order
      ? { orderId: order.id, paymentMethod: order.paymentMethod, address: order.address, amount: order.amount, amountDue: order.amountDue, giftCardAmount: order.giftCardAmount, products: order.items, giftWrap: order.giftWrap }
      : null
  })
  const [customer, setCustomer] = useState<MockCustomer | null>(getMockCustomer)
  const authPath = authRoutes.includes(path) ? path : null
  const recentlyViewed = readRecentlyViewed()
  const prefersReducedMotion = useReducedMotion()

  const showNotification = useCallback((content: StoreNotificationInput) => {
    notificationSequenceRef.current += 1
    setNotification({ ...content, id: notificationSequenceRef.current })
  }, [])

  const dismissNotification = useCallback(() => setNotification(null), [])

  useEffect(() => {
    const product = pendingCartNotificationRef.current
    if (!product) return
    pendingCartNotificationRef.current = null
    showNotification({ kind: 'added', product })
  }, [cartItems, showNotification])

  useEffect(() => {
    if (prefersReducedMotion || carouselPaused || path !== '/') return
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % heroSlides.length), 2000)
    return () => window.clearInterval(timer)
  }, [carouselPaused, path, prefersReducedMotion])

  useEffect(() => {
    if (path !== '/' || prefersReducedMotion) return
    let cancelled = false
    let lenis: Lenis | null = null
    import('lenis').then(({ default: LenisConstructor }) => {
      if (cancelled) return
      lenis = new LenisConstructor({ autoRaf: true, lerp: 0.08, wheelMultiplier: 0.85 })
      lenisRef.current = lenis
    }).catch((error: unknown) => {
      console.error('Unable to load homepage smooth scrolling.', error)
    })
    return () => {
      cancelled = true
      lenis?.destroy()
      if (lenisRef.current === lenis) lenisRef.current = null
    }
  }, [path, prefersReducedMotion])

  useEffect(() => {
    if (path !== '/' || prefersReducedMotion) return
    let cancelled = false
    let revertAnimations: (() => void) | undefined
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapModule, scrollTriggerModule]) => {
      if (cancelled) return
      const gsap = gsapModule.default
      gsap.registerPlugin(scrollTriggerModule.ScrollTrigger)
      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-home-reveal]').forEach((element) => {
          gsap.fromTo(element, { autoAlpha: 0, y: 30 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          })
        })
        gsap.utils.toArray<HTMLElement>('[data-home-parallax]').forEach((element) => {
          const image = element.querySelector('img')
          if (!image) return
          gsap.to(image, {
            yPercent: -5,
            ease: 'none',
            scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          })
        })
      }, document.querySelector('.home-editorial') ?? undefined)
      revertAnimations = () => context.revert()
    }).catch((error: unknown) => {
      console.error('Unable to load homepage scroll animations.', error)
    })
    return () => {
      cancelled = true
      revertAnimations?.()
    }
  }, [path, prefersReducedMotion])

  useEffect(() => {
    saveCartItems(cartItems)
  }, [cartItems])

  useEffect(() => {
    localStorage.setItem('baggrabs-wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  useEffect(() => {
    localStorage.setItem('baggrabs-search-query', searchQuery)
  }, [searchQuery])

  useEffect(() => {
    const handlePopState = () => {
      let nextPath = normalizePath(window.location.pathname)
      if (nextPath === '/account' && !getMockCustomer()) {
        if (!sessionStorage.getItem('baggrabs-intended-route')) sessionStorage.setItem('baggrabs-intended-route', '/account')
        nextPath = '/login'
      }
      if (nextPath !== window.location.pathname) window.history.replaceState({}, '', nextPath)
      setPath(nextPath)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (window.location.pathname !== '/account' || customer) return
    if (!sessionStorage.getItem('baggrabs-intended-route')) sessionStorage.setItem('baggrabs-intended-route', '/account')
    window.history.replaceState({}, '', '/login')
  }, [customer])

  useEffect(() => {
    if (window.location.pathname === '/gifts') window.history.replaceState({}, '', '/gift-card')
  }, [])

  const changeSlide = (direction: number) => {
    setSlide((current) => (current + direction + heroSlides.length) % heroSlides.length)
  }

  const handleHeroParallax = (event: PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--hero-depth-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * -12}px`)
    event.currentTarget.style.setProperty('--hero-depth-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * -9}px`)
  }

  const resetHeroParallax = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--hero-depth-x', '0px')
    event.currentTarget.style.setProperty('--hero-depth-y', '0px')
    setCarouselPaused(false)
  }

  const handleCategoryTilt = (event: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    event.currentTarget.style.setProperty('--category-tilt-x', `${-y * 5}deg`)
    event.currentTarget.style.setProperty('--category-tilt-y', `${x * 6}deg`)
  }

  const resetCategoryTilt = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.style.setProperty('--category-tilt-x', '0deg')
    event.currentTarget.style.setProperty('--category-tilt-y', '0deg')
  }

  const toggleWishlist = (id: number) => {
    const adding = !wishlist.includes(id)
    setWishlist((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    showNotification({
      kind: 'status',
      tone: 'success',
      message: adding ? 'Added to Your Wishlist!' : 'Removed from Your Wishlist.',
    })
  }

  const navigateApp = useCallback((requestedPath: string, authenticated = false) => {
    let nextPath = normalizePath(requestedPath)
    if (nextPath === '/account' && !customer && !authenticated) {
      if (!sessionStorage.getItem('baggrabs-intended-route')) sessionStorage.setItem('baggrabs-intended-route', '/account')
      nextPath = '/login'
    }
    if (nextPath !== path) window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: Boolean(prefersReducedMotion) })
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }, [customer, path, prefersReducedMotion])

  const openShop = () => navigateApp('/shop')
  const openProduct = (id: number) => navigateApp(`/product/${id}`)
  const openCheckout = useCallback(() => {
    if (cartItems.length) navigateApp('/checkout')
  }, [cartItems.length, navigateApp])

  const addCartItem = (productId: number, quantity = 1, size = 'Free Size', colour = 'Original') => {
    const product = shopProducts.find((item) => item.id === productId)
    if (!product) {
      console.error(`Cannot add missing product ${productId} to the shopping bag.`)
      return false
    }
    if (!product.inStock) {
      showNotification({ kind: 'status', tone: 'error', message: `${product.name} is currently unavailable.` })
      return false
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      console.error(`Cannot add ${product.name} with an invalid quantity.`)
      return false
    }

    pendingCartNotificationRef.current = {
      name: product.name,
      image: product.image,
      size,
      colour,
      quantity,
      price: product.price * quantity,
    }
    setCartItems((current) => {
      const key = `${productId}-${size}-${colour}`
      const existing = current.find((item) => item.key === key)
      if (existing) return current.map((item) => item.key === key ? { ...item, quantity: item.quantity + quantity } : item)
      return [...current, { key, productId, quantity, size, colour }]
    })
    return true
  }

  const addCatalogProductToCart = (productId: number) => {
    const product = shopProducts.find((item) => item.id === productId)
    if (product) addCartItem(product.id, 1, product.sizes[0] ?? 'Free Size', product.colour)
  }

  const removeCartItem = (item: CartItem) => {
    if (!cartItems.some((cartItem) => cartItem.key === item.key)) return
    setCartItems((current) => current.filter((cartItem) => cartItem.key !== item.key))
    showNotification({ kind: 'status', tone: 'success', message: 'Item removed from your bag.' })
  }

  const notifyStatus = useCallback((tone: 'success' | 'error', message: string) => {
    showNotification({ kind: 'status', tone, message })
  }, [showNotification])

  const handleCheckout = (data: CheckoutConfirmation) => {
    sessionStorage.setItem(lastOrderIdKey, data.orderId)
    setConfirmation(data)
    setCartItems([])
    navigateApp('/confirmation')
  }

  const handleLogin = (nextCustomer: MockCustomer) => {
    setCustomer(nextCustomer)
    const intended = sessionStorage.getItem('baggrabs-intended-route')
    sessionStorage.removeItem('baggrabs-intended-route')
    navigateApp(intended && intended !== '/login' ? intended : '/', true)
  }

  const handleLogout = () => {
    clearMockCustomer()
    setCustomer(null)
    navigateApp('/')
  }

  useEffect(() => {
    const handleCheckoutEvent = () => openCheckout()
    window.addEventListener('baggrabs-checkout', handleCheckoutEvent)
    return () => window.removeEventListener('baggrabs-checkout', handleCheckoutEvent)
  }, [openCheckout])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuickView(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const layoutProps = {
    path,
    cartCount,
    wishlistCount: wishlist.length,
    customerName: customer?.name,
    searchQuery,
    onSearchChange: setSearchQuery,
    onSearchSubmit: () => navigateApp('/shop'),
    onNavigate: navigateApp,
    onLogout: handleLogout,
    notification,
    onDismissNotification: dismissNotification,
  }

  const categorySlug = path.startsWith('/category/') ? path.slice('/category/'.length) : ''
  const categoryName = ({
    sarees: 'Sarees',
    salwars: 'Salwars',
    'salwar-materials': 'Salwar Materials',
    fabrics: 'Fabrics',
  } as Record<string, string>)[categorySlug]

  if (path === '/confirmation' && confirmation) {
    return <CustomerLayout {...layoutProps}><OrderConfirmation {...confirmation} onContinueShopping={openShop}/></CustomerLayout>
  }

  if (checkoutOpen) {
    return <CustomerLayout {...layoutProps}><CheckoutPage cartItems={cartItems} customer={customer} onComplete={handleCheckout} onContinueShopping={openShop} onNotify={notifyStatus}/></CustomerLayout>
  }

  if (cartOpen) {
    return <CustomerLayout {...layoutProps}><CartPage cartItems={cartItems} onUpdateCart={setCartItems} onRemoveCartItem={removeCartItem} onToggleWishlist={toggleWishlist} onContinueShopping={openShop} onProceedCheckout={openCheckout} onNotify={notifyStatus}/></CustomerLayout>
  }

  if (path === '/shop' || categoryName) {
    return <CustomerLayout {...layoutProps}><ShopPage wishlist={wishlist} onToggleWishlist={toggleWishlist} onAddToCart={addCatalogProductToCart} onOpenProduct={openProduct} onNavigate={navigateApp} initialCategory={categoryName ?? 'All Products'} searchQuery={searchQuery} onSearchChange={setSearchQuery} onCategoryChange={(category) => navigateApp(category === 'All Products' ? '/shop' : `/category/${category.toLowerCase().replaceAll(' ', '-')}`)}/></CustomerLayout>
  }

  if (productId !== null) {
    return <CustomerLayout {...layoutProps}><ProductDetailsPage key={productId} productId={productId} wishlist={wishlist} onToggleWishlist={toggleWishlist} onAddToCart={(quantity, size, colour) => addCartItem(productId, quantity, size, colour)} onNavigate={navigateApp}/></CustomerLayout>
  }

  if (authPath) {
    const authProps = { onLogin: handleLogin, onNavigate: navigateApp, returnPath: sessionStorage.getItem('baggrabs-intended-route') ?? undefined }
    return <CustomerLayout {...layoutProps}><div className="auth-storefront">{authPath === '/login' && <LoginPage {...authProps}/>} {authPath === '/register' && <RegisterPage {...authProps}/>} {authPath === '/otp' && <OTPPage {...authProps}/>} {authPath === '/forgot-password' && <ForgotPasswordPage {...authProps}/>} {authPath === '/welcome' && <WelcomePage {...authProps}/>}</div></CustomerLayout>
  }

  if (path === '/account' && customer) {
    return <CustomerLayout {...layoutProps}><AccountDashboard customer={customer} wishlist={wishlist} onNavigate={navigateApp} onLogout={handleLogout} onToggleWishlist={toggleWishlist} onAddToCart={(productId, quantity = 1, size, colour) => {
      const product = shopProducts.find((item) => item.id === productId)
      if (!product) return false
      return addCartItem(productId, quantity, size ?? product.sizes[0] ?? 'Free Size', colour ?? product.colour)
    }} onCustomerUpdate={(nextCustomer) => {
      updateMockCustomer(nextCustomer)
      setCustomer(nextCustomer)
    }}/></CustomerLayout>
  }

  if (path === '/style-quiz') {
    return <CustomerLayout {...layoutProps}><StyleQuizPage onNavigate={navigateApp} onOpenProduct={openProduct}/></CustomerLayout>
  }

  if (path === '/gift-card' || path === '/gifts') {
    return <CustomerLayout {...layoutProps}><GiftCardPage onNavigate={navigateApp}/></CustomerLayout>
  }

  if (path === '/rewards') {
    return <CustomerLayout {...layoutProps}><RewardsPage dateOfBirth={localStorage.getItem('baggrabs-date-of-birth') ?? undefined} onNavigate={navigateApp}/></CustomerLayout>
  }

  if (path === '/bogo') {
    return <CustomerLayout {...layoutProps}><BogoPage onOpenProduct={openProduct} onNavigate={navigateApp}/></CustomerLayout>
  }

  if (path === '/track-order') {
    return <CustomerLayout {...layoutProps}><TrackOrderPage initialOrderId={localStorage.getItem('baggrabs-track-order-id') ?? undefined} onNavigate={navigateApp}/></CustomerLayout>
  }

  if (path === '/wishlist') {
    return <CustomerLayout {...layoutProps}><SavedProductsPage title="Your Wishlist" description="The pieces you’ve saved for another moment." productIds={wishlist} wishlist={wishlist} onToggleWishlist={toggleWishlist} onAddToCart={addCatalogProductToCart} onOpenProduct={openProduct} onContinueShopping={openShop}/></CustomerLayout>
  }

  if (path === '/recently-viewed') {
    return <CustomerLayout {...layoutProps}><SavedProductsPage title="Recently Viewed" description="Pick up where your BAGGRABS browsing left off." productIds={recentlyViewed} wishlist={wishlist} onToggleWishlist={toggleWishlist} onAddToCart={addCatalogProductToCart} onOpenProduct={openProduct} onContinueShopping={openShop}/></CustomerLayout>
  }

  if (path === '/customer-reviews') {
    return <CustomerLayout {...layoutProps}><CustomerReviewsPage onNavigate={navigateApp} onOpenProduct={openProduct}/></CustomerLayout>
  }

  if (path === '/about' || path === '/contact') {
    return <CustomerLayout {...layoutProps}><BrandInfoPage page={path.slice(1) as 'about' | 'contact'} onNavigate={navigateApp}/></CustomerLayout>
  }

  return (
    <CustomerLayout {...layoutProps}>
      <main id="top" className="home-editorial">
        <section
          className="hero luxury-hero"
          aria-label="Featured campaigns"
          onPointerMove={handleHeroParallax}
          onPointerLeave={resetHeroParallax}
          onPointerEnter={() => setCarouselPaused(true)}
          onPointerDown={() => setCarouselPaused(true)}
          onFocusCapture={() => setCarouselPaused(true)}
          onBlurCapture={() => setCarouselPaused(false)}
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={slide}
              className="hero-slide"
              initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.055, x: prefersReducedMotion ? 0 : '1%' }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.025, x: prefersReducedMotion ? 0 : '-0.7%' }}
              transition={{ duration: prefersReducedMotion ? 0 : 1.15, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <picture>
                <source media="(max-width: 700px)" srcSet={heroSlides[slide].mobileImage} />
                <img
                  className="hero-campaign-image"
                  src={heroSlides[slide].image}
                  alt={`Model wearing an Indian ethnic fashion look for ${heroSlides[slide].eyebrow}`}
                  fetchPriority={slide === 0 ? 'high' : 'auto'}
                  onError={handleHomepageImageError}
                />
              </picture>
              <div className="hero-overlay" />
            </motion.div>
          </AnimatePresence>
          <div className="hero-film-grain" aria-hidden="true" />
          <motion.div className="hero-content luxury-hero-content" key={`copy-${slide}`} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.8, delay: 0.15 }}>
            <p className="eyebrow"><span className="hero-eyebrow-mark" />{heroSlides[slide].eyebrow}</p>
            <motion.h1
              aria-label={`${heroSlides[slide].title} ${heroSlides[slide].accent}`}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.032, delayChildren: 0.12 } } }}
              initial="hidden"
              animate="visible"
            >
              <span className="hero-heading-line" aria-hidden="true">
                {Array.from(heroSlides[slide].title).map((letter, index) => (
                  <motion.span className="hero-letter" variants={letterVariants} key={`title-${index}`}>{letter === ' ' ? '\u00a0' : letter}</motion.span>
                ))}
              </span>
              <span className="hero-heading-line hero-heading-accent" aria-hidden="true">
                {Array.from(heroSlides[slide].accent).map((letter, index) => (
                  <motion.span className="hero-letter" variants={letterVariants} key={`accent-${index}`}>{letter === ' ' ? '\u00a0' : letter}</motion.span>
                ))}
              </span>
            </motion.h1>
            <p className="hero-copy">{heroSlides[slide].copy}</p>
            <div className="hero-actions">
              <MagneticButton className="button-light" onClick={openShop}>Shop the Collection <ArrowUpRight size={17}/></MagneticButton>
              <MagneticButton className="button-outline" onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })}>Explore the House</MagneticButton>
            </div>
          </motion.div>
          <button className="hero-arrow hero-arrow-left" aria-label="Previous campaign" onClick={() => changeSlide(-1)}><ChevronLeft/></button>
          <button className="hero-arrow hero-arrow-right" aria-label="Next campaign" onClick={() => changeSlide(1)}><ChevronRight/></button>
          <div className="hero-progress" role="group" aria-label="Choose a campaign">{heroSlides.map((item, index) => <button key={item.eyebrow} aria-label={`View slide ${index + 1}: ${item.eyebrow}`} aria-pressed={slide === index} className={slide === index ? 'active' : ''} onClick={() => setSlide(index)} />)}</div>
        </section>

        <div className="homepage-marquee" role="region" aria-label="BAGGRABS collection highlights">
          <div className="homepage-marquee-track" aria-hidden="true">
            {[0, 1].map((group) => (
              <div className="homepage-marquee-group" key={group}>
                {marqueeMessages.map((message) => (
                  <span className="homepage-marquee-item" key={message}>
                    {message}<span className="homepage-marquee-star">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="category-section section" id="categories" data-home-reveal>
          <div className="section-heading"><div><p className="eyebrow dark">The BAGGRABS collections</p><h2>Explore <em>Collections</em></h2></div><button className="homepage-shop-link" onClick={openShop}>Discover the House <ArrowUpRight size={15}/></button></div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <motion.button type="button" className={`category-card category-card-${index + 1}`} key={category.name} onClick={() => navigateApp(`/category/${category.name.toLowerCase().replaceAll(' ', '-')}`)} onPointerMove={handleCategoryTilt} onPointerLeave={resetCategoryTilt} initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: prefersReducedMotion ? 0 : index * 0.06 }}>
                <span className="category-card-plane"><img src={category.image} alt={category.name} loading="lazy" onError={handleHomepageImageError}/><span className="category-card-index">0{index + 1} / 04</span><span className="category-shade"/><span className="category-label"><span><strong>{category.name}</strong><small>Explore collection</small></span><ArrowUpRight size={19}/></span></span>
              </motion.button>
            ))}
          </div>
        </section>

        <HomeProductRail
          id="new-arrivals"
          eyebrow="Fresh from the atelier"
          title="The new"
          accent="arrival edit."
          description="New expressions from the existing BAGGRABS catalogue, rooted in craft."
          products={newArrivalProducts}
          tone="sage"
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onQuickView={setQuickView}
          onAddToCart={addCatalogProductToCart}
          onOpenProduct={openProduct}
          onNavigate={navigateApp}
          onImageError={handleProductImageError}
        />
        <HomeProductRail
          id="trending"
          eyebrow="A considered edit"
          title="Trending"
          accent="now."
          description="Discover catalogue favourites, ordered by the popularity data already available."
          products={trendingProducts}
          tone="ivory"
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onQuickView={setQuickView}
          onAddToCart={addCatalogProductToCart}
          onOpenProduct={openProduct}
          onNavigate={navigateApp}
          onImageError={handleProductImageError}
        />

        <section className="collections section" id="collections" data-home-reveal>
          <div className="section-heading"><div><p className="eyebrow dark">The house edit</p><h2>Featured <em>Collections</em></h2></div></div>
          <div className="collection-grid">
            <motion.article className="collection-main" data-home-parallax initial={{ opacity: prefersReducedMotion ? 1 : 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}>
              <img src="https://images.unsplash.com/flagged/photo-1551854716-8b811be39e7e?auto=format&fit=crop&w=1400&q=88" alt="Bridal collection" loading="lazy" onError={handleHomepageImageError}/><div className="collection-content"><p>Bridal Couture</p><h3>A Celebration<br/>of Forever</h3><button className="button button-light" onClick={openShop}>Shop the Edit</button></div>
            </motion.article>
            <motion.article className="collection-side"><img src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=88" alt="Silk saree collection" loading="lazy" onError={handleHomepageImageError}/><div><p>Silk Stories</p><h3>Threads of Tradition</h3><a href="#trending">Explore <ArrowUpRight size={15}/></a></div></motion.article>
          </div>
        </section>

        <HomeCampaignFilm image={heroSlides[2].image} onExplore={openShop} onImageError={handleHomepageImageError} />

        <HomeCouponOffers onNavigate={navigateApp} onNotify={notifyStatus} />
        <HomeBogoBundles onNavigate={navigateApp} onImageError={handleProductImageError} />

        <section className="brand-story section" data-home-reveal>
          <div className="story-image" data-home-parallax><img src="https://images.unsplash.com/photo-1640292343595-889db1c8262e?auto=format&fit=crop&w=1200&q=85" alt="Artisan weaving an Indian textile on a loom" loading="lazy" onError={handleHomepageImageError}/><span>Since 2018</span></div>
          <div className="story-copy"><p className="eyebrow dark">Our story</p><h2>Rooted in Heritage.<br/><em>Designed for Today.</em></h2><p>Baggrabs celebrates the craft, colour and quiet confidence of Indian style. Every piece brings together considered silhouettes, expressive textiles and the artisanship of our makers.</p><button className="homepage-story-link" onClick={() => navigateApp('/about')}>Discover Baggrabs <ArrowUpRight size={16}/></button></div>
        </section>
      </main>

      <HomeBackToTop />
      <AnimatePresence>{quickView && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuickView(null)}><motion.div className="quick-modal" initial={{ scale: 0.96, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 20 }} transition={{ duration: prefersReducedMotion ? 0 : 0.25 }} onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close quick view" onClick={() => setQuickView(null)}><X/></button><img src={quickView.image} data-fallback-src={quickView.hover} alt={quickView.name} onError={handleProductImageError}/><div><p className="eyebrow dark">{quickView.tag ?? quickView.category}</p><h2>{quickView.name}</h2><div className="modal-rating"><Star size={15} fill="currentColor"/> {quickView.rating} <span>(catalogue rating)</span></div><strong>{formatPrice(quickView.price)}</strong><p>Crafted in a rich {quickView.colour.toLowerCase()} palette, this piece balances festive detail with effortless modern tailoring.</p><button className="button button-emerald" onClick={() => { addCatalogProductToCart(quickView.id); setQuickView(null) }}>Add to Bag</button><button className="homepage-quick-details" onClick={() => { const id = quickView.id; setQuickView(null); openProduct(id) }}>View Product Details</button></div></motion.div></motion.div>}</AnimatePresence>
    </CustomerLayout>
  )
}

export default App
