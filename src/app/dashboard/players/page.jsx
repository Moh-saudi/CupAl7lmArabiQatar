'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { UserPlus, Trash2, Edit, X, Camera, Shield, LayoutGrid, Table as TableIcon } from 'lucide-react'
import { auth } from '../../../lib/firebase'
import { addPlayer, getPlayers, deletePlayer, updatePlayer, uploadImage } from '../../../lib/firestore'
import { onAuthStateChanged } from 'firebase/auth'

export default function PlayersPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [players, setPlayers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [viewMode, setViewMode] = useState('cards') // 'cards' or 'table'
  const [editingPlayer, setEditingPlayer] = useState(null)
  const fileInputRef = useRef(null)
  const editFileInputRef = useRef(null)

  const [newPlayer, setNewPlayer] = useState({
    nameAr: '', nameEn: '', nationality: '', qid: '', dob: '', image: null, imageFile: null
  })

  const [editPlayer, setEditPlayer] = useState({
    id: '', nameAr: '', nameEn: '', nationality: '', qid: '', dob: '', image: null, imageFile: null
  })

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser)
        refreshPlayers(currentUser.uid)
      } else {
        setLoading(false)
      }
    })
    return () => unsubscribe()
  }, [])

  const refreshPlayers = async (uid) => {
    try {
      const data = await getPlayers(uid)
      setPlayers(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setNewPlayer({ ...newPlayer, imageFile: file, image: URL.createObjectURL(file) })
    }
  }

  const handleEditImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setEditPlayer({ ...editPlayer, imageFile: file, image: URL.createObjectURL(file) })
    }
  }

  // Validation state
  const [errors, setErrors] = useState({})

  const validateForm = (data) => {
    const newErrors = {}

    // English Name Validation
    const englishRegex = /^[A-Za-z\s0-9]*$/
    if (!englishRegex.test(data.nameEn)) {
      newErrors.nameEn = 'يجب كتابة الاسم بالإنجليزية فقط'
    }

    // Nationality Validation
    if (!englishRegex.test(data.nationality)) {
      newErrors.nationality = 'يجب كتابة الجنسية بالإنجليزية فقط'
    }

    // QID Validation (Numeric and length check if needed, mainly numeric here)
    if (!/^\d+$/.test(data.qid)) {
      newErrors.qid = 'يجب أن يحتوي رقم QID على أرقام فقط'
    }

    // DOB Validation (>= 2011)
    if (data.dob) {
      const dobYear = new Date(data.dob).getFullYear()
      if (dobYear < 2011) {
        newErrors.dob = 'يجب أن يكون تاريخ الميلاد 2011 أو ما بعد'
      }
    }

    return newErrors
  }

  const handleAddPlayer = async (e) => {
    e.preventDefault()
    if (!user) return

    // Run validation
    const formErrors = validateForm(newPlayer)
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors)
      return
    }
    setErrors({}) // Clear errors if valid

    try {
      let imageURL = null
      if (newPlayer.imageFile) {
        imageURL = await uploadImage(user.uid, newPlayer.imageFile, 'players')
      }

      const playerData = {
        nameAr: newPlayer.nameAr,
        nameEn: newPlayer.nameEn,
        nationality: newPlayer.nationality,
        qid: newPlayer.qid,
        dob: newPlayer.dob,
        image: imageURL
      }

      await addPlayer(user.uid, playerData)
      await refreshPlayers(user.uid)
      setNewPlayer({ nameAr: '', nameEn: '', nationality: '', qid: '', dob: '', image: null, imageFile: null })
      setShowForm(false)
      alert('✅ تم إضافة اللاعب بنجاح')
    } catch (error) {
      console.error(error)
      alert('❌ حدث خطأ أثناء الإضافة')
    }
  }

  const handleEditClick = (player) => {
    setEditPlayer({
      id: player.id,
      nameAr: player.nameAr,
      nameEn: player.nameEn,
      nationality: player.nationality,
      qid: player.qid,
      dob: player.dob,
      image: player.image,
      imageFile: null
    })
    setEditingPlayer(player.id)
  }

  const handleUpdatePlayer = async (e) => {
    e.preventDefault()
    if (!user) return

    // Run validation
    const formErrors = validateForm(editPlayer)
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors)
      return
    }
    setErrors({}) // Clear errors if valid

    try {
      let imageURL = editPlayer.image
      if (editPlayer.imageFile) {
        imageURL = await uploadImage(user.uid, editPlayer.imageFile, 'players')
      }

      const playerData = {
        nameAr: editPlayer.nameAr,
        nameEn: editPlayer.nameEn,
        nationality: editPlayer.nationality,
        qid: editPlayer.qid,
        dob: editPlayer.dob,
        image: imageURL
      }

      await updatePlayer(user.uid, editPlayer.id, playerData)
      await refreshPlayers(user.uid)
      setEditingPlayer(null)
      alert('✅ تم تحديث بيانات اللاعب بنجاح')
    } catch (error) {
      console.error(error)
      alert('❌ حدث خطأ أثناء التحديث')
    }
  }

  const handleDelete = async (playerId) => {
    if (!confirm('هل أنت متأكد من حذف هذا اللاعب؟')) return
    try {
      await deletePlayer(user.uid, playerId)
      setPlayers(players.filter(p => p.id !== playerId))
      alert('✅ تم حذف اللاعب بنجاح')
    } catch (error) {
      alert('❌ حدث خطأ أثناء الحذف')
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
        جاري تحميل قائمة اللاعبين...
      </div>
    )
  }

  return (
    <div className="container">
      {/* Shared Datalist for Nationality */}
      <datalist id="countries">
        <option value="Qatar" />
        <option value="Saudi Arabia" />
        <option value="Egypt" />
        <option value="Kuwait" />
        <option value="UAE" />
        <option value="Bahrain" />
        <option value="Oman" />
        <option value="Jordan" />
        <option value="Palestine" />
        <option value="Lebanon" />
        <option value="Syria" />
        <option value="Iraq" />
        <option value="Yemen" />
        <option value="Sudan" />
        <option value="Libya" />
        <option value="Tunisia" />
        <option value="Algeria" />
        <option value="Morocco" />
        <option value="USA" />
        <option value="UK" />
        <option value="France" />
        <option value="Germany" />
        <option value="Spain" />
        <option value="Italy" />
        <option value="Brazil" />
        <option value="Argentina" />
        <option value="India" />
        <option value="Pakistan" />
        <option value="Philippines" />
        <option value="Indonesia" />
        <option value="Malaysia" />
        <option value="Turkey" />
        <option value="Iran" />
      </datalist>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-between"
        style={{ marginBottom: '2rem' }}
      >
        <div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>إدارة اللاعبين</h2>
          <p style={{ color: 'var(--text-secondary)' }}>أضف وإدارة بيانات اللاعبين للمشاركة في البطولات</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* View Toggle */}
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            background: 'white',
            padding: '4px',
            borderRadius: '8px',
            border: '1px solid var(--border-color)'
          }}>
            <button
              onClick={() => setViewMode('cards')}
              style={{
                padding: '0.5rem 1rem',
                border: 'none',
                borderRadius: '6px',
                background: viewMode === 'cards' ? 'var(--accent)' : 'transparent',
                color: viewMode === 'cards' ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 600
              }}
            >
              <LayoutGrid size={18} />
              كروت
            </button>
            <button
              onClick={() => setViewMode('table')}
              style={{
                padding: '0.5rem 1rem',
                border: 'none',
                borderRadius: '6px',
                background: viewMode === 'table' ? 'var(--accent)' : 'transparent',
                color: viewMode === 'table' ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 600
              }}
            >
              <TableIcon size={18} />
              جدول
            </button>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
            style={{
              background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)',
              boxShadow: '0 10px 30px rgba(14, 165, 233, 0.4)'
            }}
          >
            {showForm ? <X size={18} /> : <UserPlus size={18} />}
            {showForm ? 'إلغاء' : 'إضافة لاعب'}
          </button>
        </div>
      </motion.div>

      {/* Add Player Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-premium"
          style={{ marginBottom: '2rem' }}
        >
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent)' }}>تسجيل لاعب جديد</h3>
          <form onSubmit={handleAddPlayer}>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              <div className="image-upload-section" onClick={() => fileInputRef.current.click()}>
                {newPlayer.image ? (
                  <img src={newPlayer.image} alt="Preview" className="preview-image" />
                ) : (
                  <div className="upload-placeholder">
                    <Camera size={32} />
                    <span>رفع صورة</span>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  hidden
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="form-grid" style={{ flex: 1 }}>
                <div className="form-group">
                  <label>الاسم (عربي)</label>
                  <input className="input-field" type="text" required value={newPlayer.nameAr} onChange={e => setNewPlayer({ ...newPlayer, nameAr: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Name (English)</label>
                  <input className="input-field" type="text" required value={newPlayer.nameEn} onChange={e => setNewPlayer({ ...newPlayer, nameEn: e.target.value })} dir="ltr" />
                  {errors.nameEn && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.nameEn}</span>}
                </div>
                <div className="form-group">
                  <label>الجنسية</label>
                  <input
                    className="input-field"
                    list="countries"
                    required
                    value={newPlayer.nationality}
                    onChange={e => setNewPlayer({ ...newPlayer, nationality: e.target.value })}
                    placeholder="اختر أو اكتب الجنسية (English)"
                  />
                  {errors.nationality && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.nationality}</span>}
                </div>
                <div className="form-group">
                  <label>رقم البطاقة (QID)</label>
                  <input
                    className="input-field"
                    type="text"
                    inputMode="numeric"
                    pattern="\d*"
                    required
                    value={newPlayer.qid}
                    onChange={e => {
                      const val = e.target.value
                      if (val === '' || /^\d+$/.test(val)) {
                        setNewPlayer({ ...newPlayer, qid: val })
                      }
                    }}
                  />
                  {errors.qid && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.qid}</span>}
                </div>
                <div className="form-group">
                  <label>تاريخ الميلاد</label>
                  <input className="input-field" type="date" required value={newPlayer.dob} onChange={e => setNewPlayer({ ...newPlayer, dob: e.target.value })} />
                  {errors.dob && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.dob}</span>}
                </div>
              </div>
            </div>

            <div className="form-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>إلغاء</button>
              <button type="submit" className="btn btn-primary">حفظ البيانات</button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Edit Player Modal */}
      <AnimatePresence>
        {editingPlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '2rem'
            }}
            onClick={() => setEditingPlayer(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="card-premium"
              style={{
                maxWidth: '600px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ color: 'var(--accent)' }}>تعديل بيانات اللاعب</h3>
                <button
                  onClick={() => setEditingPlayer(null)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0.5rem',
                    display: 'flex'
                  }}
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleUpdatePlayer}>
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                  <div className="image-upload-section" onClick={() => editFileInputRef.current.click()}>
                    {editPlayer.image ? (
                      <img src={editPlayer.image} alt="Preview" className="preview-image" />
                    ) : (
                      <div className="upload-placeholder">
                        <Camera size={32} />
                        <span>رفع صورة</span>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={editFileInputRef}
                      hidden
                      accept="image/*"
                      onChange={handleEditImageUpload}
                    />
                  </div>

                  <div className="form-grid" style={{ flex: 1 }}>
                    <div className="form-group">
                      <label>الاسم (عربي)</label>
                      <input className="input-field" type="text" required value={editPlayer.nameAr} onChange={e => setEditPlayer({ ...editPlayer, nameAr: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Name (English)</label>
                      <input className="input-field" type="text" required value={editPlayer.nameEn} onChange={e => setEditPlayer({ ...editPlayer, nameEn: e.target.value })} dir="ltr" />
                      {errors.nameEn && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.nameEn}</span>}
                    </div>
                    <div className="form-group">
                      <label>الجنسية</label>
                      <input
                        className="input-field"
                        list="countries"
                        required
                        value={editPlayer.nationality}
                        onChange={e => setEditPlayer({ ...editPlayer, nationality: e.target.value })}
                        placeholder="اختر أو اكتب الجنسية (English)"
                      />
                      {errors.nationality && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.nationality}</span>}
                    </div>
                    <div className="form-group">
                      <label>رقم البطاقة (QID)</label>
                      <input
                        className="input-field"
                        type="text"
                        inputMode="numeric"
                        pattern="\d*"
                        required
                        value={editPlayer.qid}
                        onChange={e => {
                          const val = e.target.value
                          if (val === '' || /^\d+$/.test(val)) {
                            setEditPlayer({ ...editPlayer, qid: val })
                          }
                        }}
                      />
                      {errors.qid && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.qid}</span>}
                    </div>
                    <div className="form-group">
                      <label>تاريخ الميلاد</label>
                      <input className="input-field" type="date" required value={editPlayer.dob} onChange={e => setEditPlayer({ ...editPlayer, dob: e.target.value })} />
                      {errors.dob && <span style={{ color: 'red', fontSize: '0.85rem' }}>{errors.dob}</span>}
                    </div>
                  </div>
                </div>

                <div className="form-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingPlayer(null)}>إلغاء</button>
                  <button type="submit" className="btn btn-primary">حفظ التعديلات</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Players Grid/Table */}
      {players.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            border: '2px dashed var(--border-color)'
          }}
        >
          <Shield size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>لا يوجد لاعبين مسجلين</h3>
          <p style={{ color: 'var(--text-light)' }}>قم بإضافة لاعبين جدد للبدء</p>
        </motion.div>
      ) : viewMode === 'cards' ? (
        <div className="players-grid">
          {players.map((player, index) => (
            <PlayerCard
              key={player.id}
              player={player}
              index={index}
              onEdit={() => handleEditClick(player)}
              onDelete={() => handleDelete(player.id)}
            />
          ))}
        </div>
      ) : (
        <PlayersTable
          players={players}
          onEdit={handleEditClick}
          onDelete={handleDelete}
        />
      )}

      <style jsx>{`
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.5rem;
        }
        .image-upload-section {
          width: 140px;
          height: 140px;
          border: 2px dashed var(--border-color);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          overflow: hidden;
          transition: 0.2s;
        }
        .image-upload-section:hover {
          border-color: var(--accent);
          background-color: #f8fafc;
        }
        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-light);
        }
        .preview-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .players-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 2rem;
          margin-top: 2rem;
        }

        @media (max-width: 768px) {
          .players-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }
      `}</style>
    </div>
  )
}

