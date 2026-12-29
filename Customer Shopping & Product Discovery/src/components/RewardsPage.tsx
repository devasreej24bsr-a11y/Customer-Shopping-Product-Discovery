import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Crown, Gift, History, TicketPercent, CalendarDays, Sparkles, Check } from 'lucide-react'
import { getRewardsState, redeemRewardPoints, getAvailableCoupons, generateBirthdayOffer, bogoOffers } from '../data/promotions'

export default function RewardsPage({ dateOfBirth, onNavigate }: { dateOfBirth?: string; onNavigate: (path: string) => void }) {
  const [rewards, setRewards] = useState(getRewardsState)
  const [redeemPoints, setRedeemPoints] = useState(500)
  const [redeemMessage, setRedeemMessage] = useState('')
  const coupons = getAvailableCoupons()

  const birthdayOffer = useMemo(() => {
    if (!dateOfBirth) return { eligible: false as const, generated: false as const, code: '', expiry: '' }
    return generateBirthdayOffer(dateOfBirth)
  }, [dateOfBirth])

  const redeem = () => {
    const result = redeemRewardPoints(redeemPoints)
    setRedeemMessage(result.message)
    if (result.success && result.state) setRewards(result.state)
  }

  return (
    <div className="rewards-page">
      <section className="rewards-hero"><div><p>BAGGRABS ROYAL REWARDS</p><h1>Your loyalty, <em>beautifully rewarded.</em></h1><span>Earn on every collection and redeem towards your next BAGGRABS edit.</span></div><div className="reward-balance-card"><Crown size={24}/><p>AVAILABLE BALANCE</p><strong>{rewards.points.toLocaleString('en-IN')}</strong><span>Reward points</span><small>{rewards.level}</small></div></section>

      <section className="rewards-membership"><div><p>MEMBERSHIP LEVEL</p><h2>{rewards.level}</h2><span>Earn 1 point for every ₹100 spent.</span></div><div className="membership-progress"><div><i style={{ width: `${Math.min(100, rewards.points / 25)}%` }}/></div><span>{rewards.points} / 2,500 points to Royal Member</span></div></section>

      <section className="rewards-dashboard-grid">
        <div className="rewards-panel"><div className="rewards-panel-heading"><Sparkles size={18}/><div><p>AVAILABLE REWARD</p><h2>Redeem your points</h2></div></div><p>Redeem 500 points or more at checkout. Mock redemption rule: 500 points equals ₹250.</p><div className="points-redeem-control"><button onClick={() => setRedeemPoints(500)} className={redeemPoints === 500 ? 'active' : ''}>500 points</button><button onClick={() => setRedeemPoints(1000)} className={redeemPoints === 1000 ? 'active' : ''}>1,000 points</button></div><button className="rewards-primary" onClick={redeem}>Redeem {redeemPoints} Points <ArrowRight size={15}/></button>{redeemMessage && <p className="rewards-message">{redeemMessage}</p>}</div>
        <div className="rewards-panel birthday-panel"><div className="rewards-panel-heading"><CalendarDays size={18}/><div><p>BIRTHDAY SPECIAL</p><h2>{birthdayOffer.eligible ? 'Your birthday reward is ready' : 'Add your birthday date'}</h2></div></div>{birthdayOffer.eligible ? <><p className="birthday-coupon"><strong>{birthdayOffer.code}</strong><span>15% birthday saving</span></p><small>Generated once for this year. Valid until {birthdayOffer.expiry}.</small></> : <p>Add your date of birth in My Profile to receive eligible birthday offers.</p>}<button className="rewards-secondary" onClick={() => onNavigate('/account')}>Manage Birthday Date</button></div>
      </section>

      <section className="rewards-coupons"><div className="rewards-section-heading"><div><p>COUPON WALLET</p><h2>Active <em>offers</em></h2></div></div><div className="coupon-grid">{coupons.map((coupon) => <motion.article key={coupon.code} whileHover={{ y: -5 }}><TicketPercent size={20}/><p>{coupon.type === 'percentage' ? `${coupon.value}% OFF` : `₹${coupon.value} OFF`}</p><h3>{coupon.code}</h3><span>Minimum ₹{coupon.minimum.toLocaleString('en-IN')} · Expiry {coupon.expiry}</span><small>{coupon.usageLimit - coupon.used} use remaining</small></motion.article>)}</div></section>

      <section className="rewards-bogo"><div className="rewards-section-heading"><div><p>EXCLUSIVE PROMOTION</p><h2>Buy 1 Get 1 <em>offers</em></h2></div><button onClick={() => onNavigate('/bogo')}>View BOGO Deals <ArrowRight size={15}/></button></div><div className="bogo-preview-grid">{bogoOffers.map((offer) => <motion.article key={offer.id} whileHover={{ y: -5 }}><Gift size={20}/><p>{offer.collections.join(' · ')}</p><h3>{offer.title}</h3><span>{offer.description}</span><small>{offer.validity}</small></motion.article>)}</div></section>

      <section className="rewards-history"><div className="rewards-section-heading"><div><p>POINTS ACTIVITY</p><h2>Transaction <em>history</em></h2></div><History size={20}/></div><div className="reward-history-list">{rewards.transactions.map((transaction) => <div key={transaction.id}><span className={transaction.type}>{transaction.type === 'earned' ? '+' : ''}{transaction.points}</span><div><strong>{transaction.description}</strong><small>{transaction.date}</small></div>{transaction.type === 'earned' ? <Sparkles size={15}/> : <Check size={15}/>}</div>)}</div></section>
    </div>
  )
}
