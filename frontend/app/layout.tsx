import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/contexts/AuthContext'
import Link from 'next/link'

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
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={jakarta.variable}>
        <AuthProvider>
          {children}
          <div className="fixed bottom-4 right-4 z-50">
            <Link
              href="/diagnostics"
              className="inline-flex items-center gap-2 px-3 py-2 bg-amber-500 text-white rounded-lg shadow-md hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400"
              title="Buka halaman diagnostics"
            >
              Diagnostics
            </Link>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
