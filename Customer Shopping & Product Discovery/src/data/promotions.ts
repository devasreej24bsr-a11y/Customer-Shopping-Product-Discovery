import { shopProducts } from './shopProducts'

export type PromotionCoupon = {
  code: string
  type: 'percentage' | 'fixed'
  value: number
  minimum: number
  maximumDiscount?: number
  expiry: string
  usageLimit: number
  used: number
  collections?: string[]
}

export type RewardTransaction = {
  id: string
  type: 'earned' | 'redeemed'
  points: number
  description: string
  date: string
}

export type BogoOffer = {
  id: string
  title: string
  description: string
  validity: string
  collections: string[]
  productIds: number[]
}

const rewardKey = 'baggrabs-rewards'
const couponKey = 'baggrabs-promotions-coupons'
const birthdayKey = 'baggrabs-birthday-offer'

export const rewardRules = {
  pointsPerPurchaseRupee: 0.01,
  pointsPerRupeeRedeemed: 0.5,
  minimumRedemptionPoints: 500,
}

export const mockCoupons: PromotionCoupon[] = [
  { code: 'BAGGRABS10', type: 'percentage', value: 10, minimum: 5000, maximumDiscount: 1500, expiry: '2027-03-31', usageLimit: 3, used: 0, collections: ['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics'] },
  { code: 'ROYAL500', type: 'fixed', value: 500, minimum: 8000, maximumDiscount: 500, expiry: '2027-02-28', usageLimit: 2, used: 0 },
  { code: 'FESTIVE15', type: 'percentage', value: 15, minimum: 10000, maximumDiscount: 2500, expiry: '2027-04-30', usageLimit: 1, used: 0, collections: ['Sarees', 'Salwars'] },
]

export const bogoOffers: BogoOffer[] = [
  { id: 'bogo-saree', title: 'Saree Story Offer', description: 'Buy 1 saree and receive the lower-priced eligible saree at no extra cost.', validity: 'Valid until 31 March 2027', collections: ['Sarees'], productIds: shopProducts.filter((p) => p.category === 'Sarees').map((p) => p.id) },
  { id: 'bogo-salwar', title: 'Duo Salwar Edit', description: 'Buy 1 salwar and receive 50% off the second eligible salwar.', validity: 'Valid until 15 February 2027', collections: ['Salwars'], productIds: shopProducts.filter((p) => p.category === 'Salwars').map((p) => p.id) },
]

export const getRewardsState = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(rewardKey) ?? 'null')
    if (parsed) return parsed as { points: number; level: string; transactions: RewardTransaction[] }
  } catch {}
  return { points: 1250, level: 'Emerald Member', transactions: [
    { id: 'TX-1001', type: 'earned' as const, points: 420, description: 'Purchase reward — Order BG2026123456', date: '2026-12-01' },
    { id: 'TX-1002', type: 'earned' as const, points: 180, description: 'Welcome bonus', date: '2026-11-18' },
    { id: 'TX-1003', type: 'redeemed' as const, points: -250, description: 'Checkout redemption', date: '2026-11-05' },
  ] }
}

export const saveRewardsState = (state: { points: number; level: string; transactions: RewardTransaction[] }) => {
  localStorage.setItem(rewardKey, JSON.stringify(state))
}

export const earnPurchasePoints = (amount: number) => {
  const state = getRewardsState()
  const points = Math.floor(amount * rewardRules.pointsPerPurchaseRupee)
  const next = { ...state, points: state.points + points, transactions: [
    { id: `TX-${Date.now()}`, type: 'earned' as const, points, description: 'Purchase reward', date: new Date().toISOString().slice(0, 10) },
    ...state.transactions,
  ] }
  saveRewardsState(next)
  return next
}

export const redeemRewardPoints = (points: number) => {
  const state = getRewardsState()
  if (points < rewardRules.minimumRedemptionPoints || points > state.points) return { success: false, points: 0, value: 0, message: 'You do not have enough redeemable points.' }
  const value = Math.floor(points / rewardRules.pointsPerRupeeRedeemed)
  const next = { ...state, points: state.points - points, transactions: [
    { id: `TX-${Date.now()}`, type: 'redeemed' as const, points: -points, description: 'Points redeemed at checkout', date: new Date().toISOString().slice(0, 10) },
    ...state.transactions,
  ] }
  saveRewardsState(next)
  return { success: true, points, value, message: `${points} points redeemed successfully.`, state: next }
}

export const getAvailableCoupons = (): PromotionCoupon[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(couponKey) ?? 'null')
    if (Array.isArray(stored)) return stored as PromotionCoupon[]
  } catch {}
  localStorage.setItem(couponKey, JSON.stringify(mockCoupons))
  return mockCoupons
}

export const validatePromotionCoupon = (code: string, subtotal: number, collections: string[] = []) => {
  const coupon = getAvailableCoupons().find((item) => item.code === code.trim().toUpperCase())
  if (!coupon) return { success: false, discount: 0, message: 'This coupon is invalid.' }
  if (new Date(coupon.expiry).getTime() < Date.now()) return { success: false, discount: 0, message: 'This coupon has expired.' }
  if (coupon.used >= coupon.usageLimit) return { success: false, discount: 0, message: 'This coupon usage limit has been reached.' }
  if (subtotal < coupon.minimum) return { success: false, discount: 0, message: `Minimum order value is ₹${coupon.minimum.toLocaleString('en-IN')}.` }
  if (coupon.collections?.length && !collections.some((item) => coupon.collections?.includes(item))) return { success: false, discount: 0, message: 'This coupon is not valid for the selected collections.' }
  const discount = coupon.type === 'percentage'
    ? Math.round(subtotal * coupon.value / 100)
    : coupon.value
  return { success: true, discount: coupon.maximumDiscount ? Math.min(discount, coupon.maximumDiscount) : discount, message: 'Coupon applied successfully.' }
}

export const generateBirthdayOffer = (dateOfBirth: string) => {
  const today = new Date()
  const year = today.getFullYear()
  const key = `baggrabs-birthday-${year}-${dateOfBirth}`
  const existing = JSON.parse(localStorage.getItem(birthdayKey) ?? 'null') as { key: string; code: string; expiry: string } | null
  if (existing?.key === key) return { ...existing, generated: false }

  const birth = new Date(dateOfBirth)
  const eligible = birth.getMonth() === today.getMonth() && birth.getDate() === today.getDate()
  if (!eligible) return { eligible: false as const, generated: false as const, code: '', expiry: '' }

  const expiry = new Date(today)
  expiry.setDate(expiry.getDate() + 30)
  const offer = { key, code: `BIRTHDAY${year}`, expiry: expiry.toISOString().slice(0, 10), eligible: true as const, generated: true as const }
  localStorage.setItem(birthdayKey, JSON.stringify(offer))
  return offer
}

export const calculateBogoDiscount = (items: Array<{ productId: number; quantity: number }>) => {
  let discount = 0
  for (const offer of bogoOffers) {
    const eligiblePrices = items
      .filter((item) => offer.productIds.includes(item.productId))
      .flatMap((item) => Array.from({ length: Math.max(0, item.quantity) }, () => shopProducts.find((product) => product.id === item.productId)?.price ?? 0))
      .filter((price) => price > 0)
      .sort((first, second) => first - second)
    if (eligiblePrices.length >= 2) {
      if (offer.id === 'bogo-saree') {
        discount += eligiblePrices[0]
      }
      if (offer.id === 'bogo-salwar') {
        discount += Math.round(eligiblePrices[0] * 0.5)
      }
    }
  }
  return discount
}
