import { useMemo, useState } from 'react'
import { ArrowRight, Star } from 'lucide-react'
import { shopProducts } from '../data/shopProducts'
import './CustomerReviewsPage.css'

type Props = {
  onNavigate: (path: string) => void
  onOpenProduct: (id: number) => void
}

const sampleReviews = [
  { name: 'Priya M.', rating: 5, text: 'The colour and drape were even more beautiful in person. It felt special for a family celebration.', productId: 1 },
  { name: 'Ananya K.', rating: 5, text: 'A graceful silhouette with thoughtful finishing. The fabric felt comfortable throughout the day.', productId: 2 },
  { name: 'Meera S.', rating: 4, text: 'Lovely festive detail and an easy fit. I would choose this edit again for an occasion.', productId: 3 },
  { name: 'Rhea D.', rating: 5, text: 'Elegant, well put together and very easy to style with understated jewellery.', productId: 4 },
  { name: 'Naina P.', rating: 4, text: 'The shades were rich and the piece felt beautifully tailored. The sizing guide was helpful.', productId: 5 },
  { name: 'Ishita R.', rating: 5, text: 'A refined outfit that works for both a celebration and an evening gathering.', productId: 6 },
]

export default function CustomerReviewsPage({ onNavigate, onOpenProduct }: Props) {
  const [rating, setRating] = useState('All ratings')
  const [sort, setSort] = useState('Highest rating')

  const average = shopProducts.length
    ? shopProducts.reduce((total, product) => total + product.rating, 0) / shopProducts.length
    : 0

  const reviews = useMemo(() => {
    const filtered = sampleReviews.filter((review) => rating === 'All ratings' || review.rating === Number(rating[0]))
    return [...filtered].sort((first, second) => sort === 'Highest rating'
      ? second.rating - first.rating
      : sort === 'Lowest rating'
        ? first.rating - second.rating
        : first.name.localeCompare(second.name))
  }, [rating, sort])

  return (
    <main className="reviews-page">
      <header className="reviews-hero">
        <p>THE BAGGRABS COMMUNITY</p>
        <h1>Customer <em>reviews.</em></h1>
        <span>Browse experience previews alongside the pieces they reference.</span>
        <button type="button" onClick={() => onNavigate('/shop')}>Continue shopping <ArrowRight size={16} /></button>
      </header>

      <section className="reviews-summary" aria-label="Rating summary">
        <div><strong>{average.toFixed(1)}</strong><span aria-label={`${average.toFixed(1)} out of 5`}>★★★★★</span><small>Average catalogue rating</small></div>
        <p>This storefront preview uses catalogue ratings and sample customer experience copy. Reviews are not claimed as independently verified.</p>
      </section>

      <div className="reviews-toolbar">
        <label><span>Filter</span><select value={rating} onChange={(event) => setRating(event.target.value)}><option>All ratings</option><option>5 stars</option><option>4 stars</option><option>3 stars</option></select></label>
        <label><span>Sort</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Highest rating</option><option>Lowest rating</option><option>Customer name</option></select></label>
      </div>

      <section className="reviews-grid" aria-live="polite">
        {reviews.map((review) => {
          const product = shopProducts.find((item) => item.id === review.productId)
          if (!product) return null
          return (
            <article className="review-card" key={`${review.name}-${review.productId}`}>
              <button className="review-product" type="button" onClick={() => onOpenProduct(product.id)}>
                <img src={product.image} alt="" loading="lazy" />
                <span><small>{product.category}</small><strong>{product.name}</strong></span>
              </button>
              <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill={index < review.rating ? 'currentColor' : 'none'} />)}</div>
              <blockquote>“{review.text}”</blockquote>
              <p>{review.name}</p>
            </article>
          )
        })}
      </section>
    </main>
  )
}
