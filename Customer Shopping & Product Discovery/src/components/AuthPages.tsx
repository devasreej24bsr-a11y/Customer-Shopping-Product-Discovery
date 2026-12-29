import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, ChevronLeft, Eye, EyeOff, Mail, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { setMockCustomer, saveStylePreferences, type MockCustomer } from '../data/auth'
import './AuthPages.css'

export type AuthProps = {
  onLogin: (customer: MockCustomer) => void
  onNavigate: (path: string) => void
  returnPath?: string
}

const AuthShell = ({ children, sideTitle, sideCopy }: { children: ReactNode; sideTitle: string; sideCopy: string }) => {
  const prefersReducedMotion = useReducedMotion()
  const transition = { duration: prefersReducedMotion ? 0 : 0.45, ease: 'easeOut' as const }

  return (
    <div className="auth-page">
      <motion.aside
        className="auth-editorial"
        initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.02 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={transition}
      >
        <div className="auth-editorial-overlay" />
        <div className="auth-editorial-copy">
          <p>BAGGRABS PRIVATE MEMBER</p>
          <h1>{sideTitle}</h1>
          <span>{sideCopy}</span>
        </div>
      </motion.aside>
      <motion.main
        className="auth-form-panel"
        initial={{ opacity: 0, x: prefersReducedMotion ? 0 : 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ ...transition, delay: prefersReducedMotion ? 0 : 0.08 }}
      >
        {children}
      </motion.main>
    </div>
  )
}

function AuthBrand() {
  return <div className="auth-brand-mark"><span>BAGGRABS</span><small>TRENDY BOUTIQUE</small></div>
}

function AuthPrimary({ children, type = 'button', onClick }: { children: ReactNode; type?: 'button' | 'submit'; onClick?: () => void }) {
  const prefersReducedMotion = useReducedMotion()
  return (
    <motion.button
      className="auth-primary"
      type={type}
      onClick={onClick}
      whileHover={prefersReducedMotion ? undefined : { y: -2, boxShadow: '0 12px 24px rgba(23, 75, 58, 0.18)' }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18 }}
    >
      {children}
    </motion.button>
  )
}

