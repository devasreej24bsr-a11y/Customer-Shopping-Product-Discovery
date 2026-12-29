export type GiftCardDesign = 'Birthday' | 'Celebration' | 'Thank You' | 'Festive' | 'Minimal Luxury'

export type GiftCardRecord = {
  code: string
  amount: number
  balance: number
  status: 'Active' | 'Partially Redeemed' | 'Fully Redeemed' | 'Expired'
  design: GiftCardDesign
  recipientName: string
  recipientEmail: string
  senderName: string
  message: string
  createdAt: string
  expiresAt?: string
}

export type RedemptionRecord = {
  code: string
  amount: number
  previousBalance: number
  remainingBalance: number
  orderId: string
  redeemedAt: string
}

const cardsKey = 'baggrabs-gift-cards'
const redemptionsKey = 'baggrabs-gift-card-redemptions'

export const getGiftCards = (): GiftCardRecord[] => {
  try {
    const cards = JSON.parse(localStorage.getItem(cardsKey) ?? '[]')
    return Array.isArray(cards) ? cards : []
  } catch {
    return []
  }
}

export const saveGiftCards = (cards: GiftCardRecord[]) => {
  localStorage.setItem(cardsKey, JSON.stringify(cards))
}

export const getRedemptions = (): RedemptionRecord[] => {
  try {
    const records = JSON.parse(localStorage.getItem(redemptionsKey) ?? '[]')
    return Array.isArray(records) ? records : []
  } catch {
    return []
  }
}

export const saveRedemption = (record: RedemptionRecord) => {
  const existing = getRedemptions()
  localStorage.setItem(redemptionsKey, JSON.stringify([record, ...existing]))
}

export const generateGiftCardCode = () => {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'BGGC-'
  for (let index = 0; index < 12; index += 1) {
    code += index === 4 || index === 8 ? '-' : ''
    code += characters[Math.floor(Math.random() * characters.length)]
  }
  return code
}

export const createGiftCard = (input: Omit<GiftCardRecord, 'code' | 'balance' | 'status' | 'createdAt'>): GiftCardRecord => {
  const card: GiftCardRecord = {
    ...input,
    code: generateGiftCardCode(),
    balance: input.amount,
    status: 'Active',
    createdAt: new Date().toISOString(),
  }
  saveGiftCards([card, ...getGiftCards()])
  return card
}

export const validateAndRedeem = (code: string, orderId: string, payableAmount: number): {
  success: boolean
  message: string
  deducted: number
  remainingBalance: number
  status: GiftCardRecord['status']
} => {
  const normalized = code.trim().toUpperCase()
  const cards = getGiftCards()
  const card = cards.find((item) => item.code === normalized)

  if (!card) return { success: false, message: 'This gift card code is invalid.', deducted: 0, remainingBalance: 0, status: 'Expired' }
  if (card.expiresAt && new Date(card.expiresAt).getTime() < Date.now()) {
    card.status = 'Expired'
    saveGiftCards(cards)
    return { success: false, message: 'This gift card has expired.', deducted: 0, remainingBalance: card.balance, status: 'Expired' }
  }
  if (card.balance <= 0 || card.status === 'Fully Redeemed') {
    return { success: false, message: 'This gift card has a zero balance.', deducted: 0, remainingBalance: 0, status: 'Fully Redeemed' }
  }

  const purchaseAmount = Math.max(0, payableAmount)
  if (purchaseAmount <= 0) {
    return { success: false, message: 'There is no payable amount to redeem.', deducted: 0, remainingBalance: card.balance, status: card.status }
  }

  const previousBalance = card.balance
  const deducted = Math.min(previousBalance, purchaseAmount)
  const remainingBalance = previousBalance - deducted

  card.balance = remainingBalance
  card.status = remainingBalance === 0 ? 'Fully Redeemed' : 'Partially Redeemed'

  saveGiftCards(cards)
  saveRedemption({
    code: card.code,
    amount: deducted,
    previousBalance,
    remainingBalance,
    orderId,
    redeemedAt: new Date().toISOString(),
  })

  return {
    success: true,
    message: remainingBalance === 0
      ? 'Gift card applied. The full balance has now been used.'
      : `Gift card applied. Remaining balance: ₹${remainingBalance.toLocaleString('en-IN')}.`,
    deducted,
    remainingBalance,
    status: card.status,
  }
}

export const getGiftCardByCode = (code: string): GiftCardRecord | undefined =>
  getGiftCards().find((card) => card.code === code.trim().toUpperCase())

export const getGiftCardRedemptions = (code: string): RedemptionRecord[] =>
  getRedemptions().filter((record) => record.code === code.trim().toUpperCase())
