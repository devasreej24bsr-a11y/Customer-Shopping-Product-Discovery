import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Gift, Check } from 'lucide-react'
import { shopProducts } from '../data/shopProducts'
import { bogoOffers, calculateBogoDiscount } from '../data/promotions'

export default function BogoPage({ onOpenProduct, onNavigate }: { onOpenProduct: (id: number) => void; onNavigate: (path: string) => void }) {
  const [selected, setSelected] = useState<number[]>([])

  const discount = useMemo(() => calculateBogoDiscount(selected.map((productId) => ({ productId, quantity: 1 }))), [selected])

  const toggle = (productId: number) => {
    setSelected((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId])
  }

  const eligibleProducts = shopProducts.filter((product) => bogoOffers.flatMap((offer) => offer.productIds).includes(product.id))

  return (
    <div className="bogo-page">
      <section className="bogo-hero"><div><p>EXCLUSIVE BAGGRABS OFFERS</p><h1>Buy One, <em>Celebrate Twice.</em></h1><span>Thoughtfully paired offers across Sarees and Salwars.</span></div><motion.div initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }}><Gift size={38}/><strong>BOGO</strong><small>LIMITED EDIT</small></motion.div></section>

      <section className="bogo-offers"><div className="bogo-section-heading"><p>ACTIVE CAMPAIGNS</p><h2>Choose your <em>celebration.</em></h2></div><div className="bogo-offer-grid">{bogoOffers.map((offer) => <motion.article key={offer.id} whileHover={{ y: -5 }}><div><Gift size={20}/><span>ACTIVE</span></div><p>{offer.collections.join(' · ')}</p><h3>{offer.title}</h3><span>{offer.description}</span><small>{offer.validity}</small></motion.article>)}</div></section>

      <section className="bogo-products"><div className="bogo-selection-heading"><div><p>ELIGIBLE PRODUCTS</p><h2>Select two pieces</h2></div><div className="bogo-discount-preview"><span>Estimated saving</span><strong>₹{discount.toLocaleString('en-IN')}</strong></div></div><div className="bogo-product-grid">{eligibleProducts.map((product) => { const isSelected = selected.includes(product.id); return <motion.article key={product.id} whileHover={{ y: -5 }}><button className="bogo-image" onClick={() => onOpenProduct(product.id)}><img src={product.image} alt={product.name}/><span>BOGO Eligible</span></button><p>{product.category}</p><h3>{product.name}</h3><strong>₹{product.price.toLocaleString('en-IN')}</strong><button className={`bogo-select ${isSelected ? 'active' : ''}`} onClick={() => toggle(product.id)}>{isSelected ? <><Check size={14}/> Selected</> : 'Select for Offer'}</button></motion.article> })}</div><button className="bogo-shop" disabled={selected.length < 2} onClick={() => onNavigate('/shop')}>Continue with Selected Pieces <ArrowRight size={16}/></button></section>
    </div>
  )
}
