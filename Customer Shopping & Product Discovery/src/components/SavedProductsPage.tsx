import { motion } from 'framer-motion'
import { ArrowRight, Heart, History, ShoppingBag } from 'lucide-react'
import { shopProducts } from '../data/shopProducts'
import './SavedProductsPage.css'

type Props = {
  title: string
  description: string
  productIds: number[]
  wishlist: number[]
  onToggleWishlist: (id: number) => void
  onAddToCart: (id: number) => void
  onOpenProduct: (id: number) => void
  onContinueShopping: () => void
}

export default function SavedProductsPage({
  title,
  description,
  productIds,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onOpenProduct,
  onContinueShopping,
}: Props) {
  const isRecentlyViewed = title === 'Recently Viewed'
  const products = productIds
    .map((id) => shopProducts.find((product) => product.id === id))
    .filter((product): product is (typeof shopProducts)[number] => Boolean(product))

  return (
    <div className="saved-products-page">
      <header>
        <p>YOUR BAGGRABS EDIT</p>
        <h1>{title}</h1>
        <span>{description}</span>
      </header>
      {products.length ? (
        <div className="saved-products-grid">
          {products.map((product, index) => (
            <motion.article key={product.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
              <div className="saved-product-image">
                <button aria-label={`View ${product.name}`} onClick={() => onOpenProduct(product.id)}><img src={product.image} alt={product.name} loading="lazy" /></button>
                <button className={wishlist.includes(product.id) ? 'saved' : ''} aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlist.includes(product.id)} onClick={() => onToggleWishlist(product.id)}><Heart size={17} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} /></button>
              </div>
              <p>{product.category} · {product.colour}</p>
              <h2>{product.name}</h2>
              <strong>₹{product.price.toLocaleString('en-IN')}</strong>
              {product.discount > 0 && <span className="saved-product-discount">{product.discount}% off</span>}
              <div><button onClick={() => onOpenProduct(product.id)}>View piece <ArrowRight size={14} /></button><button onClick={() => onAddToCart(product.id)}><ShoppingBag size={14} /> Add to bag</button></div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="saved-products-empty">
          {isRecentlyViewed ? <History size={25} /> : <Heart size={25} />}
          <h2>{isRecentlyViewed ? 'No recently viewed pieces.' : 'Your edit is waiting.'}</h2>
          <p>{isRecentlyViewed ? 'Open a product and it will appear in this history on this device.' : 'Save pieces as you explore and they’ll be gathered here.'}</p>
          <button onClick={onContinueShopping}>Discover the collection <ArrowRight size={15} /></button>
        </div>
      )}
    </div>
  )
}
