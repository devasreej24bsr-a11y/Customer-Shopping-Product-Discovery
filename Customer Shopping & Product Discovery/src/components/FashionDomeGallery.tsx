import { useRef, useState, type PointerEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import './FashionDomeGallery.css'

type GalleryImage = {
  label: string
  image: string
}

type Props = {
  images: GalleryImage[]
  onExplore: () => void
}

const slots = [-2, -1, 0, 1, 2]

export default function FashionDomeGallery({ images, onExplore }: Props) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const dragStart = useRef<{ x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const activeImage = images[activeIndex]

  if (!activeImage) return null

  const selectImage = (index: number) => {
    setActiveIndex((index + images.length) % images.length)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    dragStart.current = { x: event.clientX, y: event.clientY }
    setIsDragging(true)
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current
    dragStart.current = null
    setIsDragging(false)
    if (!start) return

    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) < 38 || Math.abs(deltaX) < Math.abs(deltaY)) return

    suppressClick.current = true
    setActiveIndex((current) => (current + (deltaX < 0 ? 1 : -1) + images.length) % images.length)
    window.setTimeout(() => { suppressClick.current = false }, 0)
  }

  const cancelDrag = () => {
    dragStart.current = null
    setIsDragging(false)
  }

  return (
    <section className="fashion-dome-section" aria-labelledby="fashion-dome-heading">
      <header className="fashion-dome-heading">
        <p>THE BAGGRABS IMAGE HOUSE</p>
        <h2 id="fashion-dome-heading">A world of <em>craft & colour.</em></h2>
        <span>Explore the textures and stories behind our four collections.</span>
      </header>

      <p className="fashion-dome-instruction" id="fashion-dome-instruction">Drag or swipe to explore · Select an image to bring it forward</p>
      <div
        className={`fashion-dome-stage${isDragging ? ' is-dragging' : ''}`}
        role="group"
        aria-label="Interactive fashion image gallery"
        aria-describedby="fashion-dome-instruction"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={cancelDrag}
        onPointerLeave={cancelDrag}
      >
        {slots.map((slot) => {
          const index = (activeIndex + slot + images.length) % images.length
          const image = images[index]
          return (
            <motion.button
              type="button"
              key={`${slot}-${image.label}`}
              className={`fashion-dome-card fashion-dome-slot-${slot}`}
              aria-label={`Show ${image.label}`}
              aria-pressed={slot === 0}
              onClick={() => {
                if (suppressClick.current) {
                  suppressClick.current = false
                  return
                }
                selectImage(index)
              }}
              whileHover={slot === 0 ? undefined : { y: -7 }}
              transition={{ duration: 0.25 }}
            >
              <img src={image.image} alt="" loading="lazy" />
              <span>{image.label}</span>
            </motion.button>
          )
        })}
      </div>

      <div className="fashion-dome-controls">
        <button type="button" aria-label="Previous gallery image" onClick={() => selectImage(activeIndex - 1)}><ArrowLeft size={17} /></button>
        <div aria-live="polite"><strong>{String(activeIndex + 1).padStart(2, '0')}</strong><span> / {String(images.length).padStart(2, '0')} · {activeImage.label}</span></div>
        <button type="button" aria-label="Next gallery image" onClick={() => selectImage(activeIndex + 1)}><ArrowRight size={17} /></button>
        <button type="button" className="fashion-dome-explore" onClick={onExplore}>Explore Collections <ArrowRight size={15} /></button>
      </div>
    </section>
  )
}
