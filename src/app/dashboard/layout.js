'use client'

import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Shield, Users, Settings, LogOut, FileText, Menu } from 'lucide-react'
import { getTeamProfile, saveTeamProfile } from '../../lib/firestore'

export default function DashboardLayout({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isSidebarOpen, setSidebarOpen] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (!authUser) {
        router.push('/login')
      } else {
        // Fetch Profile to check admin
        const profile = await getTeamProfile(authUser.uid)

        const userWithRole = { ...authUser, isAdmin: profile?.role === 'admin' }
        setUser(userWithRole)
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [router])

  const handleLogout = async () => {
    await signOut(auth)
    router.push('/login')
  }

  if (loading) return <div className="loading-screen" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>جاري التحميل...</div>

  if (!user) return null

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <Image
            src="/el7lm-logo.png"
            alt="El7lm Logo"
            width={40}
            height={40}
            style={{ objectFit: 'contain' }}
          />
          {isSidebarOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
              <span style={{ color: 'var(--accent)', fontWeight: '800', fontSize: '1.1rem' }}>الحلم</span>
              <span style={{ color: 'var(--gold)', fontWeight: '700', fontSize: '0.85rem' }}>ميسك</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          <NavItem href="/dashboard" icon={<Settings size={20} />} label="بيانات الفريق" isOpen={isSidebarOpen} active={pathname === '/dashboard'} />
          <NavItem href="/dashboard/players" icon={<Users size={20} />} label="إدارة اللاعبين" isOpen={isSidebarOpen} active={pathname === '/dashboard/players'} />
          <NavItem href="/dashboard/reports" icon={<FileText size={20} />} label="التقارير" isOpen={isSidebarOpen} active={pathname === '/dashboard/reports'} />
          {user?.isAdmin && (
            <NavItem href="/dashboard/admin" icon={<Shield size={20} />} label="لوحة الإدارة" isOpen={isSidebarOpen} active={pathname.includes('/dashboard/admin')} />
          )}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={20} />
            {isSidebarOpen && <span>تسجيل خروج</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-bar">
          <div className="start-items">
            <button className="toggle-btn" onClick={() => setSidebarOpen(!isSidebarOpen)}>
              <Menu size={24} color="#0f172a" />
            </button>
            <h2 className="page-title">{pathname === '/dashboard' ? 'لوحة القيادة' : 'إدارة النظام'}</h2>
          </div>

          <div className="user-profile">
            <div className="text-info">
              <span className="name">{user?.displayName || 'مدير الفريق'}</span>
              <span className="role">{user?.email || 'Admin'}</span>
            </div>
            <div className="avatar">
              {user?.displayName?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <div className="content-container">
          {children}
        </div>

        <footer className="main-footer">
          <p>© 2024 جميع الحقوق محفوظة - بطولة الحلم العربي U12</p>
          <div className="footer-links">
            <Link href="#">سياسة الخصوصية</Link>
            <Link href="#">الدعم الفني</Link>
          </div>
        </footer>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label, isOpen, active }) {
  return (
    <Link href={href} className={`nav-item ${active ? 'active' : ''}`}>
      <span className="icon">{icon}</span>
      {isOpen && <span className="label">{label}</span>}
    </Link>
  )
}
