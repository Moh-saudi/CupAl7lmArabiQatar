import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-container">
        <Link href="/" className="logo">
          <Image
            src="/el7lm-logo.png"
            alt="El7lm & Misk Logo"
            width={50}
            height={50}
            className="logo-icon"
            style={{ objectFit: 'contain' }}
          />
          <div className="logo-text">
            <span className="brand-dream">الحلم</span>
            <span className="brand-misk">ميسك</span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="nav-links desktop-only">
          <Link href="/">الرئيسية</Link>
          <Link href="#about">عن البطولة</Link>
          <Link href="#conditions">الشروط</Link>
          <Link href="#contact">تواصل معنا</Link>
        </div>

        <div className="nav-actions desktop-only">
          <Link href="/login" className="btn btn-accent">دخول الفرق</Link>
        </div>

        {/* Mobile Toggle */}
        <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X color="#0f172a" /> : <Menu color="#0f172a" />}
        </button>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mobile-menu"
        >
          <Link href="/" onClick={() => setIsOpen(false)}>الرئيسية</Link>
          <Link href="#about" onClick={() => setIsOpen(false)}>عن البطولة</Link>
          <Link href="#conditions" onClick={() => setIsOpen(false)}>الشروط</Link>
          <Link href="#contact" onClick={() => setIsOpen(false)}>تواصل معنا</Link>
          <Link href="/login" className="btn btn-accent full-width" onClick={() => setIsOpen(false)}>دخول الفرق</Link>
        </motion.div>
      )}


    </nav>
  )
}
