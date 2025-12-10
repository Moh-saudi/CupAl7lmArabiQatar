'use client'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Trophy, Calendar, Users, ShieldCheck, ArrowRight, Award, Target, Zap, Star } from 'lucide-react'

export default function Home() {
  return (
    <main>
      <Navbar />

      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="hero-content"
          >
            <span className="badge">بطولة الحلم العربي - فئة U12 (2014-2015)</span>
            <h1>بطولة الحلم العربي <span className="highlight">تحت 12 سنة</span></h1>
            <p>انضم لأقوى بطولة كروية للناشئين في قطر. منصة احترافية لتسويق المواهب الشابة وإظهار قدراتهم أمام كشافة الأندية المحترفة.</p>
            <div className="hero-actions">
              <Link href="/register" className="btn btn-primary">سجل فريقك قبل يوم 17</Link>
              <Link href="#about" className="btn btn-outline">تفاصيل البطولة</Link>
            </div>
          </motion.div>
          {/* Decorative Elements */}
          <div className="hero-visual">
            <div className="glow-orb"></div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-grid">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="stat-card"
          >
            <div className="stat-number">8</div>
            <div className="stat-label">فرق مشاركة</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="stat-card"
          >
            <div className="stat-number">15</div>
            <div className="stat-label">لاعب لكل فريق</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="stat-card"
          >
            <div className="stat-number">40</div>
            <div className="stat-label">دقيقة زمن المباراة</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            viewport={{ once: true }}
            className="stat-card"
          >
            <div className="stat-number">9</div>
            <div className="stat-label">لاعبين (8 + حارس)</div>
          </motion.div>
        </div>
      </section>

      {/* Features / About Section */}
      <section id="about" className="section">
        <div className="container">
          <div className="section-header">
            <h2>نظام البطولة ومميزاتها</h2>
            <p>كل ما تحتاجه لإدارة فريقك والمنافسة بجدية في الدوحة</p>
          </div>
          <div className="grid">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <Card
                icon={<Trophy size={40} color="var(--accent)" />}
                title="بطولات احترافية"
                desc="تنظيم احترافي وجوائز قيمة للفرق الفائزة واللاعبين المتميزين في الدوحة، قطر."
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <Card
                icon={<Users size={40} color="var(--accent)" />}
                title="تسويق اللاعبين"
                desc="فرصة للاعبين الموهوبين للظهور أمام كشافة الأندية القطرية والعالمية."
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Card
                icon={<Calendar size={40} color="var(--accent)" />}
                title="مواعيد منظمة"
                desc="جداول مباريات واضحة ومحدثة عبر لوحة التحكم الخاصة بالفريق."
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <Card
                icon={<Target size={40} color="var(--gold)" />}
                title="تطوير المهارات"
                desc="برامج تدريبية متخصصة لتطوير مهارات اللاعبين والفرق المشاركة."
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <Card
                icon={<Award size={40} color="var(--gold)" />}
                title="جوائز قيمة"
                desc="جوائز مالية وكؤوس تذكارية للفائزين في جميع المستويات."
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              viewport={{ once: true }}
            >
              <Card
                icon={<Zap size={40} color="var(--gold)" />}
                title="إدارة ذكية"
                desc="نظام إدارة متطور يسهل متابعة الإحصائيات والنتائج لحظياً."
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="gallery-section">
        <div className="container">
          <div className="section-header">
            <h2>لحظات مميزة من البطولة</h2>
            <p>صور من المباريات والفعاليات السابقة</p>
          </div>
          <div className="gallery-grid">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="gallery-item"
            >
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.2rem', fontWeight: '700' }}>
                الملعب الرئيسي
              </div>
              <div className="gallery-overlay">
                <h4>ملعب البطولة في الدوحة</h4>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="gallery-item"
            >
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.2rem', fontWeight: '700' }}>
                لحظات الفوز
              </div>
              <div className="gallery-overlay">
                <h4>احتفالات اللاعبين بالفوز</h4>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="gallery-item"
            >
              <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.2rem', fontWeight: '700' }}>
                روح الفريق
              </div>
              <div className="gallery-overlay">
                <h4>التضامن والعمل الجماعي</h4>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <h2>آراء المشاركين</h2>
            <p>ماذا يقول اللاعبون والفرق عن تجربتهم</p>
          </div>
          <div className="grid">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="testimonial-card"
            >
              <div className="testimonial-text">
                "تجربة رائعة! البطولة منظمة بشكل احترافي والمنافسة قوية. حصلنا على فرصة للظهور أمام كشافة أندية كبرى."
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">م</div>
                <div className="author-info">
                  <h4>محمد العلي</h4>
                  <p>كابتن فريق النجوم</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="testimonial-card"
            >
              <div className="testimonial-text">
                "منصة ممتازة لتسويق اللاعبين الشباب. النظام سهل الاستخدام والدعم الفني متعاون جداً."
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">أ</div>
                <div className="author-info">
                  <h4>أحمد السعدي</h4>
                  <p>مدير فريق الأبطال</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="testimonial-card"
            >
              <div className="testimonial-text">
                "أفضل بطولة شاركنا فيها! التنظيم رائع والمرافق ممتازة. ننصح جميع الفرق بالمشاركة."
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">خ</div>
                <div className="author-info">
                  <h4>خالد المري</h4>
                  <p>لاعب فريق الصقور</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Conditions Section */}
      <section id="conditions" className="section alt-bg">
        <div className="container">
          <div className="section-header">
            <h2>شروط ومتطلبات البطولة</h2>
            <p>معلومات مهمة لجميع الفرق المشاركة في بطولة الحلم العربي U12</p>
          </div>

          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))' }}>
            {/* فئة اللاعبين */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <div className="card">
                <div className="icon-wrapper">
                  <Users size={35} color="var(--accent)" />
                </div>
                <h3>فئة اللاعبين U12</h3>
                <ul className="conditions-list" style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>مواليد <strong>2014 - 2015</strong></span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>مسموح بـ <strong>3 لاعبين</strong> من مواليد 2013</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>فحص بطاقة الهوية قبل كل مباراة</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* الزي الرسمي */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <div className="card">
                <div className="icon-wrapper">
                  <Award size={35} color="var(--accent)" />
                </div>
                <h3>الزي الرسمي</h3>
                <ul className="conditions-list" style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>تيشيرت + شورت (لون واحد موحد)</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>جرابات</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>كاسّارات (واقي الساق)</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>اعتماد الزي الأساسي والاحتياطي قبل البطولة</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* التسجيل والحضور */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <div className="card">
                <div className="icon-wrapper">
                  <Calendar size={35} color="var(--gold)" />
                </div>
                <h3>التسجيل والحضور</h3>
                <ul className="conditions-list" style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span><strong>التسجيل قبل يوم 17</strong> عبر منصة الحلم</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span>الحضور قبل <strong>45 دقيقة</strong> من المباراة</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span>بدء التصوير والتوثيق قبل المواجهة</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* الكشف المعتمد */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <div className="card">
                <div className="icon-wrapper">
                  <Trophy size={35} color="var(--gold)" />
                </div>
                <h3>الكشف المعتمد</h3>
                <ul className="conditions-list" style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span>إرسال كشف كامل بأسماء اللاعبين</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span>إرفاق صور الـ ID لكل لاعب</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span><strong>آخر موعد: قبل يوم 17</strong></span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--gold)' }} />
                    <span>تقديم كشف مطبوع عند الحضور</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* تفاصيل المباراة */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <div className="card">
                <div className="icon-wrapper">
                  <Zap size={35} color="var(--accent)" />
                </div>
                <h3>تفاصيل المباراة</h3>
                <ul className="conditions-list" style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>زمن المباراة: <strong>40 دقيقة</strong></span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>الاستراحة: <strong>5 دقائق</strong></span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>داخل الملعب: <strong>8 لاعبين + حارس</strong></span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>المباريات تُقام عصراً</span>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* الجهاز الفني */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              viewport={{ once: true }}
            >
              <div className="card">
                <div className="icon-wrapper">
                  <Target size={35} color="var(--accent)" />
                </div>
                <h3>الجهاز الفني</h3>
                <ul className="conditions-list" style={{ listStyle: 'none', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>المدرب ومساعده بلبس موحد</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>لبس خاص بالفريق</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>

          {/* Tournament Format Section */}
          <div style={{ marginTop: '4rem' }}>
            <div className="section-header">
              <h2>نظام البطولة</h2>
              <p>مراحل المنافسة وجدول المباريات</p>
            </div>

            <div className="split-layout">
              <div className="text-bloack">
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>التقسيم والمراحل</h3>
                <ul className="conditions-list">
                  <li><Star size={20} color="var(--accent)" /> <strong>8 فرق</strong> مقسمة إلى مجموعتين</li>
                  <li><Star size={20} color="var(--accent)" /> <strong>4 مباريات يومياً</strong> لمدة 3 أيام</li>
                  <li><Star size={20} color="var(--accent)" /> نصف النهائي: <strong>مباراتان - يوم واحد</strong></li>
                  <li><Star size={20} color="var(--accent)" /> المركز الثالث والرابع: <strong>يوم واحد</strong></li>
                  <li><Star size={20} color="var(--accent)" /> النهائي: <strong>يوم واحد</strong></li>
                  <li><Star size={20} color="var(--accent)" /> إجمالي عدد اللاعبين: <strong>15 لاعب لكل فريق</strong></li>
                </ul>
              </div>
              <div className="cta-block">
                <Trophy size={60} color="white" style={{ marginBottom: '1rem' }} />
                <h3>ابدأ رحلة البطولة</h3>
                <p>سجل فريقك الآن قبل يوم 17 وكن جزءاً من بطولة الحلم العربي U12</p>
                <Link href="/register" className="btn btn-accent">
                  سجل الآن <ArrowRight size={20} style={{ marginRight: '8px' }} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />

    </main>
  )
}

function Card({ icon, title, desc }) {
  return (
    <div className="card">
      <div className="icon-wrapper">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  )
}
