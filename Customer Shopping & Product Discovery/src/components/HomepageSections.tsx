import { useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, ChevronUp, Copy, Heart, ShoppingBag, Star } from 'lucide-react'
import { bogoOffers, getAvailableCoupons } from '../data/promotions'
import { shopProducts, type ShopProduct } from '../data/shopProducts'
import './HomepageSections.css'

type HomeProductActions = {
  wishlist: number[]
  onToggleWishlist: (productId: number) => void
  onQuickView: (product: ShopProduct) => void
  onAddToCart: (productId: number) => void
  onOpenProduct: (productId: number) => void
  onNavigate: (path: string) => void
  onImageError: (event: SyntheticEvent<HTMLImageElement>) => void
}

type ProductRailProps = HomeProductActions & {
  id: string
  eyebrow: string
  title: string
  accent: string
  description: string
  products: ShopProduct[]
  tone: 'ivory' | 'sage' | 'sand' | 'rose'
  viewAllPath?: string
}

export function HomeProductRail({
  id,
  eyebrow,
  title,
  accent,
  description,
  products,
  tone,
  viewAllPath = '/shop',
  wishlist,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
  onOpenProduct,
  onNavigate,
  onImageError,
}: ProductRailProps) {
  const railRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [unavailableImageIds, setUnavailableImageIds] = useState<number[]>([])
  const scrollRail = (direction: number) => {
    railRef.current?.scrollBy({ left: direction * (railRef.current.clientWidth * 0.8), behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }
  const handleProductImageError = (event: SyntheticEvent<HTMLImageElement>, productId: number) => {
    const image = event.currentTarget
    onImageError(event)
    const images = image.closest('.home-product-media')?.querySelectorAll('img')
    if (images?.length && Array.from(images).every((item) => item.style.visibility === 'hidden')) {
      setUnavailableImageIds((current) => current.includes(productId) ? current : [...current, productId])
    }
  }
  const handleProductImageLoad = (productId: number) => {
    setUnavailableImageIds((current) => current.filter((id) => id !== productId))
  }

  return (
    <section className={`home-products-section home-products-${tone}`} id={id} data-home-reveal aria-labelledby={`${id}-heading`}>
      <div className="home-products-heading">
        <div>
          <p className="home-eyebrow">{eyebrow}</p>
          <h2 id={`${id}-heading`}>{title} <em>{accent}</em></h2>
          <p className="home-section-copy">{description}</p>
        </div>
        <div className="home-products-actions">
          <button type="button" aria-label={`Previous ${title} products`} onClick={() => scrollRail(-1)}><ArrowLeft size={17} /></button>
          <button type="button" aria-label={`Next ${title} products`} onClick={() => scrollRail(1)}><ArrowRight size={17} /></button>
          <button type="button" className="home-text-link" onClick={() => onNavigate(viewAllPath)}>View All <ArrowUpRight size={15} /></button>
        </div>
      </div>
      {products.length ? (
        <div className="home-product-rail" ref={railRef} aria-label={`${title} products`}>
          {products.map((product, index) => {
            const isWishlisted = wishlist.includes(product.id)
            return (
              <motion.article
                className="home-product-card"
                key={`${id}-${product.id}`}
                initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : index * 0.055 }}
              >
                <div className="home-product-media">
                  <button className="home-product-image-button" type="button" aria-label={`View ${product.name}`} onClick={() => onOpenProduct(product.id)}>
                    <img className="home-product-primary" src={product.image} data-fallback-src={product.hover} alt={product.name} loading="lazy" onError={(event) => handleProductImageError(event, product.id)} onLoad={() => handleProductImageLoad(product.id)} />
                    <img className="home-product-alternate" src={product.hover} data-fallback-src={product.image} alt="" aria-hidden="true" loading="lazy" onError={(event) => handleProductImageError(event, product.id)} onLoad={() => handleProductImageLoad(product.id)} />
                    {unavailableImageIds.includes(product.id) && <span className="home-product-image-unavailable" aria-hidden="true"><Camera size={25} /><small>Product photo unavailable</small></span>}
                  </button>
                  {product.tag && <span className="home-product-tag">{product.tag}</span>}
                  <button
                    className={`home-product-wishlist${isWishlisted ? ' is-saved' : ''}`}
                    type="button"
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    aria-pressed={isWishlisted}
                    onClick={() => onToggleWishlist(product.id)}
                  >
                    <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>
                  <button className="home-product-quick-view" type="button" onClick={() => onQuickView(product)}>Quick View <ArrowUpRight size={14} /></button>
                </div>
                <div className="home-product-details">
                  <p>{product.category} <span>·</span> {product.colour}</p>
                  <button className="home-product-name" type="button" onClick={() => onOpenProduct(product.id)}>{product.name}</button>
                  <div className="home-product-rating"><Star size={13} fill="currentColor" /> {product.rating.toFixed(1)} <span>Catalogue rating</span></div>
                  <div className="home-product-price"><strong>₹{product.price.toLocaleString('en-IN')}</strong>{product.oldPrice > product.price && <s>₹{product.oldPrice.toLocaleString('en-IN')}</s>}</div>
                  <button className="home-product-add" type="button" onClick={() => onAddToCart(product.id)}><ShoppingBag size={15} /> Add to Bag</button>
                </div>
              </motion.article>
            )
          })}
        </div>
      ) : (
        <div className="home-rail-empty">
          <p>There are no pieces in this edit yet.</p>
          <button type="button" className="home-text-link" onClick={() => onNavigate('/shop')}>Explore the full collection <ArrowRight size={15} /></button>
        </div>
      )}
    </section>
  )
}