function PlayerCard({ player, index, onEdit, onDelete }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      style={{
        background: 'linear-gradient(135deg, #4a1a7f 0%, #2d0c5e 100%)',
        borderRadius: '16px',
        padding: '10px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Card Border */}
      <div style={{
        border: '3px solid #00d4ff',
        borderRadius: '12px',
        overflow: 'hidden',
        background: 'rgba(74, 26, 127, 0.6)',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{
          background: 'rgba(0, 212, 255, 0.12)',
          borderBottom: '2px solid #00d4ff',
          padding: '14px 12px',
          textAlign: 'center'
        }}>
          <div style={{
            color: '#00d4ff',
            fontSize: '0.8rem',
            fontWeight: 800,
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            fontFamily: 'var(--font-cairo)',
            textShadow: '0 2px 8px rgba(0, 212, 255, 0.3)'
          }}>بطولة الحلم العربي - هوية لاعب</div>
        </div>

        {/* Country Bar */}
        <div style={{
          background: 'linear-gradient(135deg, #00d4ff 0%, #00a8cc 100%)',
          color: '#000',
          padding: '10px',
          textAlign: 'center',
          fontWeight: 900,
          fontSize: '0.9rem',
          letterSpacing: '2px',
          textTransform: 'uppercase'
        }}>قطر | QATAR</div>

        {/* Main Content */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '140px 1fr auto',
          gap: '16px',
          padding: '18px',
          background: 'rgba(255, 255, 255, 0.06)'
        }}>
          {/* Player Photo */}
          <div style={{
            width: '140px',
            height: '170px',
            background: 'white',
            border: '3px solid #00d4ff',
            borderRadius: '6px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 212, 255, 0.3)'
          }}>
            {player.image ? (
              <img src={player.image} alt={player.nameAr} style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }} />
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f5f5f5'
              }}>
                <Shield size={48} color="#999" />
              </div>
            )}
          </div>

          {/* Player Info */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-around',
            padding: '8px 4px'
          }}>
            <div style={{ marginBottom: '6px' }}>
              <div style={{
                color: '#00d4ff',
                fontSize: '0.68rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                marginBottom: '3px',
                fontFamily: 'var(--font-inter)',
                letterSpacing: '0.5px'
              }}>DOB</div>
              <div style={{
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 700,
                fontFamily: 'var(--font-cairo)',
                textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>{player.dob || 'N/A'}</div>
            </div>

            <div style={{ marginBottom: '6px' }}>
              <div style={{
                color: '#00d4ff',
                fontSize: '0.68rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                marginBottom: '3px',
                fontFamily: 'var(--font-inter)',
                letterSpacing: '0.5px'
              }}>الجنسية | NATIONALITY</div>
              <div style={{
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 700,
                fontFamily: 'var(--font-cairo)',
                textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>{player.nationality || 'غير محدد'}</div>
            </div>

            <div style={{ marginBottom: '6px' }}>
              <div style={{
                color: '#00d4ff',
                fontSize: '0.68rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                marginBottom: '3px',
                fontFamily: 'var(--font-inter)',
                letterSpacing: '0.5px'
              }}>TEAM</div>
              <div style={{
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 700,
                fontFamily: 'var(--font-cairo)',
                textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>2013</div>
            </div>

            <div style={{ marginBottom: '6px' }}>
              <div style={{
                color: '#00d4ff',
                fontSize: '0.68rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                marginBottom: '3px',
                fontFamily: 'var(--font-inter)',
                letterSpacing: '0.5px'
              }}>رقم الهوية | ID NUMBER</div>
              <div style={{
                color: 'white',
                fontSize: '0.85rem',
                fontWeight: 700,
                fontFamily: 'var(--font-inter)',
                letterSpacing: '1px',
                textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>{player.qid || 'N/A'}</div>
            </div>
          </div>

          {/* Logos Section */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px'
          }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '10px',
              background: 'rgba(0, 212, 255, 0.15)',
              border: '2px solid rgba(0, 212, 255, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              padding: '4px'
            }}>
              <Image
                src="/el7lm-logo.png"
                alt="El7lm Logo"
                width={46}
                height={46}
                style={{ objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>

        {/* Player Name Bar */}
        <div style={{
          background: 'linear-gradient(135deg, #00d4ff 0%, #00a8cc 100%)',
          padding: '12px 16px',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '0.7rem',
            color: '#000',
            fontWeight: 800,
            marginBottom: '3px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>الاسم | NAME</div>
          <div style={{
            fontSize: '1.1rem',
            fontWeight: 900,
            color: '#000',
            fontFamily: 'var(--font-cairo)'
          }}>{player.nameAr || player.nameEn}</div>
        </div>

        {/* Actions Overlay */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          display: 'flex',
          gap: '6px',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.3s',
          zIndex: 100
        }}>
          <button
            onClick={onEdit}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.95)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.2s'
            }}
            title="تعديل"
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--accent)'
              e.currentTarget.style.color = 'white'
              e.currentTarget.style.transform = 'scale(1.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.95)'
              e.currentTarget.style.color = 'inherit'
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            <Edit size={14} />
          </button>
          <button
            onClick={onDelete}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: 'none',
              background: 'rgba(255, 255, 255, 0.95)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.2s'
            }}
            title="حذف"
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#ef4444'
              e.currentTarget.style.color = 'white'
              e.currentTarget.style.transform = 'scale(1.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.95)'
              e.currentTarget.style.color = 'inherit'
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

function PlayersTable({ players, onEdit, onDelete }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="card-premium"
      style={{ padding: 0, overflow: 'hidden', marginTop: '2rem' }}
    >
      <div className="table-container" style={{ border: 'none' }}>
        <table className="modern-table">
          <thead>
            <tr>
              <th style={{ width: '60px' }}>#</th>
              <th style={{ width: '80px' }}>الصورة</th>
              <th>الاسم (عربي)</th>
              <th>الاسم (إنجليزي)</th>
              <th>الجنسية</th>
              <th>رقم QID</th>
              <th>تاريخ الميلاد</th>
              <th style={{ width: '120px' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player, index) => (
              <tr key={player.id}>
                <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{index + 1}</td>
                <td>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '2px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#f5f5f5'
                  }}>
                    {player.image ? (
                      <img src={player.image} alt={player.nameAr} style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }} />
                    ) : (
                      <Shield size={24} color="#999" />
                    )}
                  </div>
                </td>
                <td style={{ fontWeight: 600, fontFamily: 'var(--font-cairo)' }}>{player.nameAr || '-'}</td>
                <td style={{ fontFamily: 'var(--font-inter)' }}>{player.nameEn || '-'}</td>
                <td>{player.nationality || '-'}</td>
                <td style={{ fontFamily: 'var(--font-inter)', letterSpacing: '0.5px' }}>{player.qid || '-'}</td>
                <td>{player.dob || '-'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => onEdit(player)}
                      style={{
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.85rem'
                      }}
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => onDelete(player.id)}
                      style={{
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.85rem'
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}
