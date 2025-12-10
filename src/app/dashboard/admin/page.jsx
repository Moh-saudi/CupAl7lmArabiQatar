'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { getAllTeams, getTeamProfile } from '@/lib/firestore'
import { LogOut, Users, Shield, Search, ChevronRight } from 'lucide-react'

export default function AdminDashboard() {
    const [user, setUser] = useState(null)
    const [isAdmin, setIsAdmin] = useState(false)
    const [teams, setTeams] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const router = useRouter()

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser)
                // Check Admin Role
                const profile = await getTeamProfile(currentUser.uid)
                if (profile?.role === 'admin') {
                    setIsAdmin(true)
                    fetchTeams()
                } else {
                    router.push('/dashboard')
                }
            } else {
                router.push('/login')
            }
        })
        return () => unsubscribe()
    }, [router])

    const fetchTeams = async () => {
        try {
            const allTeams = await getAllTeams()
            setTeams(allTeams)
        } catch (error) {
            console.error('Error fetching teams:', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredTeams = teams.filter(team =>
        team.teamName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        team.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
            <div className="loader"></div>
        </div>
    )

    if (!isAdmin) return null

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem' }}>
            {/* Header */}
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '3rem',
                background: 'white',
                padding: '1.5rem 2rem',
                borderRadius: '1rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        padding: '0.75rem',
                        background: '#e0e7ff',
                        borderRadius: '0.75rem',
                        color: '#4f46e5'
                    }}>
                        <Shield size={28} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>لوحة التحكم الرئيسية</h1>
                        <p style={{ color: '#64748b' }}>إدارة الفرق والمسجلين</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => router.push('/dashboard')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            background: '#f1f5f9',
                            color: '#475569',
                            borderRadius: '0.5rem',
                            fontWeight: '600'
                        }}
                    >
                        العودة للوحة الفريق
                    </button>
                </div>
            </header>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <StatsCard title="إجمالي الفرق" value={teams.length} icon={<Users />} color="#4f46e5" />
                <StatsCard title="اللاعبين المسجلين" value="-" icon={<Users />} color="#10b981" />
            </div>

            {/* Search */}
            <div style={{ marginBottom: '2rem', position: 'relative' }}>
                <Search style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
                <input
                    type="text"
                    placeholder="بحث عن فريق..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '1rem 3rem 1rem 1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid #e2e8f0',
                        fontSize: '1rem',
                        outline: 'none',
                        transition: 'border-color 0.2s'
                    }}
                />
            </div>

            {/* Teams Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {filteredTeams.map(team => (
                    <motion.div
                        key={team.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            background: 'white',
                            padding: '1.5rem',
                            borderRadius: '1rem',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                            border: '1px solid #f1f5f9',
                            cursor: 'pointer',
                            transition: 'transform 0.2s, box-shadow 0.2s'
                        }}
                        whileHover={{ y: -5, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                        onClick={() => router.push(`/dashboard/admin/team/${team.id}`)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '50%',
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                overflow: 'hidden',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                {team.logoUrl ? (
                                    <img src={team.logoUrl} alt={team.teamName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <Users size={24} color="#cbd5e1" />
                                )}
                            </div>
                            <div style={{
                                padding: '0.25rem 0.75rem',
                                background: '#f0fdf4',
                                color: '#16a34a',
                                borderRadius: '1rem',
                                fontSize: '0.75rem',
                                fontWeight: '600'
                            }}>
                                نشط
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>{team.teamName || 'فريق بدون اسم'}</h3>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{team.email}</p>

                        <div style={{
                            paddingTop: '1rem',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'flex-end',
                            color: '#4f46e5',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            alignItems: 'center',
                            gap: '0.25rem'
                        }}>
                            عرض التفاصيل <ChevronRight size={16} />
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}

function StatsCard({ title, value, icon, color }) {
    return (
        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '1rem', borderRadius: '0.75rem', background: `${color}15`, color: color }}>
                {icon}
            </div>
            <div>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{title}</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b' }}>{value}</h3>
            </div>
        </div>
    )
}
