'use client'
import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Rocket } from 'lucide-react'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e) => {
    e.preventDefault()
    console.log('Attempting login with:', email)
    setLoading(true)
    setError('')
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      console.log('Login successful:', userCredential.user)
      router.push('/dashboard')
    } catch (err) {
      console.error('Login error:', err)
      setError('فشل تسجيل الدخول. تأكد من البريد الإلكتروني وكلمة المرور.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="auth-box"
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Rocket className="logo-icon" size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h2>تسجيل دخول الفرق</h2>
          <p>أدخل بيانات حساب الفريق للمتابعة</p>
        </div>

        {error && <div className="alert-error" style={{ background: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label>البريد الإلكتروني</label>
            <input
              className="input-field"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@team.com"
            />
          </div>
          <div className="form-group">
            <label>كلمة المرور</label>
            <input
              className="input-field"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary full-width" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <p>ليس لديك حساب؟ <Link href="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>سجل فريق جديد</Link></p>
        </div>
      </motion.div>
    </div>
  )
}