export function LoginPage({ onLogin, onNavigate, returnPath }: AuthProps) {
  const [method, setMethod] = useState<'password' | 'mobile'>('password')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [identifier, setIdentifier] = useState('')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const prefersReducedMotion = useReducedMotion()

  const login = (event: FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    const digits = identifier.replace(/\D/g, '')
    const normalizedMobile = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
    const isEmail = /^\S+@\S+\.\S+$/.test(identifier.trim())
    const isMobile = /^\d{10}$/.test(normalizedMobile) && !identifier.includes('@')

    if (method === 'password') {
      if (!isEmail && !isMobile) next.identifier = 'Enter a valid email address or 10-digit mobile number'
      if (password.length < 6) next.password = 'Password must contain at least 6 characters'
    } else if (!/^\d{10}$/.test(mobile)) {
      next.mobile = 'Enter a valid 10-digit mobile number'
    }

    setErrors(next)
    if (Object.keys(next).length) return

    if (method === 'mobile') {
      sessionStorage.setItem('baggrabs-remember-auth', String(remember))
      onNavigate('/otp')
      return
    }

    const customer: MockCustomer = {
      name: 'Priya Mehta',
      email: isEmail ? identifier.trim() : 'member@baggrabs.com',
      mobile: isMobile ? `+91 ${normalizedMobile}` : '+91 98765 43210',
    }
    sessionStorage.removeItem('baggrabs-remember-auth')
    setMockCustomer(customer, remember)
    onLogin(customer)
  }

  const continueWithGoogleDemo = () => {
    const customer: MockCustomer = { name: 'Priya Mehta', email: 'priya@gmail.com', mobile: '+91 98765 43210' }
    sessionStorage.removeItem('baggrabs-remember-auth')
    setMockCustomer(customer, remember)
    onLogin(customer)
  }

  return (
    <AuthShell sideTitle="Style, with a sense of belonging." sideCopy="Welcome to an intimate world of considered Indian fashion.">
      <button className="auth-back" type="button" onClick={() => onNavigate('/')}><ChevronLeft size={17} /> Back to Baggrabs</button>
      <AuthBrand />
      <div className="auth-heading">
        <p>MEMBER ACCESS</p>
        <h1>Welcome <em>back.</em></h1>
        <span>Sign in to continue your Baggrabs experience.</span>
      </div>
      <div className="auth-methods" role="group" aria-label="Sign-in method">
        <button type="button" aria-pressed={method === 'password'} className={method === 'password' ? 'active' : ''} onClick={() => { setMethod('password'); setErrors({}) }}>
          <Mail size={16} /> Email or mobile
        </button>
        <button type="button" aria-pressed={method === 'mobile'} className={method === 'mobile' ? 'active' : ''} onClick={() => { setMethod('mobile'); setErrors({}) }}>
          <Smartphone size={16} /> Mobile OTP
        </button>
      </div>
      <form className="auth-form" onSubmit={login} noValidate>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={method}
            className="auth-method-fields"
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          >
            {method === 'password' ? (
              <>
                <AuthField
                  label="Email or mobile number"
                  name="username"
                  value={identifier}
                  placeholder="name@example.com or 10-digit number"
                  autoComplete="username"
                  error={errors.identifier}
                  onChange={setIdentifier}
                />
                <AuthField
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  error={errors.password}
                  onChange={setPassword}
                  action={<button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
                />
              </>
            ) : (
              <AuthField
                label="Mobile number"
                name="mobile"
                value={mobile}
                placeholder="10-digit mobile number"
                inputMode="numeric"
                autoComplete="tel-national"
                error={errors.mobile}
                onChange={(value) => setMobile(value.replace(/\D/g, '').slice(0, 10))}
              />
            )}
          </motion.div>
        </AnimatePresence>
        <div className="auth-options">
          <label><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label>
          <button type="button" onClick={() => onNavigate('/forgot-password')}>Forgot password?</button>
        </div>
        <AuthPrimary type="submit">{method === 'mobile' ? 'Send OTP' : 'Sign In'} <ArrowRight size={18} /></AuthPrimary>
      </form>
      <div className="auth-demo-note" role="note">Demo experience only. No password is checked and no SMS or Google sign-in service is connected.</div>
      <div className="auth-divider"><span>or continue with</span></div>
      <motion.button
        className="google-button"
        type="button"
        onClick={continueWithGoogleDemo}
        whileHover={prefersReducedMotion ? undefined : { y: -1 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
      >
        <span aria-hidden="true">G</span> Continue with Google <small>Demo</small>
      </motion.button>
      <p className="auth-switch">New to Baggrabs? <button type="button" onClick={() => onNavigate('/register')}>Create an account</button></p>
      {returnPath && <p className="auth-return-note">After sign-in you will return to {returnPath}.</p>}
    </AuthShell>
  )
}

export function RegisterPage({ onNavigate }: AuthProps) {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', confirm: '', terms: false })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Full name is required'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address'
    if (!/^\d{10}$/.test(form.mobile)) next.mobile = 'Enter a valid 10-digit mobile number'
    if (form.password.length < 6) next.password = 'Password must contain at least 6 characters'
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match'
    if (!form.terms) next.terms = 'Please accept the terms and conditions'
    setErrors(next)
    if (!Object.keys(next).length) onNavigate('/welcome')
  }

  return (
    <AuthShell sideTitle="Begin a world of personal style." sideCopy="Create your member profile and discover the Baggrabs wardrobe.">
      <button className="auth-back" type="button" onClick={() => onNavigate('/')}><ChevronLeft size={17} /> Back to Baggrabs</button>
      <AuthBrand />
      <div className="auth-heading"><p>MEMBERSHIP</p><h1>Create your <em>account.</em></h1><span>A few details to begin your style journey.</span></div>
      <form className="auth-form register-form" onSubmit={submit} noValidate>
        <div className="auth-field-grid">
          <AuthField label="Full name" name="name" value={form.name} placeholder="Your full name" autoComplete="name" error={errors.name} onChange={(value) => setForm({ ...form, name: value })} />
          <AuthField label="Mobile number" name="mobile" value={form.mobile} placeholder="10-digit mobile number" inputMode="numeric" autoComplete="tel-national" error={errors.mobile} onChange={(value) => setForm({ ...form, mobile: value.replace(/\D/g, '').slice(0, 10) })} />
        </div>
        <AuthField label="Email address" name="email" type="email" value={form.email} placeholder="name@example.com" autoComplete="email" error={errors.email} onChange={(value) => setForm({ ...form, email: value })} />
        <AuthField label="Password" name="new-password" type={showPassword ? 'text' : 'password'} value={form.password} placeholder="Create password" autoComplete="new-password" error={errors.password} onChange={(value) => setForm({ ...form, password: value })} action={<button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>} />
        {form.password && <div className="password-strength" aria-label={`Password length indicator: ${strength === 1 ? 'weak' : strength === 2 ? 'good' : 'strong'}`}><div>{[1, 2, 3].map((level) => <span key={level} className={strength >= level ? 'active' : ''} />)}</div><small>{strength === 1 ? 'Weak' : strength === 2 ? 'Good' : 'Strong'}</small></div>}
        <AuthField label="Confirm password" name="confirm-password" type={showPassword ? 'text' : 'password'} value={form.confirm} placeholder="Repeat password" autoComplete="new-password" error={errors.confirm} onChange={(value) => setForm({ ...form, confirm: value })} />
        <label className="auth-terms">
          <input type="checkbox" checked={form.terms} onChange={(event) => setForm({ ...form, terms: event.target.checked })} />
          <span>I agree to the Terms &amp; Conditions and Privacy Policy.</span>
        </label>
        {errors.terms && <small className="auth-error" role="alert">{errors.terms}</small>}
        <AuthPrimary type="submit">Create Account <ArrowRight size={18} /></AuthPrimary>
      </form>
      <div className="auth-demo-note" role="note">Registration is a frontend demo; no account or password is stored.</div>
      <p className="auth-switch">Already a member? <button type="button" onClick={() => onNavigate('/login')}>Sign in</button></p>
    </AuthShell>
  )
}

export function OTPPage({ onNavigate, onLogin }: AuthProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [seconds, setSeconds] = useState(30)
  const [error, setError] = useState('')
  const [resendMessage, setResendMessage] = useState('')
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (!seconds) return
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  const fillFrom = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '')
    if (!digits) {
      const next = [...otp]
      next[index] = ''
      setOtp(next)
      return
    }
    const next = [...otp]
    digits.slice(0, 6 - index).split('').forEach((digit, offset) => { next[index + offset] = digit })
    setOtp(next)
    inputs.current[Math.min(index + digits.length, 5)]?.focus()
    setError('')
  }

  const verify = () => {
    if (otp.some((digit) => !digit)) {
      setError('Enter all six digits.')
      return
    }
    setError('')
    const customer: MockCustomer = { name: 'Priya Mehta', email: 'member@baggrabs.com', mobile: '+91 98765 43210' }
    const remember = sessionStorage.getItem('baggrabs-remember-auth') !== 'false'
    sessionStorage.removeItem('baggrabs-remember-auth')
    setMockCustomer(customer, remember)
    onLogin(customer)
  }

  return (
    <AuthShell sideTitle="A private moment, just for you." sideCopy="Your Baggrabs member experience begins here.">
      <button className="auth-back" type="button" onClick={() => onNavigate('/login')}><ChevronLeft size={17} /> Back to sign in</button>
      <AuthBrand />
      <div className="auth-heading">
        <p>MOBILE VERIFICATION</p>
        <h1>Enter your <em>OTP.</em></h1>
        <span>Enter any six digits to preview this local demo. No SMS is sent.</span>
      </div>
      <div className="otp-inputs" role="group" aria-label="Six-digit verification code">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(element) => { inputs.current[index] = element }}
            value={digit}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            aria-label={`OTP digit ${index + 1}`}
            aria-invalid={Boolean(error)}
            onChange={(event) => fillFrom(index, event.target.value)}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData('text')
              if (!/\d/.test(pasted)) return
              event.preventDefault()
              fillFrom(index, pasted)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !digit && index > 0) inputs.current[index - 1]?.focus()
              if (event.key === 'ArrowLeft' && index > 0) inputs.current[index - 1]?.focus()
              if (event.key === 'ArrowRight' && index < 5) inputs.current[index + 1]?.focus()
            }}
          />
        ))}
      </div>
      {error && <p className="auth-error otp-error" role="alert">{error}</p>}
      <AuthPrimary onClick={verify}>Verify OTP <ArrowRight size={18} /></AuthPrimary>
      <p className="otp-resend">
        {seconds ? `Resend available in 00:${String(seconds).padStart(2, '0')}` : <button type="button" onClick={() => { setSeconds(30); setResendMessage('Demo resend complete. No SMS was sent.') }}>Resend OTP</button>}
      </p>
      {resendMessage && <p className="auth-demo-note" role="status">{resendMessage}</p>}
    </AuthShell>
  )
}