export function HomeCampaignFilm({ image, onExplore, onImageError }: {
  image: string
  onExplore: () => void
  onImageError: (event: SyntheticEvent<HTMLImageElement>) => void
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section className="home-film-section" data-home-reveal aria-labelledby="home-film-heading">
      <motion.div
        className="home-film-image"
        data-home-parallax
        initial={{ scale: prefersReducedMotion ? 1 : 1.035 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.9 }}
      >
        <img src={image} alt="BAGGRABS fashion campaign still" loading="lazy" onError={onImageError} />
        <span className="home-film-frame">CAMPAIGN FILM · PREVIEW STILL</span>
      </motion.div>
      <div className="home-film-copy">
        <p className="home-eyebrow">THE BAGGRABS FILM</p>
        <h2 id="home-film-heading">Silk, light <em>&amp; celebration.</em></h2>
        <p>Step into the colour and craft behind the collection. The project currently has campaign photography only; a playable film is not connected yet.</p>
        <button className="home-text-link" type="button" onClick={onExplore}>Explore the campaign <ArrowUpRight size={15} /></button>
      </div>
    </section>
  )
}

export function HomeCouponOffers({ onNavigate, onNotify }: { onNavigate: (path: string) => void; onNotify: (tone: 'success' | 'error', message: string) => void }) {
  const [copied, setCopied] = useState<string | null>(null)
  const [now] = useState(() => Date.now())
  const coupons = useMemo(() => getAvailableCoupons().filter((coupon) => coupon.used < coupon.usageLimit && new Date(`${coupon.expiry}T23:59:59`).getTime() >= now), [now])

  const copyCode = async (code: string) => {
    if (!navigator.clipboard?.writeText) {
      onNotify('error', 'Copying is not available in this browser. You can still enter the code at checkout.')
      return
    }
    try {
      await navigator.clipboard.writeText(code)
      setCopied(code)
      onNotify('success', `${code} copied. Apply it in your bag or checkout.`)
    } catch (error) {
      console.error(`Unable to copy the ${code} offer code.`, error)
      onNotify('error', 'The code could not be copied. Please select it and copy it manually.')
    }
  }

  return (
    <section className="home-coupons-section" data-home-reveal aria-labelledby="home-coupons-heading">
      <div className="home-coupons-intro">
        <p className="home-eyebrow">A LITTLE SOMETHING EXTRA</p>
        <h2 id="home-coupons-heading">Exclusive <em>offers.</em></h2>
        <p>Use current BAGGRABS coupon codes on eligible orders. Minimums, expiry dates and collection restrictions apply at checkout.</p>
        <button className="home-text-link" type="button" onClick={() => onNavigate('/rewards')}>Explore rewards &amp; offers <ArrowUpRight size={15} /></button>
      </div>
      <div className="home-coupon-list">
        {coupons.map((coupon) => (
          <article className="home-coupon-card" key={coupon.code}>
            <div className="home-coupon-offer">
              <span>{coupon.type === 'percentage' ? `${coupon.value}% OFF` : `₹${coupon.value.toLocaleString('en-IN')} OFF`}</span>
              <small>Min. order ₹{coupon.minimum.toLocaleString('en-IN')}</small>
            </div>
            <div className="home-coupon-code">
              <span>OFFER CODE</span>
              <strong>{coupon.code}</strong>
              <button type="button" aria-label={`Copy coupon ${coupon.code}`} onClick={() => copyCode(coupon.code)}>
                {copied === coupon.code ? <Check size={16} /> : <Copy size={16} />}
                {copied === coupon.code ? 'Copied' : 'Copy code'}
              </button>
            </div>
          </article>
        ))}
        {!coupons.length && <p className="home-coupon-empty">No active coupon codes are available right now.</p>}
      </div>
    </section>
  )
}

