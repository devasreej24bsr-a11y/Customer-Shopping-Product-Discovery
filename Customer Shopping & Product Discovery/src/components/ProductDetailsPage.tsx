import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type SyntheticEvent, type TouchEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { createPortal } from 'react-dom'
import './ProductDetailsPage.css'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Info,
  ImageOff,
  Minus,
  Plus,
  Share2,
  Star,
  Truck,
  X,
} from 'lucide-react'
import { shopProducts, type ShopProduct } from '../data/shopProducts'

const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`
const MAGNIFICATION = 2.7

type MagnifierPosition = {
  imageWidth: number
  imageHeight: number
  lensLeft: number
  lensTop: number
  lensSize: number
  lensImageLeft: number
  lensImageTop: number
}

type TouchGesture =
  | { kind: 'pinch'; distance: number; zoom: number }
  | { kind: 'pan'; x: number; y: number; panX: number; panY: number }
  | { kind: 'swipe'; x: number }

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

function getMagnifierImageSource(source: string) {
  return source.replace(/([?&]w=)\d+/, (_, prefix: string) => `${prefix}1800`)
}

function touchDistance(
  first?: { clientX: number; clientY: number },
  second?: { clientX: number; clientY: number },
) {
  return first && second ? Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY) : 0
}

function handleMagnifierImageError(event: SyntheticEvent<HTMLImageElement>, source: string) {
  const image = event.currentTarget
  if (!image.dataset.originalTried && image.src !== source) {
    console.warn('Higher-re      solution magnifier image unavailable; using the supplied catalog image.')
    image.dataset.originalTried = 'true'
    image.src = source
    return
  }

  image.style.visibility = 'hidden'
  console.error('The supplied catalog image could not be loaded for magnification.')
}

const colourSwatches: Record<string, string> = {
  Emerald: '#174B3A',
  Maroon: '#802D42',
  Gold: '#D6B56D',
  Ivory: '#EEE9DC',
  Pink: '#DDAEB1',
  Blue: '#54739A',
  Green: '#73936F',
  Blush: '#D8B3AA',
  Pearl: '#EDE7DA',
}

function readRecentlyViewed(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('baggrabs-recently-viewed') ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is number => Number.isInteger(id)) : []
  } catch (error) {
    console.error('Could not read recently viewed products.', error)
    return []
  }   
  
}

function handleProductImageError(event: SyntheticEvent<HTMLImageElement>, product: ShopProduct, onUnavailable?: () => void) {
  const image = event.currentTarget
  const currentSource = image.currentSrc || image.src
  const alternate = currentSource === product.image ? product.hover : product.image

  if (image.dataset.alternateTried || !alternate || alternate === currentSource) {
    console.error(`Both catalog images failed for "${product.name}".`)
    image.style.visibility = 'hidden'
    onUnavailable?.()
    return
  }

  console.warn(`A catalog image failed for "${product.name}"; trying its other supplied product image.`, currentSource)
  image.dataset.alternateTried = 'true'
  image.src = alternate
}

type Props = {
  productId: number
  wishlist: number[]
  onToggleWishlist: (id: number) => void
  onAddToCart: (quantity: number, size: string, colour: string) => void
  onNavigate: (path: string) => void
}

type ProductSection = {
  id: string
  title: string
  content: ReactNode
}

export default function ProductDetailsPage({ productId, wishlist, onToggleWishlist, onAddToCart, onNavigate }: Props) {
  const product = shopProducts.find((item) => item.id === productId)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] ?? '')
  const [quantity, setQuantity] = useState(1)
  const [zoomPosition, setZoomPosition] = useState<MagnifierPosition | null>(null)
  const [galleryUnavailable, setGalleryUnavailable] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenZoom, setFullscreenZoom] = useState(1)
  const [fullscreenPan, setFullscreenPan] = useState({ x: 0, y: 0 })
  const [sizeGuide, setSizeGuide] = useState(false)
  const [pincode, setPincode] = useState('')
  const [deliveryMessage, setDeliveryMessage] = useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [expandedSection, setExpandedSection] = useState('description')
  const [recentlyViewed] = useState<number[]>(readRecentlyViewed)
  const prefersReducedMotion = useReducedMotion()
  const galleryMainRef = useRef<HTMLDivElement>(null)
  const galleryImageRef = useRef<HTMLImageElement>(null)
  const magnifierFrameRef = useRef<number | null>(null)
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
  const galleryTouchStartRef = useRef<number | null>(null)
  const touchGestureRef = useRef<TouchGesture | null>(null)
  const suppressGalleryClickUntilRef = useRef(0)
  const suppressViewerClickUntilRef = useRef(0)

  const gallery = useMemo(
    () => product ? [...new Set([product.image, product.hover].filter(Boolean))] : [],
    [product],
  )

  const calculateMagnifierPosition = useCallback((clientX: number, clientY: number): MagnifierPosition | null => {
    const frame = galleryMainRef.current
    const image = galleryImageRef.current
    if (!frame || !image?.naturalWidth || !image.naturalHeight) return null

    const rect = frame.getBoundingClientRect()
    if (!rect.width || !rect.height) return null

    const fitScale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight)
    const imageWidth = image.naturalWidth * fitScale
    const imageHeight = image.naturalHeight * fitScale
    const imageOffsetX = (rect.width - imageWidth) / 2
    const imageOffsetY = (rect.height - imageHeight) / 2
    const frameX = clamp(clientX - rect.left, 0, rect.width)
    const frameY = clamp(clientY - rect.top, 0, rect.height)
    const imageX = clamp(frameX - imageOffsetX, 0, imageWidth)
    const imageY = clamp(frameY - imageOffsetY, 0, imageHeight)
    const lensSize = Math.min(230, rect.width, rect.height)
    const lensLocalLeft = clamp(frameX - lensSize / 2, 0, Math.max(0, rect.width - lensSize))
    const lensLocalTop = clamp(frameY - lensSize / 2, 0, Math.max(0, rect.height - lensSize))

    return {
      imageWidth,
      imageHeight,
      lensLeft: rect.left + lensLocalLeft,
      lensTop: rect.top + lensLocalTop,
      lensSize,
      lensImageLeft: frameX - lensLocalLeft - imageX * MAGNIFICATION,
      lensImageTop: frameY - lensLocalTop - imageY * MAGNIFICATION,
    }
  }, [])

  const queueMagnifierUpdate = useCallback((clientX: number, clientY: number) => {
    pendingPointerRef.current = { x: clientX, y: clientY }
    if (magnifierFrameRef.current !== null) return

    magnifierFrameRef.current = window.requestAnimationFrame(() => {
      magnifierFrameRef.current = null
      const pointer = pendingPointerRef.current
      if (!pointer) return
      setZoomPosition(calculateMagnifierPosition(pointer.x, pointer.y))
    })
  }, [calculateMagnifierPosition])

  const magnifierActive = zoomPosition !== null

  useEffect(() => () => {
    if (magnifierFrameRef.current !== null) window.cancelAnimationFrame(magnifierFrameRef.current)
  }, [])

  useEffect(() => {
    if (!magnifierActive) return

    const handleScroll = () => {
      pendingPointerRef.current = null
      lastPointerRef.current = null
      setZoomPosition(null)
    }
    const handleResize = () => {
      const pointer = lastPointerRef.current
      if (pointer) queueMagnifierUpdate(pointer.x, pointer.y)
    }

    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleResize)
    }
  }, [magnifierActive, queueMagnifierUpdate])

  const relatedProducts = useMemo(
    () => product
      ? shopProducts.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4)
      : [],
    [product],
  )

  const recentProducts = useMemo(
    () => recentlyViewed
      .filter((id) => id !== productId)
      .map((id) => shopProducts.find((item) => item.id === id))
      .filter((item): item is ShopProduct => Boolean(item))
      .slice(0, 4),
    [productId, recentlyViewed],
  )

  useEffect(() => {
    if (!product) return

    const visited = recentlyViewed.filter((id) => id !== product.id)

    try {
      localStorage.setItem('baggrabs-recently-viewed', JSON.stringify([product.id, ...visited].slice(0, 6)))
    } catch (error) {
      console.error('Could not save this product to recently viewed.', error)
    }
  }, [product, recentlyViewed])

  useEffect(() => {
    if (!fullscreen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFullscreen(false)
        setFullscreenZoom(1)
        setFullscreenPan({ x: 0, y: 0 })
      }
      if (event.key === 'ArrowLeft' && gallery.length) {
        setGalleryIndex((current) => (current - 1 + gallery.length) % gallery.length)
        setFullscreenZoom(1)
        setFullscreenPan({ x: 0, y: 0 })
        setGalleryUnavailable(false)
      }
      if (event.key === 'ArrowRight' && gallery.length) {
        setGalleryIndex((current) => (current + 1) % gallery.length)
        setFullscreenZoom(1)
        setFullscreenPan({ x: 0, y: 0 })
        setGalleryUnavailable(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [fullscreen, gallery.length])

  const changeImage = (direction: number) => {
    if (!gallery.length) return
    setGalleryIndex((current) => (current + direction + gallery.length) % gallery.length)
    setZoomPosition(null)
    setGalleryUnavailable(false)
    setFullscreenZoom(1)
    setFullscreenPan({ x: 0, y: 0 })
  }

  const handleGalleryPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || window.innerWidth <= 800 || !galleryImageRef.current?.naturalWidth) return
    lastPointerRef.current = { x: event.clientX, y: event.clientY }
    queueMagnifierUpdate(event.clientX, event.clientY)
  }

  const handleGalleryPointerLeave = () => {
    pendingPointerRef.current = null
    lastPointerRef.current = null
    if (magnifierFrameRef.current !== null) {
      window.cancelAnimationFrame(magnifierFrameRef.current)
      magnifierFrameRef.current = null
    }
    setZoomPosition(null)
  }

  const openImageViewer = (initialZoom = 1) => {
    setZoomPosition(null)
    setFullscreenZoom(initialZoom)
    setFullscreenPan({ x: 0, y: 0 })
    setFullscreen(true)
  }

  const openImageFromMain = () => {
    const isTouchLayout = window.innerWidth <= 800 || window.matchMedia('(hover: none)').matches
    openImageViewer(isTouchLayout ? MAGNIFICATION : 1)
  }

  const closeImageViewer = () => {
    setFullscreen(false)
    setFullscreenZoom(1)
    setFullscreenPan({ x: 0, y: 0 })
    touchGestureRef.current = null
  }

  const handleGalleryTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    galleryTouchStartRef.current = event.touches[0]?.clientX ?? null
  }

  const handleGalleryTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = galleryTouchStartRef.current
    galleryTouchStartRef.current = null
    if (start === null) return
    const end = event.changedTouches[0]?.clientX ?? start
    if (Math.abs(end - start) > 45) {
      suppressGalleryClickUntilRef.current = Date.now() + 400
      changeImage(end < start ? 1 : -1)
    }
  }

  const handleMainImageClick = () => {
    if (Date.now() < suppressGalleryClickUntilRef.current) return
    openImageFromMain()
  }

  const handleViewerTouchStart = (event: TouchEvent<HTMLButtonElement>) => {
    if (event.touches.length > 1) {
      touchGestureRef.current = {
        kind: 'pinch',
        distance: Math.max(touchDistance(event.touches[0], event.touches[1]), 1),
        zoom: fullscreenZoom,
      }
      suppressViewerClickUntilRef.current = Date.now() + 500
      return
    }

    const touch = event.touches[0]
    if (!touch) return
    touchGestureRef.current = fullscreenZoom > 1
      ? { kind: 'pan', x: touch.clientX, y: touch.clientY, panX: fullscreenPan.x, panY: fullscreenPan.y }
      : { kind: 'swipe', x: touch.clientX }
  }

  const handleViewerTouchMove = (event: TouchEvent<HTMLButtonElement>) => {
    const gesture = touchGestureRef.current
    if (!gesture) return

    if (gesture.kind === 'pinch' && event.touches.length > 1) {
      const zoom = clamp(gesture.zoom * touchDistance(event.touches[0], event.touches[1]) / gesture.distance, 1, 3.2)
      setFullscreenZoom(zoom)
      if (zoom === 1) setFullscreenPan({ x: 0, y: 0 })
      suppressViewerClickUntilRef.current = Date.now() + 500
      return
    }

    const touch = event.touches[0]
    if (gesture.kind !== 'pan' || !touch) return
    const deltaX = touch.clientX - gesture.x
    const deltaY = touch.clientY - gesture.y
    const maxX = window.innerWidth * (fullscreenZoom - 1) / 2
    const maxY = window.innerHeight * (fullscreenZoom - 1) / 2
    setFullscreenPan({
      x: clamp(gesture.panX + deltaX, -maxX, maxX),
      y: clamp(gesture.panY + deltaY, -maxY, maxY),
    })
    if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) suppressViewerClickUntilRef.current = Date.now() + 500
  }

  const handleViewerTouchEnd = (event: TouchEvent<HTMLButtonElement>) => {
    const gesture = touchGestureRef.current
    if (gesture?.kind === 'swipe') {
      const end = event.changedTouches[0]?.clientX ?? gesture.x
      if (Math.abs(end - gesture.x) > 50) {
        suppressViewerClickUntilRef.current = Date.now() + 500
        changeImage(end < gesture.x ? 1 : -1)
      }
    }
    touchGestureRef.current = null
  }

  const handleViewerClick = () => {
    if (Date.now() < suppressViewerClickUntilRef.current) return
    setFullscreenZoom((zoom) => zoom > 1 ? 1 : MAGNIFICATION)
    setFullscreenPan({ x: 0, y: 0 })
  }

  const checkDelivery = () => {
    const valid = /^\d{6}$/.test(pincode)
    setDeliveryMessage(valid
      ? 'Valid 6-digit format. This page cannot verify delivery coverage or timing.'
      : 'Enter a valid 6-digit pincode.')
  }

  const addToBag = () => {
    if (!product || !product.inStock || !selectedSize) return
    onAddToCart(quantity, selectedSize, product.colour)
  }

  const buyNow = () => {
    if (!product || !product.inStock || !selectedSize) return
    try {
      localStorage.setItem('baggrabs-buy-now', JSON.stringify({
        productId: product.id,
        quantity,
        size: selectedSize,
        colour: product.colour,
      }))
    } catch (error) {
      console.error('Could not save the Buy Now selection.', error)
    }
    onAddToCart(quantity, selectedSize, product.colour)
    onNavigate('/cart')
  }

  const shareProduct = async () => {
    if (!product) return

    const shareData = {
      title: product.name,
      text: `${product.name} · BAGGRABS`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        setShareMessage('Product shared.')
        return
      }

      if (!navigator.clipboard?.writeText) {
        setShareMessage('Sharing is not available in this browser.')
        return
      }

      await navigator.clipboard.writeText(shareData.url)
      setShareMessage('Product link copied.')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('Could not share this product.', error)
      setShareMessage('Unable to share this product right now.')
    }
  }

  if (!product) {
    return (
      <div className="product-details-page">
        <main className="product-not-found">
          <p className="detail-eyebrow">BAGGRABS COLLECTIONS</p>
          <h1>This product is not available.</h1>
          <p>Browse the current catalogue to find a piece for your next occasion.</p>
          <button className="button button-emerald" onClick={() => onNavigate('/shop')}>Explore the Collection</button>
        </main>
      </div>
    )
  }

  const currentImage = gallery[galleryIndex] ?? gallery[0]
  const related = relatedProducts.length
    ? relatedProducts
    : shopProducts.filter((item) => item.id !== product.id).slice(0, 4)
  const saved = wishlist.includes(product.id)
  const validForPurchase = product.inStock && Boolean(selectedSize)

  const sections: ProductSection[] = [
    {
      id: 'description',
      title: 'Product Description',
      content: (
        <p>
          {product.name} is listed in the {product.category} collection. The catalogue lists {product.fabric} as
          the fabric, {product.colour} as the colour, and {product.occasion.toLowerCase()} as the occasion.
        </p>
      ),
    },
    {
      id: 'specifications',
      title: 'Specifications',
      content: (
        <dl className="product-specification-list">
          <div><dt>Category</dt><dd>{product.category}</dd></div>
          <div><dt>Fabric / material</dt><dd>{product.fabric}</dd></div>
          <div><dt>Colour</dt><dd>{product.colour}</dd></div>
          <div><dt>Pattern</dt><dd>{product.pattern ?? 'Not listed in the catalogue'}</dd></div>
          <div><dt>Available sizes</dt><dd>{product.sizes.length ? product.sizes.join(', ') : 'Not listed'}</dd></div>
          <div><dt>Availability</dt><dd>{product.inStock ? 'In stock' : 'Currently unavailable'}</dd></div>
        </dl>
      ),
    },
    {
      id: 'fabric-care',
      title: 'Fabric and Care',
      content: (
        <>
          <p>Listed material: {product.fabric}.</p>
          <p>Care instructions are not included in the current product data. Please contact customer care before cleaning or storing the garment.</p>
        </>
      ),
    },
    {
      id: 'shipping',
      title: 'Shipping and Returns',
      content: (
        <>
          <p>Delivery estimates and return terms are not connected to a live service or provided in this product catalogue.</p>
          <p>Use the pincode field above to validate its format only. Confirm delivery availability and return eligibility with customer care before ordering.</p>
          <button className="product-text-link" onClick={() => onNavigate('/contact')}>Contact customer care <ArrowRight size={14}/></button>
        </>
      ),
    },
    {
      id: 'reviews',
      title: 'Customer Reviews',
      content: (
        <div className="product-review-summary">
          <strong>{product.rating.toFixed(1)} <Star size={15} fill="currentColor"/></strong>
          <p>This product has a catalogue rating. Written reviews and a review count are not available.</p>
        </div>
      ),
    },
    {
      id: 'faq',
      title: 'Frequently Asked Questions',
      content: (
        <div className="product-faq-list">
          <div><h3>Which sizes can I select?</h3><p>Only the sizes listed in the selector are supplied by the current catalogue.</p></div>
          <div><h3>Can I confirm delivery before ordering?</h3><p>The pincode field checks format only. Delivery coverage and timing are not available through this page.</p></div>
          <div><h3>Where can I find care instructions?</h3><p>Care details are not listed for this product. Contact customer care for guidance.</p></div>
        </div>
      ),
    },
  ]

  const renderProductCards = (items: ShopProduct[]) => (
    <div className="product-recommendation-grid">
      {items.map((item) => (
        <article className="product-recommendation-card" key={item.id}>
          <button className="product-recommendation-image" onClick={() => onNavigate(`/product/${item.id}`)} aria-label={`View ${item.name}`}>
            <img src={item.image} alt={item.name} loading="lazy" onError={(event) => handleProductImageError(event, item)}/>
            {item.tag && <span>{item.tag}</span>}
          </button>
          <p>{item.category}</p>
          <button className="product-recommendation-title" onClick={() => onNavigate(`/product/${item.id}`)}>{item.name}</button>
          <strong>{formatPrice(item.price)}</strong>
          <div className="product-recommendation-actions">
            <button type="button" onClick={() => onNavigate(`/product/${item.id}`)}>View Product</button>
            <button type="button" className={wishlist.includes(item.id) ? 'saved' : ''} aria-label={wishlist.includes(item.id) ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlist.includes(item.id)} onClick={() => onToggleWishlist(item.id)}><Heart size={16} fill={wishlist.includes(item.id) ? 'currentColor' : 'none'}/></button>
          </div>
        </article>
      ))}
    </div>
  )

  return (
    <div className="product-details-page">
      <nav className="product-breadcrumb" aria-label="Breadcrumb">
        <button onClick={() => onNavigate('/')}>Home</button><span>/</span>
        <button onClick={() => onNavigate('/shop')}>Shop</button><span>/</span>
        <button onClick={() => onNavigate(`/category/${product.category.toLowerCase().replaceAll(' ', '-')}`)}>{product.category}</button><span>/</span>
        <strong>{product.name}</strong>
      </nav>

      <section className="product-main-section">
        <motion.div className="product-gallery" initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.55 }}>
          <div className="gallery-thumbnails" role="group" aria-label="Product images">
            {gallery.map((image, index) => (
              <button type="button" key={image} className={galleryIndex === index ? 'active' : ''} aria-label={`Show product image ${index + 1}`} aria-pressed={galleryIndex === index} onClick={() => { setGalleryIndex(index); setZoomPosition(null); setGalleryUnavailable(false) }}>
                <img src={image} alt="" onError={(event) => handleProductImageError(event, product)}/>
              </button>
            ))}
          </div>
          <div
            ref={galleryMainRef}
            className="gallery-main"
            onPointerMove={handleGalleryPointerMove}
            onPointerLeave={handleGalleryPointerLeave}
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
          >
            <button type="button" className="gallery-image-button" onClick={handleMainImageClick} aria-label="Open product image zoom viewer">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img ref={galleryImageRef} key={`${galleryIndex}-${currentImage}`} src={currentImage} alt={`${product.name}, view ${galleryIndex + 1}`} initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.3 }} onLoad={() => setGalleryUnavailable(false)} onError={(event) => handleProductImageError(event, product, () => setGalleryUnavailable(true))}/>
              </AnimatePresence>
            </button>
            {galleryUnavailable && <div className="gallery-unavailable" role="status"><ImageOff size={26}/><strong>Product photo unavailable</strong><span>Only supplied product imagery is shown here.</span></div>}
            {product.tag && <span className="product-detail-tag">{product.tag}</span>}
            <button type="button" className="gallery-expand" aria-label="Open fullscreen gallery" onClick={() => openImageViewer()}><Expand size={17}/></button>
            <button type="button" className="gallery-arrow gallery-prev" aria-label="Previous image" onClick={() => changeImage(-1)}><ChevronLeft/></button>
            <button type="button" className="gallery-arrow gallery-next" aria-label="Next image" onClick={() => changeImage(1)}><ChevronRight/></button>
            <div className="gallery-count"><strong>{galleryIndex + 1}</strong> / {gallery.length}</div>
          </div>
        </motion.div>

        <motion.aside className="product-purchase-panel" initial={{ opacity: 0, x: prefersReducedMotion ? 0 : 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.55 }}>
          <p className="detail-eyebrow">{product.category} · BAGGRABS</p>
          <h1>{product.name}</h1>
          <p className="product-id">Product ID: BG-{String(product.id).padStart(4, '0')}</p>
          <div className="detail-rating" aria-label={`Customer rating ${product.rating} out of 5`}><span>{product.rating.toFixed(1)}</span><Star size={13} fill="currentColor"/><span className="rating-caption">Customer rating</span></div>

          <div className="detail-price">
            <strong>{formatPrice(product.price)}</strong>
            {product.oldPrice > product.price && <><s>{formatPrice(product.oldPrice)}</s><em>{product.discount}% off</em></>}
          </div>
          <p className={`availability ${product.inStock ? 'available' : ''}`}><span/> {product.inStock ? 'In stock' : 'Currently unavailable'}</p>
          <p className="product-short-description">
            {product.name} from our {product.category} collection, listed in {product.fabric} and {product.colour}.
          </p>

          <div className="detail-option">
            <div className="option-heading"><span>Colour</span><strong>{product.colour}</strong></div>
            <div className="detail-colours" aria-label={`Available colour: ${product.colour}`}>
              <button type="button" className="active" disabled aria-label={`${product.colour}, selected`}>
                <span style={{ background: colourSwatches[product.colour] ?? '#d8d1c2' }}/>
              </button>
            </div>
          </div>

          <div className="detail-option">
            <div className="option-heading"><span>Available sizes</span><button type="button" onClick={() => setSizeGuide(true)}>Size information</button></div>
            <div className="detail-sizes">
              {product.sizes.map((size) => (
                <button type="button" key={size} className={selectedSize === size ? 'active' : ''} aria-pressed={selectedSize === size} disabled={!product.inStock} onClick={() => setSelectedSize(size)}>{size}</button>
              ))}
              {!product.sizes.length && <span className="product-data-note">No size options are listed.</span>}
            </div>
          </div>

          <div className="quantity-row">
            <span>Quantity</span>
            <div>
              <button type="button" aria-label="Decrease quantity" disabled={!product.inStock || quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15}/></button>
              <strong>{quantity}</strong>
              <button type="button" aria-label="Increase quantity" disabled={!product.inStock} onClick={() => setQuantity((value) => value + 1)}><Plus size={15}/></button>
            </div>
          </div>

          <div className="purchase-actions">
            <button type="button" className="add-bag" disabled={!validForPurchase} onClick={addToBag}><span>Add to Bag</span><ArrowRight size={17}/></button>
            <button type="button" className="buy-now" disabled={!validForPurchase} onClick={buyNow}>Buy Now</button>
            <button type="button" className={`detail-wishlist ${saved ? 'saved' : ''}`} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved} onClick={() => onToggleWishlist(product.id)}><Heart size={18} fill={saved ? 'currentColor' : 'none'}/></button>
          </div>
          <div className="delivery-check">
            <Truck size={18}/>
            <div>
              <label htmlFor="pincode">Check pincode format</label>
              <div><input id="pincode" value={pincode} maxLength={6} inputMode="numeric" autoComplete="postal-code" onChange={(event) => { setPincode(event.target.value.replace(/\D/g, '')); setDeliveryMessage('') }} placeholder="Enter 6-digit pincode"/><button type="button" onClick={checkDelivery}>Check</button></div>
              {deliveryMessage && <p className={deliveryMessage.startsWith('Enter') ? 'error' : ''} role="status">{deliveryMessage}</p>}
              <small>Delivery availability and timing are not provided by a live service.</small>
            </div>
          </div>
          <div className="product-secondary-actions">
            <button type="button" onClick={shareProduct}><Share2 size={15}/> Share Product</button>
            <button type="button" onClick={() => onNavigate('/contact')}><Info size={15}/> Ask customer care</button>
          </div>
          {shareMessage && <p className="product-action-message" role="status">{shareMessage}</p>}
        </motion.aside>
      </section>

      <section className="product-accordion-section" aria-label="Product information">
        <div className="product-accordion-intro">
          <p className="detail-eyebrow">The details</p>
          <h2>Considered <em>in every thread.</em></h2>
          <p>Information below reflects the current product catalogue.</p>
        </div>
        <div className="product-accordions">
          {sections.map((section) => {
            const expanded = expandedSection === section.id
            return (
              <div className={`product-accordion ${expanded ? 'expanded' : ''}`} key={section.id}>
                <button type="button" aria-expanded={expanded} aria-controls={`product-panel-${section.id}`} onClick={() => setExpandedSection(expanded ? '' : section.id)}>
                  <span>{section.title}</span><Plus size={17}/>
                </button>
                <AnimatePresence initial={false}>
                  {expanded && <motion.div id={`product-panel-${section.id}`} className="product-accordion-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}><div>{section.content}</div></motion.div>}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </section>

      <section className="related-products">
        <div className="related-heading"><div><p className="detail-eyebrow">More from {product.category}</p><h2>Complete the <em>Story</em></h2></div><button onClick={() => onNavigate(`/category/${product.category.toLowerCase().replaceAll(' ', '-')}`)}>View Collection <ArrowRight size={15}/></button></div>
        {renderProductCards(related)}
      </section>

      <section className="recently-viewed-products">
        <div className="related-heading"><div><p className="detail-eyebrow">Your browsing history</p><h2>Recently <em>Viewed</em></h2></div></div>
        {recentProducts.length
          ? renderProductCards(recentProducts)
          : <p className="recently-viewed-empty">Products you view next will appear here.</p>}
      </section>

      <AnimatePresence>
        {sizeGuide && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSizeGuide(false)}>
          <motion.div className="size-guide-modal product-size-note" role="dialog" aria-modal="true" aria-labelledby="product-size-title" initial={{ y: 20, scale: .96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: .96 }} onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Close size information" onClick={() => setSizeGuide(false)}><X/></button>
            <p className="detail-eyebrow">Size information</p>
            <h2 id="product-size-title">Choose your <em>fit</em></h2>
            <p>Available sizes for this product: {product.sizes.length ? product.sizes.join(', ') : 'not listed'}.</p>
            <p>Garment measurements are not included in the current product data.</p>
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {fullscreen && <motion.div className="fullscreen-gallery" role="dialog" aria-modal="true" aria-label={`${product.name} image gallery`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="fullscreen-close" aria-label="Close fullscreen gallery" onClick={closeImageViewer}><X/></button>
          <button className="fullscreen-arrow left" aria-label="Previous image" onClick={() => changeImage(-1)}><ChevronLeft/></button>
          <button
            type="button"
            className="fullscreen-image-stage"
            aria-label={fullscreenZoom > 1 ? 'Reset image magnification' : 'Tap or pinch to magnify image'}
            aria-pressed={fullscreenZoom > 1}
            onClick={handleViewerClick}
            onTouchStart={handleViewerTouchStart}
            onTouchMove={handleViewerTouchMove}
            onTouchEnd={handleViewerTouchEnd}
          >
            {galleryUnavailable
              ? <div className="fullscreen-unavailable"><ImageOff size={28}/><strong>Product photo unavailable</strong></div>
              : <motion.img
                key={currentImage}
                src={currentImage}
                alt={`${product.name}, fullscreen view ${galleryIndex + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ transform: `translate3d(${fullscreenPan.x}px, ${fullscreenPan.y}px, 0) scale(${fullscreenZoom})` }}
                onError={(event) => handleProductImageError(event, product, () => setGalleryUnavailable(true))}
              />}
            <span className="fullscreen-zoom-hint">{fullscreenZoom > 1 ? 'Pinch or drag to inspect · Tap to reset' : 'Tap or pinch to zoom'}</span>
          </button>
          <button className="fullscreen-arrow right" aria-label="Next image" onClick={() => changeImage(1)}><ChevronRight/></button>
          <div>{galleryIndex + 1} / {gallery.length}</div>
        </motion.div>}
      </AnimatePresence>

      {zoomPosition && currentImage && createPortal(
        <div
          className="gallery-zoom-preview"
          role="img"
          aria-label={`${MAGNIFICATION} times magnified view of ${product.name}`}
          style={{
            left: zoomPosition.lensLeft,
            top: zoomPosition.lensTop,
            width: zoomPosition.lensSize,
            height: zoomPosition.lensSize,
          }}
        >
          <img
            src={getMagnifierImageSource(currentImage)}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              width: zoomPosition.imageWidth * MAGNIFICATION,
              height: zoomPosition.imageHeight * MAGNIFICATION,
              left: zoomPosition.lensImageLeft,
              top: zoomPosition.lensImageTop,
            }}
            onError={(event) => handleMagnifierImageError(event, currentImage)}
          />
        </div>,
        document.body,
      )}
    </div>
  )
}