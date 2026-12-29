import { useEffect, useMemo, useState, type SyntheticEvent } from 'react'
import type { PointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, Heart, Eye, ShoppingBag, X, Star, ArrowRight, RotateCcw, ArrowUpRight } from 'lucide-react'
import { shopProducts, type ShopProduct } from '../data/shopProducts'

const collectionNames = ['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics']
const categories = ['All Products', ...collectionNames]
const collectionImages: Record<string, string> = {
  Sarees: 'https://images.unsplash.com/photo-1610030468706-9a6dbad49b0a?auto=format&fit=crop&w=1000&q=88',
  Salwars: 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=1000&q=88',
  'Salwar Materials': 'https://images.unsplash.com/photo-1758278212585-c050f6ee5742?auto=format&fit=crop&w=1000&q=88',
  Fabrics: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=1000&q=88',
}
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'Free Size']
const colours = ['Emerald', 'Maroon', 'Gold', 'Ivory', 'Pink', 'Blue', 'Green', 'Blush', 'Pearl']
const fabrics = ['Silk', 'Banarasi Silk', 'Cotton Silk', 'Velvet', 'Organza', 'Raw Silk', 'Chanderi', 'Georgette']
const occasions = ['Wedding', 'Festive', 'Party', 'Casual']
const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`

function handleProductImageError(event: SyntheticEvent<HTMLImageElement>, product: ShopProduct) {
  const image = event.currentTarget
  const fallback = collectionImages[product.category]

  if (image.dataset.fallbackAttempted || image.currentSrc === fallback) {
    console.error(`Product photography and its collection fallback failed for "${product.name}".`)
    image.style.display = 'none'
    return
  }

  console.warn(`Product photography failed for "${product.name}"; using its collection image instead.`, image.currentSrc)
  image.dataset.fallbackAttempted = 'true'
  image.src = fallback
}

type Props = {
  wishlist: number[]
  onToggleWishlist: (id: number) => void
  onAddToCart: (id: number) => void
  onOpenProduct: (id: number) => void
  initialCategory?: string
  searchQuery?: string
  onSearchChange?: (value: string) => void
  onCategoryChange?: (category: string) => void
  onNavigate?: (path: string) => void
}

export default function ShopPage({ wishlist, onToggleWishlist, onAddToCart, onOpenProduct, initialCategory = 'All Products', searchQuery, onSearchChange, onCategoryChange, onNavigate }: Props) {
  const [localCategory, setLocalCategory] = useState(initialCategory)
  const category = onCategoryChange ? initialCategory : localCategory
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])
  const [selectedColours, setSelectedColours] = useState<string[]>([])
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([])
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([])
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>([])
  const [selectedLengths, setSelectedLengths] = useState<string[]>([])
  const [selectedSleeves, setSelectedSleeves] = useState<string[]>([])
  const [maxPrice, setMaxPrice] = useState(25000)
  const [discountOnly, setDiscountOnly] = useState(false)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [localSearch, setLocalSearch] = useState('')
  const [sort, setSort] = useState('Popularity')
  const [visibleCount, setVisibleCount] = useState(8)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [quickView, setQuickView] = useState<ShopProduct | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const patterns = [...new Set(shopProducts.flatMap((product) => product.pattern ? [product.pattern] : []))]
  const lengths = [...new Set(shopProducts.flatMap((product) => product.length ? [product.length] : []))]
  const sleeveTypes = [...new Set(shopProducts.flatMap((product) => product.sleeveType ? [product.sleeveType] : []))]
  const search = searchQuery ?? localSearch
  const setSearch = (value: string) => onSearchChange ? onSearchChange(value) : setLocalSearch(value)

  useEffect(() => {
    const openFilters = () => setFiltersOpen(true)
    window.addEventListener('baggrabs-open-filters', openFilters)
    return () => window.removeEventListener('baggrabs-open-filters', openFilters)
  }, [])

  const selectCategory = (value: string) => {
    if (!onCategoryChange) setLocalCategory(value)
    onCategoryChange?.(value)
  }

  const tiltProductCard = (event: PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return
    const image = event.currentTarget.querySelector<HTMLElement>('.shop-product-image')
    if (!image) return
    const bounds = image.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    image.style.setProperty('--tilt-x', `${-y * 5}deg`)
    image.style.setProperty('--tilt-y', `${x * 5}deg`)
  }

  const resetProductCardTilt = (event: PointerEvent<HTMLElement>) => {
    const image = event.currentTarget.querySelector<HTMLElement>('.shop-product-image')
    image?.style.setProperty('--tilt-x', '0deg')
    image?.style.setProperty('--tilt-y', '0deg')
  }

  const toggleValue = (value: string, values: string[], setter: (value: string[]) => void) => {
    setter(values.includes(value) ? values.filter((item) => item !== value) : [...values, value])
  }

  const clearFilters = () => {
    selectCategory('All Products')
    setSelectedSizes([])
    setSelectedColours([])
    setSelectedFabrics([])
    setSelectedOccasions([])
    setSelectedPatterns([])
    setSelectedLengths([])
    setSelectedSleeves([])
    setMaxPrice(25000)
    setDiscountOnly(false)
    setInStockOnly(false)
    setSearch('')
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = shopProducts.filter((product) => {
      if (category !== 'All Products' && product.category !== category) return false
      if (product.price > maxPrice) return false
      if (selectedSizes.length && !selectedSizes.some((size) => product.sizes.includes(size))) return false
      if (selectedColours.length && !selectedColours.includes(product.colour)) return false
      if (selectedFabrics.length && !selectedFabrics.includes(product.fabric)) return false
      if (selectedOccasions.length && !selectedOccasions.includes(product.occasion)) return false
      if (selectedPatterns.length && (!product.pattern || !selectedPatterns.includes(product.pattern))) return false
      if (selectedLengths.length && (!product.length || !selectedLengths.includes(product.length))) return false
      if (selectedSleeves.length && (!product.sleeveType || !selectedSleeves.includes(product.sleeveType))) return false
      if (discountOnly && product.discount < 20) return false
      if (inStockOnly && !product.inStock) return false
      if (query && !`${product.name} ${product.category} ${product.fabric} ${product.colour} ${product.occasion}`.toLowerCase().includes(query)) return false
      return true
    })

    return [...result].sort((a, b) => {
      if (sort === 'Price Low to High') return a.price - b.price
      if (sort === 'Price High to Low') return b.price - a.price
      if (sort === 'Newest First') return b.createdAt - a.createdAt
      if (sort === 'Customer Rating') return b.rating - a.rating
      return b.popularity - a.popularity
    })
  }, [category, maxPrice, selectedSizes, selectedColours, selectedFabrics, selectedOccasions, selectedPatterns, selectedLengths, selectedSleeves, discountOnly, inStockOnly, search, sort])

  const renderMetadataFilter = (label: string, options: string[], selected: string[], setter: (value: string[]) => void) => (
    <fieldset className="filter-group metadata-filter" disabled={!options.length}>
      <legend>{label} <ChevronDown size={14}/></legend>
      {options.length
        ? options.map((item) => <label key={item}><input type="checkbox" checked={selected.includes(item)} onChange={() => toggleValue(item, selected, setter)}/><span>{item}</span></label>)
        : <p>Not listed for current products</p>}
    </fieldset>
  )

  const renderFilterContent = () => (
    <div className="shop-filters">
      <div className="filter-heading"><h3>Filters</h3><button onClick={clearFilters}><RotateCcw size={13}/> Clear All</button></div>

      <fieldset className="filter-group"><legend>Price Range <ChevronDown size={14}/></legend><div className="range-values"><span>₹500</span><strong>Up to {formatPrice(maxPrice)}</strong></div><input aria-label="Maximum price" type="range" min="500" max="25000" step="500" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))}/></fieldset>

      <fieldset className="filter-group"><legend>Category <ChevronDown size={14}/></legend>{categories.slice(1).map((item) => <label key={item}><input type="radio" name="shop-category" checked={category === item} onChange={() => selectCategory(item)}/><span>{item}</span></label>)}</fieldset>

      <fieldset className="filter-group"><legend>Size <ChevronDown size={14}/></legend><div className="chip-grid">{sizes.map((item) => <button className={selectedSizes.includes(item) ? 'active' : ''} key={item} onClick={() => toggleValue(item, selectedSizes, setSelectedSizes)}>{item}</button>)}</div></fieldset>

      <fieldset className="filter-group"><legend>Colour <ChevronDown size={14}/></legend><div className="colour-grid">{colours.map((item) => <button key={item} className={selectedColours.includes(item) ? 'active' : ''} onClick={() => toggleValue(item, selectedColours, setSelectedColours)} title={item}><span className={`colour-dot colour-${item.toLowerCase()}`}/><small>{item}</small></button>)}</div></fieldset>

      <fieldset className="filter-group"><legend>Fabric <ChevronDown size={14}/></legend>{fabrics.map((item) => <label key={item}><input type="checkbox" checked={selectedFabrics.includes(item)} onChange={() => toggleValue(item, selectedFabrics, setSelectedFabrics)}/><span>{item}</span></label>)}</fieldset>

      <fieldset className="filter-group"><legend>Occasion <ChevronDown size={14}/></legend>{occasions.map((item) => <label key={item}><input type="checkbox" checked={selectedOccasions.includes(item)} onChange={() => toggleValue(item, selectedOccasions, setSelectedOccasions)}/><span>{item}</span></label>)}</fieldset>

      {renderMetadataFilter('Pattern', patterns, selectedPatterns, setSelectedPatterns)}
      {renderMetadataFilter('Length', lengths, selectedLengths, setSelectedLengths)}
      {renderMetadataFilter('Sleeve Type', sleeveTypes, selectedSleeves, setSelectedSleeves)}

      <fieldset className="filter-group"><legend>Offers & Availability <ChevronDown size={14}/></legend><label><input type="checkbox" checked={discountOnly} onChange={(event) => setDiscountOnly(event.target.checked)}/><span>20% and above</span></label><label><input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)}/><span>In stock only</span></label></fieldset>
    </div>
  )

  return (
    <div className="shop-page">
      <section className="shop-hero shop-campaign-hero">
        <motion.img
          className="shop-campaign-image"
          src={category === 'All Products' ? 'https://images.unsplash.com/photo-1619516388835-2b60acc4049e?auto=format&fit=crop&w=2400&h=1350&q=88&crop=faces' : collectionImages[category]}
          alt={category === 'All Products' ? 'Indian bridal fashion campaign in rich traditional textiles' : `${category} collection`}
          initial={{ scale: prefersReducedMotion ? 1 : 1.04 }}
          animate={{ scale: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 1.2, ease: [0.2, 0.7, 0.2, 1] }}
        />
        <div className="shop-campaign-overlay" aria-hidden="true"/>
        <div className="shop-breadcrumb"><a href="/" onClick={(event) => { if (!onNavigate) return; event.preventDefault(); onNavigate('/') }}>Home</a><span>/</span><span>{category === 'All Products' ? 'Shop All' : category}</span></div>
        <motion.div className="shop-title-row shop-campaign-copy" initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.65, delay: prefersReducedMotion ? 0 : 0.12 }}>
          <div>
            <p>THE BAGGRABS EDIT</p>
            <h1>{category === 'All Products' ? <>Discover Your<br/><em>Signature Style</em></> : <>{category}<br/><em>Collection</em></>}</h1>
            <span>{category === 'All Products' ? 'Explore expressive Indian silhouettes, considered textiles and pieces made for every occasion.' : `Explore our ${category.toLowerCase()} collection, selected for expressive style and every occasion.`}</span>
            <motion.button type="button" className="shop-campaign-cta" whileHover={prefersReducedMotion ? undefined : { y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => document.getElementById('shop-products')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })}>Shop {category === 'All Products' ? 'the Collection' : category} <ArrowUpRight size={16}/></motion.button>
          </div>
          <div className="shop-count"><strong>{filtered.length}</strong><span>Pieces</span></div>
        </motion.div>
      </section>

      {category === 'All Products' && (
        <section className="shop-collections" aria-label="BAGGRABS collections">
          <div className="shop-collections-heading">
            <div><p>THE FOUR COLLECTIONS</p><h2>Find your <em>favourite</em></h2></div>
            <button type="button" className={category === 'All Products' ? 'active' : ''} onClick={() => selectCategory('All Products')} aria-pressed={category === 'All Products'}>Shop all pieces <ArrowUpRight size={15}/></button>
          </div>
          <div className="shop-collection-grid">
            {collectionNames.map((item, index) => (
              <motion.button
                type="button"
                className={`shop-collection-card ${category === item ? 'active' : ''}`}
                key={item}
                aria-pressed={category === item}
                onClick={() => selectCategory(item)}
                initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.42, delay: prefersReducedMotion ? 0 : index * 0.06 }}
              >
                <img src={collectionImages[item]} alt={`${item} collection`} loading="lazy"/>
                <span className="shop-collection-index">0{index + 1} / 04</span>
                <span className="shop-collection-shade"/>
                <span className="shop-collection-label"><span><strong>{item}</strong><small>Explore collection</small></span><ArrowUpRight size={18}/></span>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      <div className="shop-toolbar">
        <div className="shop-search"><Eye size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, fabric, colour or occasion"/><button aria-label="Clear search" onClick={() => setSearch('')}>{search && <X size={15}/>}</button></div>
        <label className="sort-select"><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Popularity</option><option>Newest First</option><option>Price Low to High</option><option>Price High to Low</option><option>Customer Rating</option></select></label>
      </div>

      <div className="shop-layout">
        <section className="shop-results" id="shop-products" aria-live="polite">
          {filtered.length === 0 ? (
            <div className="shop-empty"><div><SearchIcon /></div><h2>No pieces found</h2><p>Try changing a filter or searching for another fabric, occasion or colour.</p><button className="shop-primary-button" onClick={clearFilters}>Reset Search</button></div>
          ) : (
            <motion.div className="shop-product-grid" initial="hidden" animate="visible">
              {filtered.slice(0, visibleCount).map((product, index) => (
                <motion.article className="shop-product-card" key={product.id} variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: prefersReducedMotion ? 0 : index * 0.055 }} onPointerMove={tiltProductCard} onPointerLeave={resetProductCardTilt}>
                    <div className="shop-product-image"><button className="shop-image-link" aria-label={`View ${product.name}`} onClick={() => onOpenProduct(product.id)}><img className="shop-primary-image" src={product.image} alt={product.name} loading="lazy" onError={(event) => handleProductImageError(event, product)}/><img className="shop-hover-image" src={product.hover} alt={`${product.name} alternate view`} loading="lazy" onError={(event) => handleProductImageError(event, product)}/></button>{product.tag && <span className="shop-product-tag">{product.tag}</span>}<button className={`shop-wishlist ${wishlist.includes(product.id) ? 'saved' : ''}`} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlist.includes(product.id)} onClick={() => onToggleWishlist(product.id)}><Heart size={17} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button>{!product.inStock && <span className="stock-label">Notify when available</span>}<button className="shop-quick-view" onClick={() => setQuickView(product)}><Eye size={15}/> Quick View</button></div>
                    <div className="shop-product-info"><p>{product.category} · {product.colour}</p><button className="shop-product-title" onClick={() => onOpenProduct(product.id)}>{product.name}</button><div className="shop-rating"><Star size={12} fill="currentColor"/><span>{product.rating}</span></div><div className="shop-price"><strong>{formatPrice(product.price)}</strong><s>{formatPrice(product.oldPrice)}</s><span>{product.discount}% off</span></div><button className="shop-add-button" onClick={() => onAddToCart(product.id)}><ShoppingBag size={15}/> Add to Bag</button></div>
                </motion.article>
              ))}
            </motion.div>
          )}
          {visibleCount < filtered.length && <button className="load-more" onClick={() => setVisibleCount((count) => count + 4)}>Load More <ArrowRight size={16}/></button>}
        </section>
      </div>

      <AnimatePresence>{filtersOpen && <><motion.button className="filter-backdrop" aria-label="Close filters" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFiltersOpen(false)}/><motion.aside className="mobile-filter-drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: prefersReducedMotion ? 0 : 0.32 }}><div className="drawer-title"><h2>Filter Products</h2><button aria-label="Close filters" onClick={() => setFiltersOpen(false)}><X/></button></div>{renderFilterContent()}<button className="show-results-button" onClick={() => setFiltersOpen(false)}>Show {filtered.length} Results</button></motion.aside></>}</AnimatePresence>

      <AnimatePresence>{quickView && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuickView(null)}><motion.div className="quick-modal shop-quick-modal" initial={{ scale: 0.96, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 20 }} onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close quick view" onClick={() => setQuickView(null)}><X/></button><img src={quickView.image} alt={quickView.name}/><div><p className="eyebrow dark">{quickView.category}</p><h2>{quickView.name}</h2><div className="modal-rating"><Star size={15} fill="currentColor"/> {quickView.rating} <span>({quickView.rating > 4.8 ? '86' : '48'} reviews)</span></div><strong>{formatPrice(quickView.price)} <s>{formatPrice(quickView.oldPrice)}</s></strong><p>Designed in {quickView.fabric.toLowerCase()} with a considered {quickView.colour.toLowerCase()} finish for {quickView.occasion.toLowerCase()} occasions.</p><div className="quick-sizes">{quickView.sizes.map((size) => <button key={size}>{size}</button>)}</div><button className="button button-emerald" onClick={() => { onAddToCart(quickView.id); setQuickView(null) }}>Add to Bag</button><button className="quick-details-link" onClick={() => { setQuickView(null); onOpenProduct(quickView.id) }}>View Full Details <ArrowRight size={15}/></button></div></motion.div></motion.div>}</AnimatePresence>
    </div>
  )
}

function SearchIcon() { return <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="21" cy="21" r="13"/><path d="M31 31l10 10"/></svg> }