export function HomeBogoBundles({ onNavigate, onImageError }: {
  onNavigate: (path: string) => void
  onImageError: (event: SyntheticEvent<HTMLImageElement>) => void
}) {
  return (
    <section className="home-bogo-section" data-home-reveal aria-labelledby="home-bogo-heading">
      <div className="home-bogo-heading">
        <p className="home-eyebrow">CELEBRATIONS, PAIRED BEAUTIFULLY</p>
        <h2 id="home-bogo-heading">Buy 1, <em>celebrate twice.</em></h2>
        <p>Explore current collection offers and create a considered pairing for your occasion.</p>
      </div>
      <div className="home-bogo-grid">
        {bogoOffers.map((offer, index) => {
          const firstProduct = shopProducts.find((product) => offer.productIds.includes(product.id))
          return (
            <article className={`home-bogo-card home-bogo-card-${index + 1}`} key={offer.id}>
              {firstProduct && <img src={firstProduct.image} data-fallback-src={firstProduct.hover} alt="" aria-hidden="true" loading="lazy" onError={onImageError} />}
              <div>
                <span>{offer.collections.join(' · ')} OFFER</span>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                <small>{offer.validity}</small>
                <button type="button" onClick={() => onNavigate('/bogo')}>View eligible pieces <ArrowUpRight size={15} /></button>
              </div>
            </article>
          )
        })}
      </div>
      <div className="home-bundle-note">
        <div><p className="home-eyebrow">THE OCCASION PAIRING</p><h3>Build a look that feels <em>uniquely yours.</em></h3></div>
        <p>Pair a saree with a complementary salwar or fabric. This is styling inspiration only; items are priced individually and no extra bundle discount is implied.</p>
        <button className="home-text-link" type="button" onClick={() => onNavigate('/shop')}>Create your edit <ArrowRight size={15} /></button>
      </div>
    </section>
  )
}

