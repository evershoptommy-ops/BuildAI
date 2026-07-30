import type { Metadata } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import '../globals.css'

// Demo-schermen: de bron voor de homepage-screenshots. Eigen root layout
// (buiten [locale]) — geen Clerk, geen intl, nooit indexeerbaar.

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap', weight: ['400', '500', '600', '700', '800'] })

export const metadata: Metadata = {
  title: 'Clavify demo',
  robots: { index: false, follow: false },
}

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${inter.variable} ${jakarta.variable}`}>
      <body style={{ background: '#0F0F0F', color: '#fff', margin: 0 }}>{children}</body>
    </html>
  )
}
