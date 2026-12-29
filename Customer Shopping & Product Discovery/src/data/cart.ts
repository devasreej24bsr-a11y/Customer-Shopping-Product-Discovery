import { shopProducts, type ShopProduct } from './shopProducts'

export type GiftDetails = {
  recipientName: string
  recipientContact: string
  recipientAddress: string
  message: string
  wrapping: 'Classic Emerald' | 'Antique Gold' | 'Celebration Floral' | 'None'
  wrappingCharge: number
}

export type OrderGiftWrap = {
  wrapping: Exclude<GiftDetails['wrapping'], 'None'>
  message: string
  charge: number
}

export type CartItem = {
  key: string
  productId: number
  quantity: number
  size: string
  colour: string
  gift?: GiftDetails
}

export const findProduct = (productId: number): ShopProduct =>
  shopProducts.find((product) => product.id === productId) ?? shopProducts[0]

export const getCartItems = (): CartItem[] => {
  try {
    const saved = JSON.parse(localStorage.getItem('baggrabs-cart') ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export const saveCartItems = (items: CartItem[]) => {
  localStorage.setItem('baggrabs-cart', JSON.stringify(items))
}

export const getCartCount = (items: CartItem[]) =>
  items.reduce((count, item) => count + item.quantity, 0)
