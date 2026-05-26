import Link from 'next/link'
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Akses Ditolak | AgriDirect',
  description: 'Anda tidak memiliki izin untuk mengakses halaman ini.',
}

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 max-w-lg text-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-10 h-10" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-3">403 - Akses Ditolak</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Maaf, Anda tidak memiliki izin untuk mengakses halaman ini. Halaman ini mungkin khusus untuk Administrator atau pengguna dengan peran lain.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/" 
            className="flex items-center gap-2 px-6 py-3 bg-[var(--green-nature)] text-white rounded-xl font-semibold hover:bg-emerald-600 transition-colors w-full sm:w-auto justify-center"
          >
            <Home className="w-5 h-5" />
            Kembali ke Beranda
          </Link>
          
          <Link 
            href="/auth" 
            className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-colors w-full sm:w-auto justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
            Login Akun Lain
          </Link>
        </div>
      </div>
    </div>
  )
}
