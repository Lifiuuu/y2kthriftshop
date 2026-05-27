import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'

import { Plus_Jakarta_Sans } from 'next/font/google'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: 'AgriDirect – Marketplace Ekosistem Pengadaan Pangan',
  description:
    'Platform marketplace hibrida yang menghubungkan petani, peternak, dan nelayan langsung dengan konsumen. Beli langsung atau lelang pengadaan dengan Demand-Driven Bidding.',
  keywords: ['agridirect', 'marketplace pangan', 'petani', 'pertanian digital', 'lelang pengadaan'],
  icons: {
    icon: '/file.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="icon" href="/file.svg" type="image/svg+xml" />
      </head>
      <body className={jakarta.variable}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
