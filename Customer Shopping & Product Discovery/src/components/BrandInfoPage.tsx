import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { BrandMark } from '@baggrabs/ui'
import './BrandInfoPage.css'

type Props = {
  page: 'about' | 'contact'
  onNavigate: (path: string) => void
}

export default function BrandInfoPage({ page, onNavigate }: Props) {
  if (page === 'contact') {
    return (
      <main className="brand-info-page contact-page">
        <p className="brand-info-eyebrow">CUSTOMER CARE</p>
        <h1>We’re here to <em>help.</em></h1>
        <p className="brand-info-intro">Questions about a piece, an order, or finding the right fit? Our boutique team would love to hear from you.</p>
        <div className="contact-details">
          <a href="mailto:care@baggrabs.com"><Mail /><span><small>Email</small><strong>care@baggrabs.com</strong></span></a>
          <a href="tel:+919876543210"><Phone /><span><small>Call us</small><strong>+91 98765 43210</strong></span></a>
          <div><MapPin /><span><small>Visit</small><strong>Jaipur, Rajasthan, India</strong></span></div>
        </div>
        <button className="brand-info-button" onClick={() => onNavigate('/track-order')}>Track an order <ArrowRight size={15} /></button>
      </main>
    )
  }

  return (
    <main className="brand-info-page about-page">
      <div className="about-brand-mark"><BrandMark /></div>
      <p className="brand-info-eyebrow">OUR STORY · SINCE 2018</p>
      <h1>Rooted in heritage.<br /><em>Designed for today.</em></h1>
      <p className="brand-info-intro">BAGGRABS celebrates the craft, colour and confidence of women’s Indian fashion. We bring together considered silhouettes, expressive textiles and the enduring artistry of the makers who bring each piece to life.</p>
      <div className="about-collections">
        {['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics'].map((name) => <button key={name} onClick={() => onNavigate(`/category/${name.toLowerCase().replaceAll(' ', '-')}`)}>{name}<ArrowRight size={15} /></button>)}
      </div>
      <button className="brand-info-button" onClick={() => onNavigate('/shop')}>Explore the collection <ArrowRight size={15} /></button>
    </main>
  )
}
