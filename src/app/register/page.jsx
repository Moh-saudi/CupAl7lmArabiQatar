'use client'
import { useState } from 'react'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { motion } from 'framer-motion'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleRegister = async (e) => {
    e.preventDefault()
    console.log('Attempting registration with:', email)

    if (password !== confirmPassword) {
      console.warn('Password mismatch')
      setError('كلمتا المرور غير متطابقتين')
      return
    }

    setLoading(true)
    setError('')
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      console.log('Registration successful:', userCredential.user)
      router.push('/dashboard')
    } catch (err) {
      console.error('Registration error:', err)
      let msg = 'فشل إنشاء الحساب.'
      if (err.code === 'auth/email-already-in-use') msg = 'البريد الإلكتروني مسجل مسبقاً.'
      if (err.code === 'auth/weak-password') msg = 'كلمة المرور ضعيفة جداً.'
      setError(msg)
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
          <UserPlus className="logo-icon" size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h2>تسجيل فريق جديد</h2>
          <p>ابدأ رحلتك في بطولات الحلم</p>
        </div>

        {error && <div className="alert-error" style={{ background: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleRegister} className="auth-form">
          <div className="form-group">
            <label>البريد الإلكتروني</label>
            <input
              className="input-field"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@team.com"
            />
          </div>
          <div className="form-group">
            <label>كلمة المرور</label>
            <input
              className="input-field"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div className="form-group">
            <label>تأكيد كلمة المرور</label>
            <input
              className="input-field"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary full-width" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'جاري التسجيل...' : 'إنشاء حساب'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <p>لديك حساب بالفعل؟ <Link href="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>تسجيل الدخول</Link></p>
        </div>
      </motion.div>
    </div>
  )
}