export function ForgotPasswordPage({ onNavigate }: AuthProps) {
  const [stage, setStage] = useState<'identify' | 'reset' | 'success'>('identify')
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const prefersReducedMotion = useReducedMotion()

  const identify = (event: FormEvent) => {
    event.preventDefault()
    const digits = identity.replace(/\D/g, '')
    const normalizedMobile = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
    if (!/^\S+@\S+\.\S+$/.test(identity.trim()) && !/^\d{10}$/.test(normalizedMobile)) {
      setError('Enter a valid email address or 10-digit mobile number.')
      return
    }
    setError('')
    setStage('reset')
  }

  const reset = (event: FormEvent) => {
    event.preventDefault()
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    setStage('success')
  }

  const stageMotion = {
    initial: { opacity: 0, y: prefersReducedMotion ? 0 : 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: prefersReducedMotion ? 0 : -8 },
    transition: { duration: prefersReducedMotion ? 0 : 0.2 },
  }

  return (
    <AuthShell sideTitle="Restore access beautifully." sideCopy="A calm, considered way back to your Baggrabs experience.">
      <button className="auth-back" type="button" onClick={() => onNavigate('/login')}><ChevronLeft size={17} /> Back to sign in</button>
      <AuthBrand />
      <AnimatePresence mode="wait" initial={false}>
        {stage === 'identify' && (
          <motion.section key="identify" {...stageMotion}>
            <div className="auth-heading"><p>ACCOUNT RECOVERY</p><h1>Forgot your <em>password?</em></h1><span>Enter your email or mobile number to preview recovery.</span></div>
            <form className="auth-form" onSubmit={identify} noValidate>
              <AuthField label="Email or mobile" name="identity" value={identity} placeholder="name@example.com or 10-digit number" autoComplete="username" error={error} onChange={setIdentity} />
              <AuthPrimary type="submit">Continue <ArrowRight size={18} /></AuthPrimary>
            </form>
            <div className="auth-demo-note" role="note">Frontend demo only. No reset email or SMS is sent.</div>
          </motion.section>
        )}
        {stage === 'reset' && (
          <motion.section key="reset" {...stageMotion}>
            <div className="auth-heading"><p>RESET PASSWORD</p><h1>Create a new <em>password.</em></h1><span>This preview does not verify account ownership.</span></div>
            <form className="auth-form" onSubmit={reset} noValidate>
              <AuthField label="New password" name="new-password" type="password" value={password} placeholder="New password" autoComplete="new-password" onChange={setPassword} />
              <AuthField label="Confirm password" name="confirm-password" type="password" value={confirm} placeholder="Repeat password" autoComplete="new-password" onChange={setConfirm} />
              {error && <p className="auth-error" role="alert">{error}</p>}
              <AuthPrimary type="submit">Preview Reset <ArrowRight size={18} /></AuthPrimary>
            </form>
          </motion.section>
        )}
        {stage === 'success' && (
          <motion.section className="auth-success" key="success" {...stageMotion}>
            <div><Check size={27} /></div>
            <p>DEMO COMPLETE</p>
            <h1>Password reset <em>preview.</em></h1>
            <span>No account credentials were changed, and no reset message was sent.</span>
            <AuthPrimary onClick={() => onNavigate('/login')}>Return to Sign In <ArrowRight size={18} /></AuthPrimary>
          </motion.section>
        )}
      </AnimatePresence>
    </AuthShell>
  )
}

