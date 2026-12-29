export type ShopProduct = {
  id: number
  name: string
  category: 'Sarees' | 'Salwars' | 'Salwar Materials' | 'Fabrics'
  price: number
  oldPrice: number
  rating: number
  sizes: string[]
  colour: string
  fabric: string
  occasion: string
  pattern?: string
  length?: string
  sleeveType?: string
  discount: number
  inStock: boolean
  popularity: number
  createdAt: number
  tag?: 'New Arrival' | 'Bestseller'
  image: string
  hover: string
}

export const shopProducts: ShopProduct[] = [
  { id: 1, name: 'Noor Zari Silk Saree', category: 'Sarees', price: 12990, oldPrice: 15990, rating: 4.9, sizes: ['Free Size'], colour: 'Emerald', fabric: 'Silk', occasion: 'Wedding', discount: 19, inStock: true, popularity: 98, createdAt: 12, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1619516388835-2b60acc4049e?auto=format&fit=crop&w=900&q=88' },
  { id: 2, name: 'Aara Hand-Embroidered Salwar', category: 'Salwars', price: 6490, oldPrice: 7990, rating: 4.8, sizes: ['S', 'M', 'L', 'XL'], colour: 'Ivory', fabric: 'Cotton Silk', occasion: 'Festive', discount: 19, inStock: true, popularity: 95, createdAt: 11, tag: 'New Arrival', image: 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1597983073540-684a10b15ab1?auto=format&fit=crop&w=900&q=88' },
  { id: 3, name: 'Mehreen Maroon Bridal Salwar', category: 'Salwars', price: 18990, oldPrice: 22990, rating: 4.9, sizes: ['XS', 'S', 'M', 'L'], colour: 'Maroon', fabric: 'Velvet', occasion: 'Wedding', discount: 17, inStock: true, popularity: 94, createdAt: 10, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1759840278381-bf7d5e332050?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1583391733981-8b530b760347?auto=format&fit=crop&w=900&q=88' },
  { id: 4, name: 'Mira Organza Ruffle Salwar Material', category: 'Salwar Materials', price: 8990, oldPrice: 10990, rating: 4.7, sizes: ['XS', 'S', 'M', 'L'], colour: 'Blush', fabric: 'Organza', occasion: 'Party', discount: 18, inStock: true, popularity: 90, createdAt: 9, image: 'https://images.unsplash.com/photo-1758278212585-c050f6ee5742?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1712852733629-c5b8194290e8?auto=format&fit=crop&w=900&q=88' },
  { id: 5, name: 'Saanjh Banarasi Silk Saree', category: 'Sarees', price: 14990, oldPrice: 18990, rating: 4.8, sizes: ['Free Size'], colour: 'Gold', fabric: 'Banarasi Silk', occasion: 'Festive', discount: 21, inStock: true, popularity: 92, createdAt: 8, tag: 'New Arrival', image: 'https://images.unsplash.com/photo-1610030468706-9a6dbad49b0a?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1616986491129-3e37cb654c82?auto=format&fit=crop&w=900&q=88' },
  { id: 6, name: 'Ishita Mirrorwork Fabric', category: 'Fabrics', price: 3490, oldPrice: 4990, rating: 4.6, sizes: ['Free Size'], colour: 'Maroon', fabric: 'Raw Silk', occasion: 'Wedding', discount: 30, inStock: true, popularity: 84, createdAt: 7, image: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1651509245753-d2f551efd1b7?auto=format&fit=crop&w=900&q=88' },
  { id: 7, name: 'Roop Chanderi Salwar Material', category: 'Salwar Materials', price: 5490, oldPrice: 6990, rating: 4.7, sizes: ['Free Size'], colour: 'Blue', fabric: 'Chanderi', occasion: 'Casual', discount: 21, inStock: true, popularity: 87, createdAt: 6, image: 'https://images.unsplash.com/photo-1712852733591-f28eb06e832d?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1758278212585-c050f6ee5742?auto=format&fit=crop&w=900&q=88' },
  { id: 8, name: 'Zoya Pearl Embellished Fabric', category: 'Fabrics', price: 2990, oldPrice: 3990, rating: 4.5, sizes: ['Free Size'], colour: 'Pearl', fabric: 'Silk', occasion: 'Party', discount: 25, inStock: true, popularity: 82, createdAt: 5, tag: 'New Arrival', image: 'https://images.unsplash.com/photo-1651509245753-d2f551efd1b7?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=900&q=88' },
  { id: 9, name: 'Naina Floral Organza Saree', category: 'Sarees', price: 7490, oldPrice: 9990, rating: 4.4, sizes: ['Free Size'], colour: 'Pink', fabric: 'Organza', occasion: 'Festive', discount: 25, inStock: false, popularity: 76, createdAt: 4, image: 'https://images.unsplash.com/photo-1610189013429-a703f4b245cf?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=88' },
  { id: 10, name: 'Tara Printed Chanderi Salwar Material', category: 'Salwar Materials', price: 5790, oldPrice: 6990, rating: 4.6, sizes: ['Free Size'], colour: 'Green', fabric: 'Chanderi', occasion: 'Casual', discount: 17, inStock: true, popularity: 79, createdAt: 3, image: 'https://images.unsplash.com/photo-1712852733629-c5b8194290e8?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1712852733591-f28eb06e832d?auto=format&fit=crop&w=900&q=88' },
  { id: 11, name: 'Leela Gota Patti Salwar', category: 'Salwars', price: 21990, oldPrice: 26990, rating: 4.9, sizes: ['XS', 'S', 'M', 'L'], colour: 'Gold', fabric: 'Georgette', occasion: 'Wedding', discount: 19, inStock: true, popularity: 96, createdAt: 2, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1597983073540-684a10b15ab1?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1759840278381-bf7d5e332050?auto=format&fit=crop&w=900&q=88' },
  { id: 12, name: 'Anaya Embellished Fabric', category: 'Fabrics', price: 4290, oldPrice: 4990, rating: 4.5, sizes: ['Free Size'], colour: 'Green', fabric: 'Silk', occasion: 'Festive', discount: 14, inStock: true, popularity: 81, createdAt: 1, image: 'https://images.unsplash.com/photo-1651509245753-d2f551efd1b7?auto=format&fit=crop&w=900&q=88', hover: 'https://images.unsplash.com/photo-1624516268152-1e48624026ed?auto=format&fit=crop&w=900&q=88' },
]
