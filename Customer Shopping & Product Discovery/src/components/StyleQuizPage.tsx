import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react'
import { shopProducts } from '../data/shopProducts'
import { saveStylePreferences } from '../data/auth'

export type StylePreferences = {
  fashionStyle: string
  outfits: string[]
  colours: string[]
  occasions: string[]
  fabrics: string[]
  budget: string
  fit: string
}

const questions: Array<{ key: 'fashionStyle' | 'outfits' | 'colours' | 'occasions' | 'fabrics' | 'budget' | 'fit'; title: string; subtitle: string; multiple: boolean; options: readonly string[]; images?: readonly string[] }> = [
  { key: 'fashionStyle', title: 'What is your preferred women’s fashion style?', subtitle: 'Choose the mood that feels most like you.', multiple: false, options: ['Traditional', 'Modern', 'Fusion', 'Minimalist', 'Elegant'], images: ['Traditional', 'Modern', 'Fusion', 'Minimalist', 'Elegant'] },
  { key: 'outfits', title: 'Which collections do you prefer?', subtitle: 'Select as many BAGGRABS collections as you love.', multiple: true, options: ['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics'] },
  { key: 'colours', title: 'Which colours speak to you?', subtitle: 'Choose your signature women’s wardrobe palette.', multiple: true, options: ['Emerald Green', 'Maroon', 'Black', 'Beige', 'Pink', 'Blue', 'Pastel shades', 'Other colours'] },
  { key: 'occasions', title: 'What do you shop for most?', subtitle: 'Tell us where your women’s wardrobe is going.', multiple: true, options: ['Daily Wear', 'Office Wear', 'Casual Outings', 'Weddings', 'Festivals', 'Parties'] },
  { key: 'fabrics', title: 'Which fabrics do you prefer?', subtitle: 'Choose the textures you naturally reach for.', multiple: true, options: ['Cotton', 'Silk', 'Georgette', 'Chanderi', 'Linen', 'Chiffon', 'Organza', 'Velvet'] },
  { key: 'budget', title: 'What is your preferred shopping budget?', subtitle: 'This helps refine your women’s collection edit.', multiple: false, options: ['Under ₹1,000', '₹1,000–₹2,500', '₹2,500–₹5,000', '₹5,000–₹10,000', 'Above ₹10,000'] },
  { key: 'fit', title: 'Which fit do you prefer?', subtitle: 'Choose your preferred drape and silhouette.', multiple: false, options: ['Regular', 'Slim', 'Relaxed', 'Flowing', 'Depends on the outfit'] },
]

const fashionImages: Record<string, string> = {
  Traditional: 'https://images.unsplash.com/photo-1583391733981-8c3bc5d8eb40?auto=format&fit=crop&w=700&q=85',
  Modern: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&q=85',
  Fusion: 'https://images.unsplash.com/photo-1609357607729-1bc9190e2e7c?auto=format&fit=crop&w=700&q=85',
  Minimalist: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&q=85',
  Elegant: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=85',
}

const emptyPreferences: StylePreferences = { fashionStyle: '', outfits: [], colours: [], occasions: [], fabrics: [], budget: '', fit: '' }

