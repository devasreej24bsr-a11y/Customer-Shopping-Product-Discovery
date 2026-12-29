import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Mail, Copy, Sparkles } from 'lucide-react'
import { createGiftCard, type GiftCardDesign, type GiftCardRecord } from '../data/giftCards'
import './GiftCardPage.css'

const designs: Array<{ name: GiftCardDesign; theme: string }> = [
  { name: 'Birthday', theme: 'birthday' },
  { name: 'Celebration', theme: 'celebration' },
  { name: 'Thank You', theme: 'thankyou' },
  { name: 'Festive', theme: 'festive' },
  { name: 'Minimal Luxury', theme: 'minimal' },
]

const formatPrice = (value: number) => `₹${value.toLocaleString('en-IN')}`

export default function GiftCardPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [amount, setAmount] = useState(1000)
  const [customAmount, setCustomAmount] = useState('')
  const [design, setDesign] = useState<GiftCardDesign>('Celebration')
  const [recipientName, setRecipientName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [senderName, setSenderName] = useState('')
  const [message, setMessage] = useState('A little elegance, chosen especially for you.')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState<GiftCardRecord | null>(null)
  const [copied, setCopied] = useState(false)

  const selectedAmount = customAmount && Number(customAmount) > 0 ? Number(customAmount) : amount

  const purchase = () => {
    const nextErrors: Record<string, string> = {}
    if (!recipientName.trim()) nextErrors.recipientName = 'Recipient name is required'
    if (!/^\S+@\S+\.\S+$/.test(recipientEmail)) nextErrors.recipientEmail = 'Enter a valid recipient email'
    if (!senderName.trim()) nextErrors.senderName = 'Sender name is required'
    if (selectedAmount < 500) nextErrors.amount = 'Minimum gift card amount is ₹500'
    if (selectedAmount > 50000) nextErrors.amount = 'Maximum gift card amount is ₹50,000'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    window.setTimeout(() => {
      const card = createGiftCard({ amount: selectedAmount, recipientName: recipientName.trim(), recipientEmail: recipientEmail.trim(), senderName: senderName.trim(), message: message.trim(), design })
      setConfirmation(card)
      setSubmitting(false)
    }, 750)
  }

  const copyCode = async () => {
    if (!confirmation) return
    await navigator.clipboard?.writeText(confirmation.code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  if (confirmation) {
    return (
      <div className="gift-card-confirmation">
        <motion.div className="gift-card-confirm-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="confirmation-success"><Check size={26}/></div>
          <p>DIGITAL GIFT CARD CONFIRMED</p>
          <h1>Something special is <em>on its way.</em></h1>
          <div className={`gift-card-preview confirmation-preview design-${design.toLowerCase().replace(' ', '-')}`}>
            <div className="gift-card-preview-brand"><span>BAGGRABS</span><small>WOMEN'S BOUTIQUE</small></div>
            <div className="gift-card-preview-amount"><small>GIFT CARD</small><strong>{formatPrice(confirmation.amount)}</strong></div>
            <div className="gift-card-preview-copy"><span>For {confirmation.recipientName}</span><p>{confirmation.message}</p><small>From {confirmation.senderName}</small></div>
          </div>
          <div className="gift-card-code"><span>{confirmation.code}</span><button onClick={copyCode}>{copied ? <><Check size={14}/> Copied</> : <><Copy size={14}/> Copy code</>}</button></div>
          <div className="email-delivery"><Mail size={17}/><span>Mock email delivery prepared for <strong>{confirmation.recipientEmail}</strong>. No real email was sent.</span></div>
          <button className="gift-card-primary" onClick={() => onNavigate('/checkout')}>Use at Checkout <ArrowRight size={16}/></button>
          <button className="gift-card-secondary" onClick={() => setConfirmation(null)}>Purchase Another</button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="gift-card-page">
      <section className="gift-card-hero"><div className="gift-card-hero-banner"><div className="gift-card-preview hero-preview design-celebration"><div className="gift-card-preview-brand"><span>BAGGRABS</span><small>WOMEN'S BOUTIQUE</small></div><div className="gift-card-preview-amount"><small>GIFT CARD</small><strong>₹5,000</strong></div><div className="gift-card-preview-copy"><span>For Someone Special</span><p>A little something beautiful.</p></div></div></div><motion.div className="gift-card-hero-copy" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}><p>DIGITAL GIFTING</p><h1>A Little <em>Something Special.</em></h1><span>Let them choose from sarees, salwars, salwar materials and fabrics.</span><button onClick={() => document.getElementById('gift-card-builder')?.scrollIntoView({ behavior: 'smooth' })}>Buy a Gift Card <ArrowRight size={16}/></button></motion.div></section>

      <section className="gift-card-builder" id="gift-card-builder">
        <div className="gift-card-builder-heading"><p>CREATE A GIFT CARD</p><h2>Choose, personalise <em>& send.</em></h2></div>
        <div className="gift-card-builder-layout">
          <div className="gift-card-form">
            <section><div className="gift-card-step"><span>01</span><h3>Select an amount</h3></div><div className="gift-card-amounts">{[500, 1000, 2000, 5000].map((value) => <button key={value} className={!customAmount && amount === value ? 'active' : ''} onClick={() => { setAmount(value); setCustomAmount('') }}>{formatPrice(value)}</button>)}</div><label className="gift-card-custom"><span>Custom amount</span><div><span>₹</span><input type="number" min="500" max="50000" value={customAmount} onChange={(event) => setCustomAmount(event.target.value)} placeholder="Enter amount"/></div></label>{errors.amount && <small className="gift-card-error">{errors.amount}</small>}</section>

            <section><div className="gift-card-step"><span>02</span><h3>Choose a design</h3></div><div className="gift-card-designs">{designs.map((item) => <button key={item.name} className={design === item.name ? 'active' : ''} onClick={() => setDesign(item.name)}><div className={`design-swatch design-${item.theme}`}><Sparkles size={14}/></div><span>{item.name}</span>{design === item.name && <i><Check size={12}/></i>}</button>)}</div></section>

            <section><div className="gift-card-step"><span>03</span><h3>Personalise it</h3></div><div className="gift-card-fields"><label>Recipient name<input value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Recipient name"/>{errors.recipientName && <small>{errors.recipientName}</small>}</label><label>Recipient email<input type="email" value={recipientEmail} onChange={(event) => setRecipientEmail(event.target.value)} placeholder="recipient@email.com"/>{errors.recipientEmail && <small>{errors.recipientEmail}</small>}</label><label>Sender name<input value={senderName} onChange={(event) => setSenderName(event.target.value)} placeholder="Your name"/>{errors.senderName && <small>{errors.senderName}</small>}</label><label>Personal message<textarea maxLength={180} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a personal message"/><small>{message.length}/180</small></label></div></section>
          </div>

          <aside className="gift-card-live"><p>LIVE PREVIEW</p><div className={`gift-card-preview design-${design.toLowerCase().replace(' ', '-')}`}><div className="gift-card-preview-brand"><span>BAGGRABS</span><small>WOMEN'S BOUTIQUE</small></div><div className="gift-card-preview-amount"><small>GIFT CARD</small><strong>{formatPrice(selectedAmount)}</strong></div><div className="gift-card-preview-copy"><span>{recipientName ? `For ${recipientName}` : 'For Someone Special'}</span><p>{message || 'Add a personal message.'}</p><small>{senderName ? `From ${senderName}` : 'From'}</small></div></div><div className="gift-card-summary"><div><span>Gift card amount</span><strong>{formatPrice(selectedAmount)}</strong></div><div><span>Digital delivery</span><strong>Complimentary</strong></div><div><span>Payable amount</span><strong>{formatPrice(selectedAmount)}</strong></div></div><button className="gift-card-primary" onClick={purchase} disabled={submitting}>{submitting ? 'Preparing Gift Card…' : 'Purchase Gift Card'} {!submitting && <ArrowRight size={16}/>}</button><p className="gift-card-simulated">Simulated purchase only. No real payment or email is processed.</p></aside>
        </div>
      </section>
    </div>
  )
}