export function WelcomePage({ onNavigate }: AuthProps) {
  const [selected, setSelected] = useState<string[]>([])
  const preferences = ['Silk Sarees', 'Festive Salwars', 'Designer Salwar Materials', 'Premium Fabrics']
  const toggle = (value: string) => setSelected((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  const finish = () => { saveStylePreferences(selected); onNavigate('/style-quiz') }

  return (
    <AuthShell sideTitle="A wardrobe, chosen with you." sideCopy="Tell us what inspires you and shape a more personal Baggrabs experience.">
      <motion.div className="welcome-content" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <AuthBrand />
        <p>WELCOME TO BAGGRABS</p>
        <h1>Discover your <em>signature style.</em></h1>
        <span>Select the silhouettes you love.</span>
        <div className="style-options">
          {preferences.map((preference) => (
            <motion.button key={preference} type="button" className={selected.includes(preference) ? 'active' : ''} onClick={() => toggle(preference)} whileTap={{ scale: 0.98 }}>
              {selected.includes(preference) && <Check size={15} />} {preference}
            </motion.button>
          ))}
        </div>
        <AuthPrimary onClick={finish}>Start Style Quiz <ArrowRight size={18} /></AuthPrimary>
        <button className="welcome-skip" type="button" onClick={finish}>Skip for now</button>
      </motion.div>
    </AuthShell>
  )
}

function AuthField({
  label,
  name,
  type = 'text',
  value,
  placeholder,
  error,
  onChange,
  action,
  inputMode,
  autoComplete,
}: {
  label: string
  name: string
  type?: string
  value: string
  placeholder: string
  error?: string
  onChange: (value: string) => void
  action?: ReactNode
  inputMode?: 'email' | 'numeric' | 'text'
  autoComplete?: string
}) {
  const inputId = `auth-${name}`
  const errorId = `${inputId}-error`

  return (
    <div className="auth-field">
      <label htmlFor={inputId}><span>{label}</span></label>
      <div>
        <input
          id={inputId}
          name={name}
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        {action}
      </div>
      {error && <small id={errorId} role="alert">{error}</small>}
    </div>
  )
}
