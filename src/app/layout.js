import { Inter, Cairo } from 'next/font/google'
import './globals.css'
import StyledJsxRegistry from './registry'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const cairo = Cairo({
  subsets: ['arabic'],
  variable: '--font-cairo',
  display: 'swap',
})

export const metadata = {
  title: 'Arab Dream Championships | بطولات الحلم العربي',
  description: 'منصة ميسك والحلم لتسويق اللاعبين وإدارة البطولات',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${inter.variable}`}>
      <body>
        <StyledJsxRegistry>{children}</StyledJsxRegistry>
      </body>
    </html>
  )
}