export function HomeRatings({ products, onOpenProduct, onImageError }: {
  products: ShopProduct[]
  onOpenProduct: (productId: number) => void
  onImageError: (event: SyntheticEvent<HTMLImageElement>) => void
}) {
  const ratedProducts = [...products].sort((first, second) => second.rating - first.rating).slice(0, 3)
  const average = products.length ? (products.reduce((total, product) => total + product.rating, 0) / products.length).toFixed(1) : '—'

  return (
    <section className="home-ratings-section" data-home-reveal aria-labelledby="home-ratings-heading">
      <div className="home-ratings-summary">
        <p className="home-eyebrow">THE DETAILS THAT MATTER</p>
        <h2 id="home-ratings-heading">Customer <em>reviews.</em></h2>
        <div className="home-rating-total"><strong>{average}</strong><span><span aria-label={`${average} out of 5 stars`}>★★★★★</span><small>Average catalogue rating</small></span></div>
        <p>Ratings are taken from the current product catalogue. Written review text and review counts are not available in this storefront.</p>
      </div>
      <div className="home-rating-list">
        {ratedProducts.map((product) => (
          <button className="home-rating-item" type="button" key={product.id} onClick={() => onOpenProduct(product.id)}>
            <img src={product.image} data-fallback-src={product.hover} alt="" aria-hidden="true" loading="lazy" onError={onImageError} />
            <span><strong>{product.name}</strong><small>{product.category} · catalogue rating</small></span>
            <span className="home-rating-score"><Star size={15} fill="currentColor" /> {product.rating.toFixed(1)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function HomeCustomerGallery({ products, onOpenProduct, onImageError }: { products: ShopProduct[]; onOpenProduct: (productId: number) => void; onImageError: (event: SyntheticEvent<HTMLImageElement>) => void }) {
  return (
    <section className="home-customer-gallery" data-home-reveal aria-labelledby="home-customer-gallery-heading">
      <header>
        <div><p className="home-eyebrow">STYLE, WORN YOUR WAY</p><h2 id="home-customer-gallery-heading">Customer photo <em>gallery.</em></h2></div>
        <p>Customer-submitted photos are not connected yet. Browse current catalogue imagery while the community gallery is being prepared.</p>
      </header>
      <div className="home-customer-grid">
        {products.slice(0, 4).map((product, index) => (
          <button className={`home-customer-photo home-customer-photo-${index + 1}`} type="button" key={product.id} onClick={() => onOpenProduct(product.id)}>
            <img src={product.image} data-fallback-src={product.hover} alt={`${product.name} catalogue look`} loading="lazy" onError={onImageError} />
            <span><small>CATALOGUE LOOK</small><strong>{product.name}</strong><ArrowUpRight size={17} /></span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function HomeInstagramGallery({ products, onOpenProduct, onNavigate, onImageError }: {
  products: ShopProduct[]
  onOpenProduct: (productId: number) => void
  onNavigate: (path: string) => void
  onImageError: (event: SyntheticEvent<HTMLImageElement>) => void
}) {
  return (
    <section className="home-instagram-section" data-home-reveal aria-labelledby="home-instagram-heading">
      <header className="home-instagram-heading">
        <div><p className="home-eyebrow">A DIGITAL LOOKBOOK</p><h2 id="home-instagram-heading"><Camera size={27} strokeWidth={1.5} /> Instagram-inspired <em>gallery.</em></h2></div>
        <p>A studio-inspired visual edit of BAGGRABS pieces. This gallery uses catalogue photography; no social feed is connected.</p>
        <button className="home-text-link" type="button" onClick={() => onNavigate('/shop')}>Explore the edit <ArrowUpRight size={15} /></button>
      </header>
      <div className="home-instagram-grid">
        {products.slice(0, 6).map((product, index) => (
          <button className={`home-instagram-tile home-instagram-tile-${index + 1}`} type="button" key={product.id} onClick={() => onOpenProduct(product.id)} aria-label={`Shop ${product.name}`}>
            <img src={product.image} data-fallback-src={product.hover} alt="" aria-hidden="true" loading="lazy" onError={onImageError} />
            <span><small>{product.category}</small><strong>{product.name}</strong></span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function HomeBackToTop() {
  const [visible, setVisible] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    let frame = 0
    const updateVisibility = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        setVisible(window.scrollY > 700)
      })
    }
    window.addEventListener('scroll', updateVisibility, { passive: true })
    updateVisibility()
    return () => {
      window.removeEventListener('scroll', updateVisibility)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          className="home-back-to-top"
          type="button"
          aria-label="Back to top"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })}
        >
          <ChevronUp size={19} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
