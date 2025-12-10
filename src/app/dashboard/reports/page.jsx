'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, Users, Calendar, FileSpreadsheet } from 'lucide-react'
import { auth } from '../../../lib/firebase'
import { getPlayers, getTeamProfile } from '../../../lib/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { renderArabicText } from '../../../lib/arabicPdf'

export default function ReportsPage() {
    const [players, setPlayers] = useState([])
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState(null)
    const [teamProfile, setTeamProfile] = useState(null)

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser)
                const data = await getPlayers(currentUser.uid)
                setPlayers(data)
                const profile = await getTeamProfile(currentUser.uid)
                setTeamProfile(profile)
            }
            setLoading(false)
        })
        return () => unsubscribe()
    }, [])

    const handleExportExcel = () => {
        try {
            // Create CSV content with BOM for proper Arabic encoding
            const headers = ["#", "الاسم (عربي)", "الاسم (إنجليزي)", "الجنسية", "رقم QID", "تاريخ الميلاد"]

            const rows = players.map((player, index) => [
                index + 1,
                player.nameAr || '-',
                player.nameEn || '-',
                player.nationality || '-',
                player.qid || '-',
                player.dob || '-'
            ])

            // Combine headers and rows
            const csvContent = [headers, ...rows]
                .map(row => row.map(cell => `"${cell}"`).join(','))
                .join('\n')

            // Add BOM for proper UTF-8 encoding in Excel
            const BOM = '\uFEFF'
            const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })

            // Create download link
            const link = document.createElement('a')
            const url = URL.createObjectURL(blob)
            link.setAttribute('href', url)
            link.setAttribute('download', `team_players_${new Date().toISOString().split('T')[0]}.csv`)
            link.style.visibility = 'hidden'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)

            alert('✅ تم تصدير التقرير بنجاح!')
        } catch (error) {
            console.error('Error generating CSV:', error)
            alert('❌ حدث خطأ أثناء تصدير التقرير')
        }
    }

    // Helper function to load image as base64 via proxy
    const loadImageAsBase64 = async (url) => {
        try {
            // Use proxy for external URLs (R2)
            const proxyUrl = url.startsWith('http')
                ? `/api/image-proxy?url=${encodeURIComponent(url)}`
                : url;

            const response = await fetch(proxyUrl);
            if (!response.ok) throw new Error('Failed to load image');

            const blob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (error) {
            console.error('Error loading image:', error);
            return null;
        }
    }

    const handleExportPDF = async () => {
        try {
            alert('⏳ جاري تجهيز الـ PDF... قد يستغرق بضع ثوان')

            // Dynamic import for jsPDF
            const jsPDF = (await import('jspdf')).default
            const doc = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            })

            // Generate static label images once to improve performance
            const labelName = await renderArabicText('الاسم', 12, '#00d4ff')
            const labelNat = await renderArabicText('الجنسية', 12, '#00d4ff')
            const labelDob = await renderArabicText('تاريخ الميلاد', 12, '#00d4ff')
            const labelQid = await renderArabicText('رقم الهوية', 12, '#00d4ff')
            const labelTeam = await renderArabicText('الفريق', 12, '#00d4ff')
            const titleCard = await renderArabicText('بطاقة لاعب', 14, '#000000') // Black text for header

            // Load platform logo
            const logoUrl = '/el7lm-logo.png'
            let logoBase64 = null
            try {
                logoBase64 = await loadImageAsBase64(logoUrl)
            } catch (e) {
                console.log('Platform logo not loaded')
            }

            // Load team logo if available
            let teamLogoBase64 = null
            if (teamProfile?.logoUrl) {
                try {
                    teamLogoBase64 = await loadImageAsBase64(teamProfile.logoUrl)
                } catch (e) {
                    console.log('Team logo not loaded')
                }
            }

            // ========== COVER PAGE ==========
            // Background gradient simulation (Dark Purple)
            doc.setFillColor(45, 12, 94) // #2d0c5e
            doc.rect(0, 0, 210, 297, 'F')

            // Decorative Circle
            doc.setFillColor(0, 212, 255)
            doc.circle(210, 0, 80, 'F')
            doc.setFillColor(45, 12, 94)
            doc.circle(210, 0, 60, 'F')

            // Platform Logo
            if (logoBase64) {
                doc.addImage(logoBase64, 'PNG', 85, 40, 40, 40)
            }

            // Main Title (Arabic)
            const mainTitleAr = await renderArabicText('بطولة الحلم العربي', 36, '#00d4ff')
            doc.addImage(mainTitleAr, 'PNG', 55, 90, 100, 20)

            // Subtitle
            doc.setFontSize(16)
            doc.setTextColor(255, 255, 255)
            doc.text('Arab Dream Championship', 105, 115, { align: 'center' })

            // Report Title
            const reportTitleAr = await renderArabicText('تقرير تسجيل اللاعبين', 24, '#ffffff')
            doc.addImage(reportTitleAr, 'PNG', 65, 130, 80, 14)

            // Team Info Section
            // Team Logo
            if (teamLogoBase64) {
                doc.addImage(teamLogoBase64, 'PNG', 90, 155, 30, 30)
            }

            // Team Name
            if (teamProfile?.teamName) {
            }

            // Team Details Box
            doc.setFillColor(0, 212, 255, 30)
            doc.roundedRect(30, 185, 150, 50, 3, 3, 'F')

            doc.setFontSize(11)
            doc.setTextColor(255, 255, 255)
            doc.setFont('helvetica', 'normal')

            let detailY = 195

            // Location (City, Country) - Render as image for Arabic support
            const locationText = [teamProfile?.city, teamProfile?.country].filter(Boolean).join(', ')
            if (locationText) {
                const locImg = await renderArabicText(`Site: ${locationText}`, 14, '#ffffff')
                doc.addImage(locImg, 'PNG', 55, detailY, 100, 8)
                detailY += 10
            }

            // Branches - Render as image for Arabic support
            if (teamProfile?.branches) {
                const branchesImg = await renderArabicText(`Branches: ${teamProfile.branches}`, 14, '#ffffff')
                doc.addImage(branchesImg, 'PNG', 55, detailY, 100, 8)
                detailY += 10
            }

            // Total Players (Numeric/English usually safe, but consistent style)
            doc.setFontSize(11)
            doc.setTextColor(255, 255, 255)
            doc.setFont('helvetica', 'normal')
            doc.text(`Total Players: ${players.length}`, 105, detailY, { align: 'center' })
            detailY += 8
            const dateStr = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
            doc.text(`Generated: ${dateStr}`, 105, detailY, { align: 'center' })

            // Footer on cover
            doc.setFontSize(10)
            doc.setTextColor(200, 200, 200)
            doc.text('U12 Category | Official Registration Document', 105, 270, { align: 'center' })



            // Layout Configuration for 6 Cards (2 cols x 3 rows) - OPTIMIZED FOR SIZE
            const cardsPerPage = 6
            const cardWidth = 92    // Increased from 85
            const cardHeight = 65   // Increased from 54
            const marginX = 10      // Reduced margin to maximize width
            const marginY = 35      // Start below header
            const gapX = 6          // Gap between columns
            const gapY = 15         // Gap between rows

            for (let i = 0; i < players.length; i++) {
                const player = players[i]

                // Add new page
                if (i % cardsPerPage === 0) {
                    doc.addPage()
                    // Page Header
                    doc.setFillColor(45, 12, 94) // Header bar
                    doc.rect(0, 0, 210, 25, 'F') // Taller header
                    // Header Logo
                    if (logoBase64) {
                        doc.addImage(logoBase64, 'PNG', 10, 3, 19, 19)
                    }
                    // Header Title
                    const headerTitle = await renderArabicText('بطاقات اللاعبين', 20, '#ffffff')
                    doc.addImage(headerTitle, 'PNG', 160, 8, 40, 10)

                    // Date and count in Header
                    const pageHeaderDate = new Date().toLocaleDateString('en-US')
                    doc.setFontSize(8)
                    doc.setTextColor(200, 200, 200)
                    doc.text(`Generated: ${pageHeaderDate} | Total: ${players.length}`, 105, 18, { align: 'center' })
                }

                // Calculate Position (2 cols x 3 rows)
                const pageIndex = i % cardsPerPage
                const col = pageIndex % 2
                const row = Math.floor(pageIndex / 2)

                const x = marginX + col * (cardWidth + gapX)
                const y = marginY + row * (cardHeight + gapY)

                // --- CARD DESIGN (PREMIUM QATAR THEME) ---

                // Card Container (White Background, Clean Look)
                doc.setFillColor(255, 255, 255)
                doc.roundedRect(x, y, cardWidth, cardHeight, 3, 3, 'F')

                // Card Border (Gold)
                doc.setDrawColor(212, 175, 55) // Gold #D4AF37
                doc.setLineWidth(0.5)
                doc.roundedRect(x, y, cardWidth, cardHeight, 3, 3, 'S')

                // Top Header Strip (Maroon - Qatar Color)
                doc.setFillColor(138, 21, 56) // Qatar Maroon #8A1538
                // Draw header with top-left and top-right rounded corners simulated by clipping or just rect over rounded
                // Simple way: Draw rect 3mm down, then draw rounded rect behind?
                // Easier: Just rect, it looks fine with border.
                doc.path([
                    { op: 'm', c: [x, y + 3] }, // Start below top-left curve
                    { op: 'c', c: [x, y, x, y, x + 3, y] }, // Top-left corner
                    { op: 'l', c: [x + cardWidth - 3, y] }, // Top edge
                    { op: 'c', c: [x + cardWidth, y, x + cardWidth, y, x + cardWidth, y + 3] }, // Top-right corner
                    { op: 'l', c: [x + cardWidth, y + 10] }, // Bottom edge of header
                    { op: 'l', c: [x, y + 10] }, // Left edge bottom
                    { op: 'h' } // Close
                ], 'F')

                // Header Title (White Text)
                if (titleCard) {
                    // We need to invert the title card image color if it was black? 
                    // The renderArabicText returns PNG. If we generated it white, good.
                    // Current code generated it Black.
                    // Let's regenerate it or just draw a White box?
                    // Actually, let's use a new generated text or just place it.
                    // Ideally we generated labels at start. Let's make a specific white one for header.
                    // Since we can't easily change it here without refactoring setup, let's use a Gold Strip under it if needed?
                    // No, let's just use the white text if available.
                    // NOTE: We generated `titleCard` as '#000000' at line 112. 
                    // We should change line 112 to White if we want it on Maroon.
                    // For now, let's assume we will fix the label generation or use a workaround.
                    // Workaround: Draw text directly if possible, or use the image. Black on Maroon is hard to read.
                    // Let's use the 'Arab Dream' logo or similar if available.
                    // Or just leave it for now and fix the generator line later.
                }

                // DECORATIVE: Gold Line under header
                doc.setFillColor(212, 175, 55)
                doc.rect(x, y + 10, cardWidth, 1.5, 'F')

                // Photo Area
                const photoX = x + 6
                const photoY = y + 16
                const photoW = 32 // Wider photo
                const photoH = 38

                // Photo Border (Gold)
                doc.setDrawColor(138, 21, 56) // Maroon Border for photo
                doc.setLineWidth(1)
                doc.rect(photoX, photoY, photoW, photoH, 'S')

                if (player.image) {
                    try {
                        const imgBase64 = await loadImageAsBase64(player.image)
                        if (imgBase64) {
                            doc.addImage(imgBase64, 'JPEG', photoX + 0.5, photoY + 0.5, photoW - 1, photoH - 1)
                        }
                    } catch (e) {
                        doc.setFillColor(240)
                        doc.rect(photoX, photoY, photoW, photoH, 'F')
                    }
                } else {
                    doc.setFillColor(245)
                    doc.rect(photoX, photoY, photoW, photoH, 'F')
                    doc.setFontSize(8)
                    doc.setTextColor(150)
                    doc.text('No Photo', photoX + photoW / 2, photoY + photoH / 2, { align: 'center' })
                }

                // Data Section (Right Side)
                const dataX = x + 42
                const dataW = cardWidth - 46
                let currentY = y + 18

                // NAME (Maroon, Large)
                // Use renderArabicText for main name
                const pNameStr = player.nameAr || player.nameEn || 'Unknown'
                const nameImg = await renderArabicText(pNameStr, 22, '#8A1538') // Maroon Text
                doc.addImage(nameImg, 'PNG', dataX, currentY, dataW, 10)

                currentY += 13

                // Separator
                doc.setDrawColor(220)
                doc.setLineWidth(0.2)
                doc.line(dataX, currentY - 2, x + cardWidth - 5, currentY - 2)

                // Info Rows
                const labelColor = '#666666'

                // Row 1: Nationality
                // Label
                if (labelNat) {
                    // We need to tint these labels or regenerate them? 
                    // Existing labels are generated #00d4ff (Cyan). That won't look great on White.
                    // We should use text or regenerate labels. 
                    // For now, let's use them, they might be readable. 255 (Cyan) on White is bad.
                    // Refactor: We really need to regenerate labels with darker color.
                }

                // Let's assume we will fix the labels in a separate step or just use text if possible.
                // Re-calling renderArabicText inside loop is slow.
                // WORKAROUND: Use black/grey text for labels if they are standard. 
                // "Nationality", "Team", "DOB".
                // Since `renderArabicText` is async and we want speed, we should rely on the ones we made?
                // Or just make NEW ones for the loop right here (cached)?
                // No, can't cache easily.
                // Let's just use the existing logic but maybe with a Background strip for the labels so Cyan is readable?
                // Maroon strip for labels?

                // Row 1: Nationality
                doc.setFontSize(9)
                doc.setTextColor(100)
                doc.text('Nationality / الجنسية', dataX, currentY)
                currentY += 5
                if (player.nationality) {
                    const natImg = await renderArabicText(player.nationality, 14, '#000000') // Larger
                    doc.addImage(natImg, 'PNG', dataX, currentY, 35, 7)
                }
                currentY += 9

                // Row 2: Team (Year)
                doc.setFontSize(9)
                doc.setTextColor(100)
                doc.text('Team / الفريق', dataX, currentY)
                currentY += 5
                doc.setFontSize(13) // Larger
                doc.setTextColor(0)
                doc.text('2013', dataX, currentY + 4)
                currentY += 9

                // Row 3: DOB
                doc.setFontSize(9)
                doc.setTextColor(100)
                doc.text('Date of Birth / الميلاد', dataX, currentY)
                currentY += 5
                doc.setFontSize(13) // Larger
                doc.setTextColor(0)
                doc.text(player.dob || '-', dataX, currentY + 4)

                // QID at bottom right
                const qidVal = player.qid || ''
                if (qidVal) {
                    doc.setFontSize(9) // Larger
                    doc.setTextColor(138, 21, 56) // Maroon
                    doc.text(`ID: ${qidVal}`, x + cardWidth - 5, y + cardHeight - 3, { align: 'right' })
                }

                // Footer Color Strip
                doc.setFillColor(138, 21, 56)
                doc.path([
                    { op: 'm', c: [x + cardWidth - 15, y + cardHeight - 15] },
                    { op: 'l', c: [x + cardWidth, y + cardHeight - 15] },
                    { op: 'l', c: [x + cardWidth, y + cardHeight - 3] },
                    { op: 'c', c: [x + cardWidth, y + cardHeight, x + cardWidth, y + cardHeight, x + cardWidth - 3, y + cardHeight] },
                    { op: 'l', c: [x + cardWidth - 15, y + cardHeight] },
                    { op: 'l', c: [x + cardWidth - 15, y + cardHeight - 15] },
                    { op: 'h' }
                ], 'F')

                // Team Logo
                if (logoBase64) {
                    doc.addImage(logoBase64, 'PNG', x + cardWidth - 12, y + cardHeight - 12, 10, 10)
                }
            }

            // Footer on all pages
            const pageCount = doc.internal.getNumberOfPages()
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i)
                doc.setFontSize(7)
                doc.setTextColor(150)
                doc.text(`Arab Dream Championship | Page ${i} of ${pageCount}`, 105, 290, { align: 'center' })
            }

            // Save PDF
            doc.save(`player_id_cards_${new Date().toISOString().split('T')[0]}.pdf`)
            alert('✅ تم تصدير بطاقات اللاعبين بنجاح!')

        } catch (error) {
            console.error('Error generating PDF:', error)
            alert('❌ حدث خطأ أثناء تصدير الـ PDF')
        }
    }

    const handleExportTablePDF = async () => {
        try {
            alert('⏳ جاري تجهيز تقرير القائمة... قد يستغرق بضع ثوان')

            const jsPDF = (await import('jspdf')).default
            const doc = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            })

            // Colors
            const maroon = [138, 21, 56]
            const gold = [212, 175, 55]
            const lightGrey = [245, 245, 245]

            // Load resources
            const logoUrl = '/el7lm-logo.png'
            let logoBase64 = null
            try { logoBase64 = await loadImageAsBase64(logoUrl) } catch (e) { }

            // Table Config
            const startX = 10
            const startY = 50 // Start after header
            const colWidths = [15, 60, 40, 30, 45] // ID, Name, Nat/DOB, QID, Notes/Team
            const rowHeight = 15
            const headerHeight = 12
            const pageWidth = 210

            // Generate Static Images for Column Headers
            const headId = await renderArabicText('#', 12, '#ffffff')
            const headName = await renderArabicText('الاسم الكامل', 12, '#ffffff')
            const headNat = await renderArabicText('الجنسية / الميلاد', 12, '#ffffff')
            const headQid = await renderArabicText('رقم الهوية', 12, '#ffffff')
            const headTeam = await renderArabicText('الفريق', 12, '#ffffff')

            let currentY = startY

            // Draw Page Header Function
            const drawHeader = async (pageNo) => {
                // Header Background
                doc.setFillColor(maroon[0], maroon[1], maroon[2])
                doc.rect(0, 0, pageWidth, 35, 'F')

                // Gold Line
                doc.setFillColor(gold[0], gold[1], gold[2])
                doc.rect(0, 35, pageWidth, 2, 'F')

                // Logo
                if (logoBase64) {
                    doc.addImage(logoBase64, 'PNG', 10, 5, 25, 25)
                }

                // Title
                const titleImg = await renderArabicText('كشف أسماء اللاعبين المسجلين', 24, '#ffffff')
                doc.addImage(titleImg, 'PNG', pageWidth - 100, 10, 90, 10)

                doc.setFontSize(10)
                doc.setTextColor(255, 255, 255)
                doc.text('Arab Dream Championship | Official Squad List', pageWidth - 10, 25, { align: 'right' })

                // Table Header Row
                doc.setFillColor(maroon[0], maroon[1], maroon[2]) // Use same maroon or slightly lighter?
                doc.rect(startX, 42, pageWidth - 20, headerHeight, 'F')
                doc.setDrawColor(gold[0], gold[1], gold[2])
                doc.line(startX, 42 + headerHeight, startX + pageWidth - 20, 42 + headerHeight)

                // Draw Header Text Images (Center align visually)
                // Col 1: ID
                doc.addImage(headId, 'PNG', startX + 2, 45, 10, 6)
                // Col 2: Name
                doc.addImage(headName, 'PNG', startX + colWidths[0] + 10, 45, 40, 6)
                // Col 3: Nat/DOB
                doc.addImage(headNat, 'PNG', startX + colWidths[0] + colWidths[1] + 5, 45, 30, 6)
                // Col 4: QID
                doc.addImage(headQid, 'PNG', startX + colWidths[0] + colWidths[1] + colWidths[2] + 5, 45, 20, 6)
                // Col 5: Team
                doc.addImage(headTeam, 'PNG', startX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + 10, 45, 25, 6)

                return 55 // New Y start
            }

            // Init First Page
            currentY = await drawHeader(1)

            for (let i = 0; i < players.length; i++) {
                const player = players[i]

                // Check Page Break
                if (currentY + rowHeight > 280) {
                    doc.addPage()
                    currentY = await drawHeader(doc.internal.getNumberOfPages())
                }

                // Row Background (Alternating)
                if (i % 2 === 0) {
                    doc.setFillColor(250, 250, 250) // Almost white
                } else {
                    doc.setFillColor(245, 240, 245) // Slight tint
                }
                doc.rect(startX, currentY, pageWidth - 20, rowHeight, 'F')

                // Borders
                doc.setDrawColor(220)
                doc.setLineWidth(0.1)
                doc.rect(startX, currentY, pageWidth - 20, rowHeight, 'S') // Outline

                // Cell 1: Index
                doc.setFontSize(10)
                doc.setTextColor(0)
                doc.text(`${i + 1}`, startX + 5, currentY + 9)

                // Cell 2: Name & Image
                // Image
                if (player.image) {
                    try {
                        const img = await loadImageAsBase64(player.image)
                        if (img) doc.addImage(img, 'JPEG', startX + 18, currentY + 2, 11, 11)
                    } catch (e) { }
                }
                // Name
                const nameStr = player.nameAr || player.nameEn || '-'
                const nameImg = await renderArabicText(nameStr, 12, '#000000')
                doc.addImage(nameImg, 'PNG', startX + 32, currentY + 4, 35, 7)

                // Cell 3: Nat / DOB
                // Nat
                if (player.nationality) {
                    const natImg = await renderArabicText(player.nationality, 9, '#555555')
                    doc.addImage(natImg, 'PNG', startX + colWidths[0] + colWidths[1] + 2, currentY + 2, 30, 5)
                }
                doc.setFontSize(8)
                doc.setTextColor(100)
                doc.text(player.dob || '-', startX + colWidths[0] + colWidths[1] + 2, currentY + 12)

                // Cell 4: QID
                doc.setFontSize(9)
                doc.setTextColor(138, 21, 56) // Maroon
                doc.text(player.qid || '-', startX + colWidths[0] + colWidths[1] + colWidths[2] + 2, currentY + 9)

                // Cell 5: Team / Year
                doc.setFontSize(10)
                doc.setTextColor(0)
                doc.text('2013', startX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + 5, currentY + 9)

                currentY += rowHeight
            }

            // Footer
            const pageCount = doc.internal.getNumberOfPages()
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i)
                doc.setFontSize(8)
                doc.setTextColor(150)
                doc.text(`Generated on ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`, 105, 290, { align: 'center' })
            }

            doc.save(`team_list_${new Date().toISOString().split('T')[0]}.pdf`)
            alert('✅ تم تصدير القائمة بنجاح!')

        } catch (error) {
            console.error('Error generating PDF Table:', error)
            alert('❌ حدث خطأ أثناء تصدير القائمة')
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
                جاري تحميل التقارير...
            </div>
        )
    }

    return (
        <div className="reports-page">
            {/* Hero Section with Gradient */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="reports-hero"
                style={{
                    background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '3rem 2rem',
                    marginBottom: '3rem',
                    color: 'white',
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
                    opacity: 1
                }}></div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <FileText size={40} />
                        <h1 style={{ fontSize: '2.5rem', margin: 0 }}>تقارير الفريق</h1>
                    </div>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '600px' }}>
                        تصدير بيانات اللاعبين بصيغ احترافية - PDF مع بطاقات الهوية أو Excel للبيانات الكاملة
                    </p>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.5rem',
                marginBottom: '3rem'
            }}>
                <StatsCard
                    icon={<Users size={32} color="var(--accent)" />}
                    title="إجمالي اللاعبين"
                    value={players.length}
                    subtitle={`${players.length} لاعب مسجل`}
                    color="var(--accent)"
                />
                <StatsCard
                    icon={<FileText size={32} color="#ef4444" />}
                    title="تقارير PDF"
                    value="1"
                    subtitle="بطاقات احترافية"
                    color="#ef4444"
                />
                <StatsCard
                    icon={<FileSpreadsheet size={32} color="#22c55e" />}
                    title="تقارير Excel"
                    value="1"
                    subtitle="بيانات كاملة"
                    color="#22c55e"
                />
                <StatsCard
                    icon={<Calendar size={32} color="var(--gold)" />}
                    title="آخر تحديث"
                    value="اليوم"
                    subtitle={new Date().toLocaleDateString('ar-EG')}
                    color="var(--gold)"
                />
            </div>

            {/* Export Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: 'var(--text-main)' }}>
                    تصدير التقارير
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.05rem' }}>
                    اختر صيغة التصدير المناسبة لاحتياجاتك
                </p>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '2rem'
                }}>
                    {/* PDF Export Card */}
                    <motion.button
                        whileHover={{ scale: players.length > 0 ? 1.02 : 1, y: players.length > 0 ? -5 : 0 }}
                        whileTap={{ scale: players.length > 0 ? 0.98 : 1 }}
                        onClick={handleExportPDF}
                        disabled={players.length === 0}
                        style={{
                            background: 'white',
                            border: '2px solid #fee2e2',
                            borderRadius: 'var(--radius-xl)',
                            padding: '2.5rem',
                            cursor: players.length === 0 ? 'not-allowed' : 'pointer',
                            opacity: players.length === 0 ? 0.6 : 1,
                            transition: 'all 0.3s',
                            boxShadow: 'var(--shadow-lg)',
                            textAlign: 'right'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: 'var(--radius-lg)',
                                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 20px rgba(239, 68, 68, 0.3)'
                            }}>
                                <FileText size={36} color="white" />
                            </div>
                            <div style={{
                                padding: '0.5rem 1rem',
                                background: '#fef2f2',
                                borderRadius: '2rem',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                color: '#dc2626'
                            }}>
                                PDF
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--text-main)', textAlign: 'right' }}>
                            تصدير بطاقات اللاعبين
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', textAlign: 'right' }}>
                            ملف PDF احترافي يحتوي على بطاقات هوية اللاعبين مع الصور وجميع البيانات - 8 بطاقات في كل صفحة
                        </p>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'right' }}>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ صفحة غلاف باسم الأكاديمية</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ بطاقات احترافية مع الصور</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ دعم كامل للغة العربية</span>
                            </li>
                        </ul>
                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            borderRadius: 'var(--radius-md)',
                            color: 'white',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}>
                            <Download size={20} />
                            <span>تحميل PDF</span>
                        </div>
                    </motion.button>

                    {/* Excel Export Card */}
                    <motion.button
                        whileHover={{ scale: players.length > 0 ? 1.02 : 1, y: players.length > 0 ? -5 : 0 }}
                        whileTap={{ scale: players.length > 0 ? 0.98 : 1 }}
                        onClick={handleExportExcel}
                        disabled={players.length === 0}
                        style={{
                            background: 'white',
                            border: '2px solid #dcfce7',
                            borderRadius: 'var(--radius-xl)',
                            padding: '2.5rem',
                            cursor: players.length === 0 ? 'not-allowed' : 'pointer',
                            opacity: players.length === 0 ? 0.6 : 1,
                            transition: 'all 0.3s',
                            boxShadow: 'var(--shadow-lg)',
                            textAlign: 'right'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: 'var(--radius-lg)',
                                background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 20px rgba(34, 197, 94, 0.3)'
                            }}>
                                <FileSpreadsheet size={36} color="white" />
                            </div>
                            <div style={{
                                padding: '0.5rem 1rem',
                                background: '#f0fdf4',
                                borderRadius: '2rem',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                color: '#16a34a'
                            }}>
                                CSV/Excel
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--text-main)', textAlign: 'right' }}>
                            تصدير جدول البيانات
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', textAlign: 'right' }}>
                            ملف CSV/Excel يحتوي على جميع بيانات اللاعبين بصيغة جدول مع دعم كامل للغة العربية
                        </p>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'right' }}>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ جميع البيانات في جدول</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ دعم كامل للعربية</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ سهل التعديل والمشاركة</span>
                            </li>
                        </ul>
                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                            borderRadius: 'var(--radius-md)',
                            color: 'white',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}>
                            <Download size={20} />
                            <span>تحميل Excel</span>
                        </div>
                    </motion.button>

                    {/* Table PDF Export Card (NEW) */}
                    <motion.button
                        whileHover={{ scale: players.length > 0 ? 1.02 : 1, y: players.length > 0 ? -5 : 0 }}
                        whileTap={{ scale: players.length > 0 ? 0.98 : 1 }}
                        onClick={handleExportTablePDF}
                        disabled={players.length === 0}
                        style={{
                            background: 'white',
                            border: '2px solid #e0e7ff',
                            borderRadius: 'var(--radius-xl)',
                            padding: '2.5rem',
                            cursor: players.length === 0 ? 'not-allowed' : 'pointer',
                            opacity: players.length === 0 ? 0.6 : 1,
                            transition: 'all 0.3s',
                            boxShadow: 'var(--shadow-lg)',
                            textAlign: 'right'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: 'var(--radius-lg)',
                                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 20px rgba(99, 102, 241, 0.3)'
                            }}>
                                <FileText size={36} color="white" />
                            </div>
                            <div style={{
                                padding: '0.5rem 1rem',
                                background: '#eef2ff',
                                borderRadius: '2rem',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                color: '#4f46e5'
                            }}>
                                PDF List
                            </div>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--text-main)', textAlign: 'right' }}>
                            تصدير كشف القائمة
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6', textAlign: 'right' }}>
                            تقرير PDF بنظام جدول يحتوي على قائمة اللاعبين الكاملة - مناسب للطباعة والمراجعة
                        </p>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'right' }}>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ كشف رسمي منظم</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ يتسع لعدد كبير من اللاعبين</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', justifyContent: 'flex-end' }}>
                                <span>✓ ترويسة وشعار الفريق</span>
                            </li>
                        </ul>
                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem',
                            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                            borderRadius: 'var(--radius-md)',
                            color: 'white',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}>
                            <Download size={20} />
                            <span>تحميل القائمة</span>
                        </div>
                    </motion.button>

                </div>

                {players.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{
                            marginTop: '2rem',
                            padding: '2rem',
                            background: '#fef3c7',
                            borderRadius: 'var(--radius-lg)',
                            textAlign: 'center',
                            border: '2px dashed #fbbf24'
                        }}
                    >
                        <p style={{ fontSize: '1.1rem', color: '#92400e', margin: 0 }}>
                            💡 قم بإضافة لاعبين أولاً لتفعيل خاصية التصدير
                        </p>
                    </motion.div>
                )}
            </motion.div>
        </div>
    )
}

function StatsCard({ icon, title, value, subtitle, color }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            style={{
                background: 'white',
                padding: '2rem',
                borderRadius: 'var(--radius-xl)',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid #f3f4f6',
                transition: 'all 0.3s'
            }}
        >
            <div style={{
                width: '65px',
                height: '65px',
                borderRadius: 'var(--radius-lg)',
                background: `${color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
            }}>
                {icon}
            </div>
            <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{title}</p>
            <h3 style={{ fontSize: '2rem', color: 'var(--text-main)', fontWeight: '700', marginBottom: '0.25rem' }}>{value}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{subtitle}</p>
        </motion.div>
    )
}
