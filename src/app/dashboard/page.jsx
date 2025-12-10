'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Camera, Save, Trophy, Users, Calendar, Award, Upload } from 'lucide-react'
import { auth } from '../../lib/firebase'
import { saveTeamProfile, getTeamProfile } from '../../lib/firestore'
import { uploadImage } from '../../lib/firestore'
import { onAuthStateChanged } from 'firebase/auth'

export default function DashboardPage() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [profile, setProfile] = useState({
        teamName: '',
        logoUrl: '',
        country: '',
        city: '',
        branches: ''
    })
    const [customCity, setCustomCity] = useState('')
    const [showCustomCity, setShowCustomCity] = useState(false)
    const [logoFile, setLogoFile] = useState(null)
    const [logoPreview, setLogoPreview] = useState(null)

    // Countries and Cities Data
    const countriesWithCities = {
        'QA': {
            name: 'قطر',
            cities: ['الدوحة', 'الوكرة', 'الخور', 'الريان', 'أم صلال', 'الشمال', 'أخرى']
        },
        'SA': {
            name: 'السعودية',
            cities: ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'تبوك', 'أبها', 'الطائف', 'بريدة', 'حائل', 'أخرى']
        },
        'AE': {
            name: 'الإمارات',
            cities: ['دبي', 'أبو ظبي', 'الشارقة', 'عجمان', 'رأس الخيمة', 'الفجيرة', 'أم القيوين', 'أخرى']
        },
        'KW': {
            name: 'الكويت',
            cities: ['مدينة الكويت', 'حولي', 'الفروانية', 'الأحمدي', 'الجهراء', 'مبارك الكبير', 'أخرى']
        },
        'BH': {
            name: 'البحرين',
            cities: ['المنامة', 'المحرق', 'الرفاع', 'مدينة عيسى', 'مدينة حمد', 'سترة', 'أخرى']
        },
        'OM': {
            name: 'عمان',
            cities: ['مسقط', 'صلالة', 'صحار', 'نزوى', 'صور', 'البريمي', 'أخرى']
        },
        'EG': {
            name: 'مصر',
            cities: ['القاهرة', 'الإسكندرية', 'الجيزة', 'شبرا الخيمة', 'بورسعيد', 'السويس', 'الأقصر', 'أسوان', 'المنصورة', 'طنطا', 'أخرى']
        },
        'JO': {
            name: 'الأردن',
            cities: ['عمان', 'الزرقاء', 'إربد', 'العقبة', 'السلط', 'مادبا', 'أخرى']
        },
        'LB': {
            name: 'لبنان',
            cities: ['بيروت', 'طرابلس', 'صيدا', 'صور', 'جبيل', 'زحلة', 'أخرى']
        },
        'IQ': {
            name: 'العراق',
            cities: ['بغداد', 'البصرة', 'الموصل', 'أربيل', 'النجف', 'كربلاء', 'السليمانية', 'أخرى']
        },
        'OTHER': {
            name: 'أخرى',
            cities: ['أخرى']
        }
    }

    // Listen for Auth State
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser)
                // Load Data
                const data = await getTeamProfile(currentUser.uid)
                if (data) {
                    setProfile(data)
                    // Check if city is custom
                    if (data.country && data.city) {
                        const cities = countriesWithCities[data.country]?.cities || []
                        if (!cities.includes(data.city)) {
                            setShowCustomCity(true)
                            setCustomCity(data.city)
                        }
                    }
                }
            }
            setLoading(false)
        })
        return () => unsubscribe()
    }, [])

    const handleSave = async (e) => {
        e.preventDefault()
        if (!user) return
        setSaving(true)
        try {
            // Use custom city if "أخرى" is selected
            const finalCity = (profile.city === 'أخرى' && customCity) ? customCity : profile.city
            await saveTeamProfile(user.uid, { ...profile, city: finalCity })
            alert('✅ تم حفظ بيانات الفريق بنجاح')
        } catch (err) {
            alert('❌ حدث خطأ أثناء الحفظ')
            console.error(err)
        } finally {
            setSaving(false)
        }
    }

    const handleCountryChange = (e) => {
        const newCountry = e.target.value
        setProfile({ ...profile, country: newCountry, city: '' })
        setShowCustomCity(false)
        setCustomCity('')
    }

    const handleCityChange = (e) => {
        const newCity = e.target.value
        setProfile({ ...profile, city: newCity })
        if (newCity === 'أخرى') {
            setShowCustomCity(true)
        } else {
            setShowCustomCity(false)
            setCustomCity('')
        }
    }

    const handleLogoChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setLogoFile(file)
            setLogoPreview(URL.createObjectURL(file))
        }
    }

    const handleLogoUpload = async () => {
        if (!user || !logoFile) return
        try {
            setSaving(true)
            const logoUrl = await uploadImage(user.uid, logoFile, 'logos')
            setProfile({ ...profile, logoUrl })
            alert('✅ تم رفع اللوجو بنجاح')
            setLogoFile(null)
        } catch (error) {
            alert('❌ حدث خطأ أثناء رفع اللوجو')
            console.error(error)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '60vh',
                fontSize: '1.1rem',
                color: 'var(--text-secondary)'
            }}>
                جاري تحميل البيانات...
            </div>
        )
    }

    return (
        <div className="profile-wrapper">
            {/* Hero Cover with Gradient */}
            <div style={{
                height: '200px',
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)',
                width: '100%',
                borderRadius: '0 0 2rem 2rem',
                position: 'relative',
                overflow: 'hidden',
                marginBottom: '80px'
            }}>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
                    opacity: 1
                }}></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="container"
            >
                {/* Stats Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '3rem',
                    marginTop: '-100px'
                }}>
                    <StatsCard
                        icon={<Trophy size={28} color="var(--accent)" />}
                        title="حالة الفريق"
                        value="نشط"
                        color="var(--accent)"
                    />
                    <StatsCard
                        icon={<Users size={28} color="var(--gold)" />}
                        title="عدد اللاعبين"
                        value="0"
                        color="var(--gold)"
                    />
                    <StatsCard
                        icon={<Calendar size={28} color="var(--accent)" />}
                        title="المباريات"
                        value="قريباً"
                        color="var(--accent)"
                    />
                    <StatsCard
                        icon={<Award size={28} color="var(--gold)" />}
                        title="الترتيب"
                        value="-"
                        color="var(--gold)"
                    />
                </div>

                {/* Profile Form */}
                <form onSubmit={handleSave} className="profile-card" style={{
                    marginTop: '2rem'
                }}>

                    {/* Header / Identity */}
                    <div className="profile-header">
                        <div className="avatar-wrapper">
                            {logoPreview || profile.logoUrl ? (
                                <img src={logoPreview || profile.logoUrl} alt="Logo" className="avatar-img" />
                            ) : (
                                <div className="avatar-placeholder">
                                    <Camera size={32} opacity={0.5} />
                                </div>
                            )}
                            <input
                                type="file"
                                id="logo-upload"
                                hidden
                                accept="image/*"
                                onChange={handleLogoChange}
                            />
                            <label htmlFor="logo-upload" className="upload-btn" title="تحميل شعار">
                                <Upload size={16} />
                            </label>
                            {logoFile && (
                                <button
                                    type="button"
                                    onClick={handleLogoUpload}
                                    disabled={saving}
                                    style={{
                                        position: 'absolute',
                                        bottom: '-10px',
                                        right: '-10px',
                                        background: 'var(--accent)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '0.5rem 1rem',
                                        cursor: 'pointer',
                                        fontSize: '0.85rem',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                    }}
                                >
                                    {saving ? 'جاري الرفع...' : 'حفظ'}
                                </button>
                            )}
                        </div>
                        <div className="header-info">
                            <h2 className="team-name">{profile.teamName || 'اسم الفريق'}</h2>
                            <p className="team-status" style={{
                                background: 'linear-gradient(135deg, var(--accent) 0%, var(--gold) 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                                fontWeight: '700'
                            }}>بطولة الحلم العربي U12</p>
                        </div>
                    </div>

                    {/* Form Fields */}
                    <div className="form-content">
                        <div className="section-label" style={{
                            color: 'var(--accent)',
                            borderBottomColor: 'var(--accent)'
                        }}>بيانات الفريق الأساسية</div>
                        <div className="form-grid">
                            <div className="form-group span-2">
                                <label>اسم الفريق الرسمي</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={profile.teamName}
                                    onChange={e => setProfile({ ...profile, teamName: e.target.value })}
                                    placeholder="مثال: فريق الصقور"
                                    required
                                />
                            </div>

                            <div className="form-group span-2">
                                <label>رابط الشعار (URL)</label>
                                <input
                                    type="url"
                                    className="input-field"
                                    value={profile.logoUrl}
                                    onChange={e => setProfile({ ...profile, logoUrl: e.target.value })}
                                    placeholder="https://example.com/logo.png"
                                />
                            </div>

                            <div className="form-group">
                                <label>الدولة</label>
                                <select
                                    className="input-field"
                                    value={profile.country}
                                    onChange={handleCountryChange}
                                    required
                                    style={{ fontFamily: 'var(--font-cairo)' }}
                                >
                                    <option value="">اختر الدولة...</option>
                                    {Object.entries(countriesWithCities).map(([code, data]) => (
                                        <option key={code} value={code}>{data.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>المدينة</label>
                                <select
                                    className="input-field"
                                    value={profile.city}
                                    onChange={handleCityChange}
                                    required
                                    disabled={!profile.country}
                                    style={{ fontFamily: 'var(--font-cairo)' }}
                                >
                                    <option value="">
                                        {profile.country ? 'اختر المدينة...' : 'اختر الدولة أولاً'}
                                    </option>
                                    {profile.country && countriesWithCities[profile.country]?.cities.map((city, idx) => (
                                        <option key={idx} value={city}>{city}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Custom City Input */}
                            {showCustomCity && (
                                <div className="form-group span-2">
                                    <label>اسم المدينة</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        value={customCity}
                                        onChange={e => setCustomCity(e.target.value)}
                                        placeholder="أدخل اسم المدينة"
                                        required
                                        style={{ fontFamily: 'var(--font-cairo)' }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Info Box */}
                        <div style={{
                            background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.05) 0%, rgba(234, 179, 8, 0.05) 100%)',
                            border: '1px solid rgba(14, 165, 233, 0.2)',
                            borderRadius: 'var(--radius-md)',
                            padding: '1.5rem',
                            marginTop: '2rem'
                        }}>
                            <h4 style={{
                                color: 'var(--accent)',
                                marginBottom: '0.75rem',
                                fontSize: '1rem',
                                fontWeight: '700'
                            }}>📌 ملاحظات مهمة</h4>
                            <ul style={{
                                listStyle: 'none',
                                padding: 0,
                                color: 'var(--text-secondary)',
                                fontSize: '0.95rem',
                                lineHeight: '1.8'
                            }}>
                                <li>✓ تأكد من إدخال جميع البيانات بشكل صحيح</li>
                                <li>✓ رابط الشعار يجب أن يكون صالحاً وقابل للوصول</li>
                                <li>✓ سيتم استخدام هذه المعلومات في جميع مستندات البطولة</li>
                            </ul>
                        </div>

                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                                style={{
                                    background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)',
                                    boxShadow: '0 10px 30px rgba(14, 165, 233, 0.4)',
                                    opacity: saving ? 0.7 : 1,
                                    cursor: saving ? 'not-allowed' : 'pointer'
                                }}
                            >
                                <Save size={18} />
                                {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                            </button>
                        </div>
                    </div>
                </form>
            </motion.div>
        </div>
    )
}

function StatsCard({ icon, title, value, color }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -5 }}
            style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.3s ease',
                cursor: 'default'
            }}
        >
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '0.75rem'
            }}>
                <div style={{
                    padding: '0.75rem',
                    background: `${color}15`,
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    {icon}
                </div>
                <div>
                    <div style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '0.25rem'
                    }}>{title}</div>
                    <div style={{
                        fontSize: '1.5rem',
                        fontWeight: '800',
                        color: color
                    }}>{value}</div>
                </div>
            </div>
        </motion.div>
    )
}
