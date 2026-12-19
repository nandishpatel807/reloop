import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, Loader2, Recycle, ShieldCheck, QrCode, FileCheck2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const DEMO_ROLES = [
  { label: 'Admin', email: 'admin@reloop.local', password: 'password123' },
  { label: 'Outlet Manager', email: 'manager@reloop.local', password: 'password123' },
  { label: 'Staff', email: 'staff@reloop.local', password: 'password123' },
  { label: 'Customer', email: 'customer@reloop.local', password: 'password123' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(email, password)
      navigate(user.role === 'customer' ? '/portal' : '/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials or server status.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas-50">
      {/* Left Ambient Emerald Panel */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex flex-col justify-between p-12 text-white reloop-hero-gradient relative overflow-hidden"
      >
        {/* Subtle floating circular loop decoration */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="w-[460px] h-[460px] rounded-full border border-mint-400/15 absolute -right-32 -top-28 pointer-events-none"
        />
        <motion.div
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="w-72 h-72 rounded-full bg-mint-500/15 blur-3xl absolute left-10 bottom-16 pointer-events-none"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-mint-500/20 border border-mint-400/30 flex items-center justify-center">
            <Recycle className="w-5 h-5 text-mint-400" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">ReLoop</span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Smart Reusable Packaging Lifecycle & Return Management
          </h1>
          <p className="text-emerald-100/80 text-base leading-relaxed">
            Track physical containers from dispatch to customer return, hygiene inspection, and immutable deposit settlement across every outlet.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-2 text-xs text-emerald-100/90">
            <div className="flex items-center gap-2"><QrCode className="w-4 h-4 text-mint-400" /> QR Identity</div>
            <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-mint-400" /> Hygiene Gate</div>
            <div className="flex items-center gap-2"><FileCheck2 className="w-4 h-4 text-mint-400" /> Ledger Audit</div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-emerald-100/60">
          Webplanex Infotech Pvt Ltd • Industry Project Programme
        </p>
      </motion.section>

      {/* Right Login Card */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md reloop-card rounded-3xl p-8 sm:p-10"
        >
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-mint-100 text-brand-900 mb-5">
            Web Portal
          </span>
          <h2 className="text-3xl font-bold text-ink-900">Welcome back</h2>
          <p className="text-sm text-ink-500 mt-1.5 mb-7">Sign in to access your outlet workspace.</p>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-900 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@reloop.local"
                className="w-full px-4 py-3 rounded-xl border border-border-200 bg-white text-sm outline-none transition focus:border-mint-500 focus:ring-4 focus:ring-mint-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-900 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-border-200 bg-white text-sm outline-none transition focus:border-mint-500 focus:ring-4 focus:ring-mint-500/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-brand-900 transition"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer shadow-lg shadow-brand-900/20"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </motion.button>
          </form>

          {/* Local dev quick-fill chips */}
          <div className="mt-7 pt-5 border-t border-border-200">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 mb-2.5">
              Quick Demo Roles (Local Only)
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ROLES.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => {
                    setEmail(r.email)
                    setPassword(r.password)
                    setError('')
                  }}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border border-border-200 bg-canvas-50 text-ink-900 hover:border-mint-500 hover:bg-mint-100/50 transition cursor-pointer"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