export default function StyleQuizPage({ onNavigate, onOpenProduct }: { onNavigate: (path: string) => void; onOpenProduct: (id: number) => void }) {
  const stored = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('baggrabs-style-quiz') ?? 'null') as StylePreferences | null } catch { return null }
  }, [])

  const [started, setStarted] = useState(Boolean(stored))
  const [step, setStep] = useState(0)
  const [preferences, setPreferences] = useState<StylePreferences>(stored ?? emptyPreferences)
  const [completed, setCompleted] = useState(Boolean(stored))
  const [validation, setValidation] = useState('')

  const question = questions[step]

  const getAnswer = () => preferences[question.key]
  const isSelected = (option: string) => {
    const answer = getAnswer()
    return Array.isArray(answer) ? answer.includes(option) : answer === option
  }

  const selectOption = (option: string) => {
    setValidation('')
    if (!question.multiple) {
      setPreferences((current) => ({ ...current, [question.key]: option }))
      return
    }
    setPreferences((current) => {
      const answer = current[question.key]
      const values = Array.isArray(answer) ? answer : []
      return { ...current, [question.key]: values.includes(option) ? values.filter((item) => item !== option) : [...values, option] }
    })
  }

  const canContinue = () => {
    const answer = getAnswer()
    return Array.isArray(answer) ? answer.length > 0 : Boolean(answer)
  }

  const next = () => {
    if (!canContinue()) {
      setValidation(question.multiple ? 'Please select at least one preference.' : 'Please select an answer to continue.')
      return
    }
    if (step < questions.length - 1) {
      setStep((current) => current + 1)
      setValidation('')
      return
    }
    localStorage.setItem('baggrabs-style-quiz', JSON.stringify(preferences))
    saveStylePreferences([preferences.fashionStyle, ...preferences.outfits, ...preferences.colours])
    setCompleted(true)
  }

  const retake = () => {
    setPreferences(emptyPreferences)
    setStep(0)
    setCompleted(false)
    setStarted(true)
    setValidation('')
  }

  const recommendations = useMemo(() => {
    if (!completed) return []
    return [...shopProducts].filter((product) => ['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics'].includes(product.category)).map((product) => {
      let score = 0
      if (preferences.outfits.some((outfit) => product.category === outfit)) score += 5
      if (preferences.occasions.some((occasion) => occasion === product.occasion || (occasion === 'Casual Outings' && product.occasion === 'Casual'))) score += 3
      if (preferences.colours.some((colour) => colour.toLowerCase().replace('emerald green', 'emerald') === product.colour.toLowerCase() || (colour === 'Pastel shades' && ['Pink', 'Blush', 'Beige'].includes(product.colour)))) score += 2
      if (preferences.fabrics.some((fabric) => product.fabric.toLowerCase().includes(fabric.toLowerCase()))) score += 2
      if (preferences.budget.includes('Under') && product.price < 1000) score += 2
      if (preferences.budget.includes('1,000') && product.price >= 1000 && product.price <= 2500) score += 2
      if (preferences.budget.includes('2,500') && product.price >= 2500 && product.price <= 5000) score += 2
      if (preferences.budget.includes('5,000') && product.price >= 5000 && product.price <= 10000) score += 2
      if (preferences.budget.includes('Above') && product.price > 10000) score += 2
      return { product, score }
    }).sort((a, b) => b.score - a.score).slice(0, 4).map((item) => item.product)
  }, [completed, preferences])

  if (!started) {
    return (
      <div className="style-quiz-page quiz-welcome">
        <div className="quiz-welcome-banner"><img src="https://images.unsplash.com/photo-1610189028781-d4f5a5b3a0b7?auto=format&fit=crop&w=1800&q=90" alt="Baggrabs personal style"/><div/></div>
        <motion.div className="quiz-welcome-copy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><p>THE BAGGRABS STYLE EDIT</p><h1>Discover Your <em>Personal Style.</em></h1><span>Seven thoughtful questions. One wardrobe that feels unmistakably yours.</span><button className="quiz-primary" onClick={() => setStarted(true)}>Start Quiz <ArrowRight size={17}/></button><button className="quiz-skip" onClick={() => { localStorage.setItem('baggrabs-style-quiz-skipped', 'true'); onNavigate('/') }}>Skip Quiz</button></motion.div>
      </div>
    )
  }

  if (completed) {
    const preferredCategories = preferences.outfits.join(', ') || 'A curated mix'
    return (
      <div className="style-quiz-page quiz-result">
        <div className="quiz-result-heading"><p>YOUR PERSONAL EDIT</p><h1>Style, <em>beautifully defined.</em></h1><span>Rule-based mock recommendations from your selected preferences.</span></div>
        <div className="quiz-profile"><div className="profile-signature"><Sparkles size={18}/><p>FASHION PERSONALITY</p><h2>{preferences.fashionStyle || 'Elegant Modern'}</h2><span>{preferredCategories}</span></div><div className="profile-preferences"><section><p>Favourite colours</p><div>{preferences.colours.map((item) => <span key={item}>{item}</span>)}</div></section><section><p>Preferred occasions</p><div>{preferences.occasions.map((item) => <span key={item}>{item}</span>)}</div></section><section><p>Fabrics & fit</p><div><span>{preferences.fabrics.join(', ')}</span><span>{preferences.fit}</span></div></section><section><p>Shopping budget</p><div><span>{preferences.budget}</span></div></section></div></div>
        <div className="quiz-recommendations"><div className="quiz-section-heading"><div><p>MATCHED FOR YOU</p><h2>Your Style <em>Recommendations</em></h2></div><button onClick={retake}><RotateCcw size={14}/> Retake Quiz</button></div><div className="quiz-product-grid">{recommendations.map((product) => <motion.article key={product.id} whileHover={{ y: -6 }}><button onClick={() => onOpenProduct(product.id)}><img src={product.image} alt={product.name}/><span>{product.category}</span></button><h3>{product.name}</h3><strong>₹{product.price.toLocaleString('en-IN')}</strong></motion.article>)}</div><button className="quiz-primary" onClick={() => onNavigate('/shop')}>Explore My Style <ArrowRight size={17}/></button></div>
      </div>
    )
  }

  return (
    <div className="style-quiz-page">
      <header className="quiz-header"><button onClick={() => onNavigate('/')}>BAGGRABS <small>Style Quiz</small></button><span>{step + 1} / {questions.length}</span></header>
      <div className="quiz-progress"><motion.i animate={{ width: `${((step + 1) / questions.length) * 100}%` }}/></div>
      <AnimatePresence mode="wait"><motion.main key={step} className="quiz-question" initial={{ opacity: 0, x: 35 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -35 }} transition={{ duration: 0.35 }}><p>QUESTION {String(step + 1).padStart(2, '0')}</p><h1>{question.title}</h1><span className="quiz-question-subtitle">{question.subtitle}</span>{question.multiple && <small className="quiz-multiple">Multiple selections</small>}<div className={`quiz-options ${question.images ? 'visual-options' : ''}`}>{question.options.map((option) => <button key={option} className={isSelected(option) ? 'active' : ''} onClick={() => selectOption(option)}>{question.images && <img src={fashionImages[option]} alt={option}/>}<span>{option}</span>{isSelected(option) && <i><Check size={15}/></i>}</button>)}</div>{validation && <p className="quiz-validation">{validation}</p>}</motion.main></AnimatePresence>
      <footer className="quiz-footer"><button className="quiz-back" disabled={step === 0} onClick={() => { setStep((current) => Math.max(0, current - 1)); setValidation('') }}><ArrowLeft size={16}/> Previous</button><button className="quiz-skip" onClick={() => { localStorage.setItem('baggrabs-style-quiz-skipped', 'true'); onNavigate('/') }}>Skip Quiz</button><button className="quiz-next" onClick={next}>{step === questions.length - 1 ? 'View My Style' : 'Next'} <ArrowRight size={16}/></button></footer>
    </div>
  )
}
