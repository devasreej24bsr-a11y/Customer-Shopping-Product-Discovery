import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Eye, ShoppingBag, X, Gift, UserRound, CalendarDays, IndianRupee, Palette, Tags } from 'lucide-react'
import { shopProducts, type ShopProduct } from '../data/shopProducts'
import type { GiftDetails } from '../data/cart'

const categories = [
  { name: 'Birthday Gifts', occasion: 'Party', label: 'Joyfully curated' },
  { name: 'Anniversary Gifts', occasion: 'Wedding', label: 'For lasting moments' },
  { name: 'Wedding Gifts', occasion: 'Wedding', label: 'An elegant beginning' },
  { name: 'Festive Gifts', occasion: 'Festive', label: 'Celebration favourites' },
  { name: 'Gifts for Her', occasion: 'Party', label: 'Chosen with care' },
  { name: 'Family & Friends', occasion: 'Casual', label: 'Thoughtful every day' },
]

const formatPrice = (price: number) => `₹${price.toLocaleString('en-IN')}`

export default function GiftPage({ wishlist, onToggleWishlist, onAddGift, onOpenProduct }: { wishlist: number[]; onToggleWishlist: (id: number) => void; onAddGift: (productId: number, gift: GiftDetails) => void; onOpenProduct: (id: number) => void }) {
  const [recipient, setRecipient] = useState('')
  const [occasion, setOccasion] = useState('')
  const [budget, setBudget] = useState('')
  const [style, setStyle] = useState('')
  const [category, setCategory] = useState('')
  const [customizing, setCustomizing] = useState<ShopProduct | null>(null)
  const [giftDetails, setGiftDetails] = useState<GiftDetails>({ recipientName: '', recipientContact: '', recipientAddress: '', message: '', wrapping: 'Classic Emerald', wrappingCharge: 350 })

  const recommendations = useMemo(() => {
    return [...shopProducts].filter((product) => ['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics'].includes(product.category)).filter((product) => {
      if (category && product.category !== category) return false
      if (occasion === 'Wedding' && product.occasion !== 'Wedding') return false
      if (occasion === 'Festive' && product.occasion !== 'Festive') return false
      if (occasion === 'Party' && product.occasion !== 'Party') return false
      if (occasion === 'Daily / Casual' && product.occasion !== 'Casual') return false
      if (budget === 'Under ₹2,500' && product.price >= 2500) return false
      if (budget === '₹2,500–₹5,000' && (product.price < 2500 || product.price > 5000)) return false
      if (budget === '₹5,000–₹10,000' && (product.price < 5000 || product.price > 10000)) return false
      if (budget === 'Above ₹10,000' && product.price <= 10000) return false
      if (style === 'Traditional' && !['Sarees', 'Salwars'].includes(product.category)) return false
      if (style === 'Modern' && !['Salwars', 'Fabrics'].includes(product.category)) return false
      return true
    }).slice(0, 8)
  }, [occasion, budget, style, category])

  const selectCategory = (name: string, occasionName: string) => {
    setOccasion(occasionName)
    if (name === 'Gifts for Her') setRecipient('For Her')
    if (name === 'Family & Friends') setRecipient('Family & Friends')
    document.getElementById('gift-finder')?.scrollIntoView({ behavior: 'smooth' })
  }

  const addCustomGift = () => {
    if (!customizing) return
    onAddGift(customizing.id, giftDetails)
    setCustomizing(null)
  }

  return (
    <div className="gift-page">
      <section className="gift-hero"><img src="https://images.unsplash.com/photo-1603561596112-db1d0d81c6e2?auto=format&fit=crop&w=1800&q=90" alt="Luxury gift wrapping"/><div/><motion.div className="gift-hero-copy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><p>THE ART OF GIVING</p><h1>Find the <em>Perfect Gift.</em></h1><span>Thoughtful Indian fashion, beautifully wrapped for every person and every celebration.</span><button onClick={() => document.getElementById('gift-finder')?.scrollIntoView({ behavior: 'smooth' })}>Explore Gifts <ArrowRight size={16}/></button></motion.div></section>

      <section className="gift-featured"><div className="gift-section-heading"><p>CURATED CELEBRATIONS</p><h2>Beautiful gifts, <em>by occasion.</em></h2></div><div className="gift-category-grid">{categories.map((item, index) => <motion.button key={item.name} className={`gift-category gift-category-${index + 1}`} onClick={() => selectCategory(item.name, item.occasion)} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><div><span>{item.label}</span><h3>{item.name}</h3><ArrowRight size={16}/></div></motion.button>)}</div></section>

      <section className="gift-finder" id="gift-finder"><div className="gift-finder-heading"><p>PERSONALISED GIFT FINDER</p><h2>Tell us a little about <em>the person.</em></h2><span>We’ll curate a considered selection from the Baggrabs collection.</span></div><div className="gift-finder-grid"><FinderOption icon={<UserRound/>} label="Who are you gifting?" options={['For Her', 'Family', 'Friends']} value={recipient} onChange={setRecipient}/><FinderOption icon={<CalendarDays/>} label="The occasion" options={['Birthday', 'Anniversary', 'Wedding', 'Festive', 'Party', 'Daily / Casual']} value={occasion} onChange={setOccasion}/><FinderOption icon={<IndianRupee/>} label="Your budget" options={['Under ₹2,500', '₹2,500–₹5,000', '₹5,000–₹10,000', 'Above ₹10,000']} value={budget} onChange={setBudget}/><FinderOption icon={<Palette/>} label="Preferred style" options={['Traditional', 'Modern', 'Fusion', 'Minimalist']} value={style} onChange={setStyle}/><FinderOption icon={<Tags/>} label="Product collection" options={['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics']} value={category} onChange={setCategory}/></div></section>

      <section className="gift-results"><div className="gift-section-heading"><p>YOUR GIFT EDIT</p><h2>{recommendations.length ? 'Recommendations chosen for you.' : 'A considered selection.'}</h2></div>{recommendations.length ? <div className="gift-product-grid">{recommendations.map((product) => <motion.article key={product.id} whileHover={{ y: -6 }}><div className="gift-product-image"><button onClick={() => onOpenProduct(product.id)}><img src={product.image} alt={product.name}/></button><span>Gift Favourite</span><button className={`gift-wishlist ${wishlist.includes(product.id) ? 'saved' : ''}`} onClick={() => onToggleWishlist(product.id)}><Heart size={17} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button><button className="gift-quick-view" onClick={() => onOpenProduct(product.id)}><Eye size={15}/> Quick View</button></div><p>{product.category}</p><h3>{product.name}</h3><div><strong>{formatPrice(product.price)}</strong><span>{product.rating} ★</span></div><button className="gift-add" onClick={() => setCustomizing(product)}><Gift size={15}/> Add as Gift</button></motion.article>)}</div> : <div className="gift-empty"><Gift size={28}/><h3>No exact match yet</h3><p>Choose fewer finder preferences or explore the complete collection.</p></div>}</section>

      <AnimatePresence>{customizing && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCustomizing(null)}><motion.aside className="gift-customizer" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }} onClick={(event) => event.stopPropagation()}><button className="gift-customizer-close" onClick={() => setCustomizing(null)}><X/></button><p>MAKE IT PERSONAL</p><h2>Gift details</h2><div className="gift-customizer-product"><img src={customizing.image} alt={customizing.name}/><div><span>{customizing.category}</span><strong>{customizing.name}</strong><b>{formatPrice(customizing.price)}</b></div></div><div className="gift-customizer-fields"><label>Recipient name<input value={giftDetails.recipientName} onChange={(event) => setGiftDetails({ ...giftDetails, recipientName: event.target.value })} placeholder="Recipient name"/></label><label>Recipient contact<input value={giftDetails.recipientContact} onChange={(event) => setGiftDetails({ ...giftDetails, recipientContact: event.target.value })} placeholder="Mobile number" inputMode="numeric"/></label><label>Gift delivery address<textarea value={giftDetails.recipientAddress} onChange={(event) => setGiftDetails({ ...giftDetails, recipientAddress: event.target.value })} placeholder="House, street, city and pincode"/></label><label>Personal gift message<textarea maxLength={180} value={giftDetails.message} onChange={(event) => setGiftDetails({ ...giftDetails, message: event.target.value })} placeholder="Write a thoughtful note…"/><small>{giftDetails.message.length}/180</small></label></div><fieldset className="gift-wrapping"><legend>Packaging style</legend>{(['Classic Emerald', 'Antique Gold', 'Celebration Floral', 'None'] as GiftDetails['wrapping'][]).map((wrapping) => <button key={wrapping} className={giftDetails.wrapping === wrapping ? 'active' : ''} onClick={() => setGiftDetails({ ...giftDetails, wrapping, wrappingCharge: wrapping === 'None' ? 0 : wrapping === 'Celebration Floral' ? 450 : 350 })}><span/><strong>{wrapping}</strong><small>{wrapping === 'None' ? 'No charge' : `₹${wrapping === 'Celebration Floral' ? 450 : 350}`}</small></button>)}</fieldset><button className="gift-confirm" onClick={addCustomGift} disabled={!giftDetails.recipientName.trim()}>Add Gift to Bag <ShoppingBag size={16}/></button></motion.aside></motion.div>}</AnimatePresence>
    </div>
  )
}

function FinderOption({ icon, label, options, value, onChange }: { icon: React.ReactNode; label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return <div className="gift-finder-option"><div>{icon}<span>{label}</span></div><div>{options.map((option) => <button key={option} className={value === option ? 'active' : ''} onClick={() => onChange(value === option ? '' : option)}>{option}</button>)}</div></div>
}
