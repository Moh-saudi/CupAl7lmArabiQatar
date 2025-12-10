'use client'
import Link from 'next/link'
import Image from 'next/image'
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-content">
        <div className="footer-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <Image
              src="/el7lm-logo.png"
              alt="El7lm Logo"
              width={60}
              height={60}
              style={{ objectFit: 'contain' }}
            />
            <h3>بطولة الحلم - قطر</h3>
          </div>
          <p>منصة شاملة لتسويق اللاعبين وإدارة بطولات كرة القدم في الدوحة، قطر بالتعاون بين ميسك والحلم.</p>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <Facebook size={20} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <Instagram size={20} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <Twitter size={20} />
            </a>
          </div>
        </div>

        <div className="footer-section">
          <h4>روابط سريعة</h4>
          <Link href="/">الرئيسية</Link>
          <Link href="#about">عن البطولة</Link>
          <Link href="#conditions">الشروط والأحكام</Link>
          <Link href="/login">دخول الفرق</Link>
          <Link href="/register">تسجيل فريق جديد</Link>
        </div>

        <div className="footer-section">
          <h4>البطولة</h4>
          <Link href="#">جدول المباريات</Link>
          <Link href="#">النتائج والإحصائيات</Link>
          <Link href="#">الفرق المشاركة</Link>
          <Link href="#">الجوائز والتكريمات</Link>
        </div>

        <div className="footer-section">
          <h4>تواصل معنا</h4>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Phone size={18} color="var(--accent)" />
            <span dir="ltr" className="contact-info">+974 7054 2458</span>
          </p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={18} color="var(--accent)" />
            <span className="contact-info">INFO@EL7LM.COM</span>
          </p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={18} color="var(--accent)" />
            <span>الدوحة، قطر</span>
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2024 جميع الحقوق محفوظة - ميسك & الحلم | بطولة كرة القدم - الدوحة، قطر</p>
      </div>

    </footer>
  )
}
