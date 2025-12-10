'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { getTeamProfile, getPlayers, deletePlayer } from '@/lib/firestore'
import { ArrowRight, User, Calendar, MapPin, Shield, Trash2, Edit } from 'lucide-react'

export default function AdminTeamView() {
    const params = useParams()
    const router = useRouter()
    const [team, setTeam] = useState(null)
    const [players, setPlayers] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            if (params.id) {
                try {
                    // Fetch Team Profile
                    const teamData = await getTeamProfile(params.id)
                    setTeam(teamData)

                    // Fetch Team Players
                    const teamPlayers = await getPlayers(params.id)
                    setPlayers(teamPlayers)
                } catch (error) {
                    console.error('Error loading team data:', error)
                } finally {
                    setLoading(false)
                }
            }
        }
        fetchData()
    }, [params.id])

    const handleDeletePlayer = async (playerId) => {
        if (confirm('هل أنت متأكد من حذف هذا اللاعب؟ لا يمكن التراجع عن هذا الإجراء.')) {
            try {
                await deletePlayer(params.id, playerId)
                setPlayers(prev => prev.filter(p => p.id !== playerId))
                alert('تم حذف اللاعب بنجاح')
            } catch (e) {
                alert('حدث خطأ أثناء الحذف')
            }
        }
    }

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="loader"></div>
        </div>
    )

    if (!team) return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h1>الفريق غير موجود</h1>
            <button onClick={() => router.back()}>عودة</button>
        </div>
    )

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem' }}>
            {/* Header / Nav */}
            <div style={{ marginBottom: '2rem' }}>
                <button
                    onClick={() => router.back()}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'none',
                        border: 'none',
                        color: '#64748b',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        marginBottom: '1rem'
                    }}
                >
                    <ArrowRight size={20} />
                    عودة للوحة الإدارة
                </button>

                <div style={{
                    background: 'white',
                    padding: '2rem',
                    borderRadius: '1rem',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2rem',
                    flexWrap: 'wrap'
                }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '1rem',
                        background: '#f1f5f9',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid #e2e8f0'
                    }}>
                        {team.logoUrl ? (
                            <img src={team.logoUrl} alt={team.teamName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <Shield size={40} color="#cbd5e1" />
                        )}
                    </div>

                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '0.5rem' }}>
                            {team.teamName || 'بدون اسم'}
                        </h1>
                        <div style={{ display: 'flex', gap: '1.5rem', color: '#64748b', fontSize: '0.95rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Shield size={16} /> مدير الفريق: {team.managerName || '-'}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapPin size={16} /> المنطقة: {team.region || '-'}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <User size={16} /> {players.length} لاعبين
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Players Grid */}
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '1.5rem' }}>قائمة اللاعبين</h2>

            {players.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', background: 'white', borderRadius: '1rem', color: '#94a3b8' }}>
                    لا يوجد لاعبين مسجلين لهذا الفريق
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {players.map(player => (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{
                                background: 'white',
                                borderRadius: '1rem',
                                padding: '1.5rem',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                border: '1px solid #f1f5f9',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '0.75rem',
                                    background: '#f8fafc',
                                    overflow: 'hidden'
                                }}>
                                    {player.image ? (
                                        <img src={player.image} alt={player.nameAr} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={24} color="#cbd5e1" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h3 style={{ fontWeight: 'bold', color: '#1e293b' }}>{player.nameAr || player.nameEn}</h3>
                                    <p style={{ fontSize: '0.85rem', color: '#64748b' }}>{player.position || 'لاعب'}</p>
                                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{player.nationality}</p>
                                </div>
                            </div>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                paddingTop: '1rem',
                                borderTop: '1px solid #f1f5f9'
                            }}>
                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                    ID: {player.qid || '-'}
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        onClick={() => handleDeletePlayer(player.id)}
                                        style={{
                                            background: '#fee2e2',
                                            color: '#ef4444',
                                            border: 'none',
                                            padding: '0.4rem',
                                            borderRadius: '0.5rem',
                                            cursor: 'pointer'
                                        }}
                                        title="حذف اللاعب"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}
