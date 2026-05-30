import Link from 'next/link'
import { ArrowRight, Leaf, ShieldCheck, MapPin, Handshake } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-[100] bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm">
        <div className="navbar-inner">
          <Link href="/" className="logo">
            Agri<span>Direct</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/auth" className="btn btn-ghost">Masuk</Link>
            <Link href="/auth" className="btn btn-primary shadow-md">Daftar Gratis</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-content grid md:grid-cols-2 gap-12 items-center">
          <div className="text-white space-y-6">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-sm font-bold text-white border border-white/30">
              #1 Platform Pengadaan Pangan Hibrida
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight text-white drop-shadow-md tracking-tight">
              Dari Lahan Langsung ke <span className="text-[var(--amber-sun)] drop-shadow-lg">Meja Anda.</span>
            </h1>
            <p className="text-lg md:text-xl text-green-50 leading-relaxed max-w-lg opacity-90">
              Putus rantai pasok yang panjang. Beli hasil bumi segar langsung dari petani lokal, atau lelang kebutuhan pengadaan Anda untuk mendapatkan harga terbaik.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/auth?role=customer" className="btn bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white border-0 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 btn-lg">
                Mulai Belanja <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/auth?role=supplier" className="btn bg-white/10 hover:bg-white/20 text-white border border-white/30 btn-lg backdrop-blur-sm hover:scale-105 transition-all duration-300">
                Daftar Sebagai Petani
              </Link>
            </div>
          </div>
          
          <div className="hidden md:block relative flex justify-center items-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-400 to-emerald-500 rounded-full filter blur-3xl opacity-40 animate-pulse"></div>
            <img 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80" 
              alt="AgriDirect Ecosystem" 
              className="relative z-10 w-full max-w-md rounded-2xl shadow-2xl border-4 border-white/20 transform rotate-2 hover:rotate-0 transition-transform duration-500 mx-auto"
            />
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-[0]">
          <svg className="relative block w-[calc(100%+1.3px)] h-[60px] md:h-[90px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="#f9fafb"></path>
          </svg>
        </div>
      </section>

      {/* ── Features Section ────────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden bg-white">
        {/* Modern Background Elements */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
        <div className="absolute -left-40 top-40 w-96 h-96 bg-emerald-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute -right-40 top-20 w-96 h-96 bg-amber-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
        <div className="absolute left-1/2 bottom-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000 -translate-x-1/2"></div>
        
        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>

        <div className="container-app relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[var(--amber-sun)] font-bold tracking-wider uppercase text-sm mb-3 block">Keunggulan Platform</span>
            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">Kenapa Memilih <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400">AgriDirect?</span></h2>
            <p className="text-gray-600 text-lg leading-relaxed">Platform hibrida revolusioner yang menciptakan keseimbangan sempurna: <strong className="text-emerald-700">harga lebih kompetitif untuk konsumen</strong>, dan <strong className="text-amber-600">margin lebih besar untuk petani</strong>.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 px-4">
            {/* Card 1 */}
            <div className="relative group rounded-[2.5rem] p-1 bg-gradient-to-b from-white/80 to-white/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-2">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative h-full bg-white/60 backdrop-blur-xl p-10 rounded-[2.3rem] border border-white/50 flex flex-col items-center text-center">
                <div className="relative w-20 h-20 mb-8">
                  <div className="absolute inset-0 bg-emerald-400 blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-500 rounded-full"></div>
                  <div className="relative w-full h-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-xl shadow-emerald-500/20 rounded-3xl flex items-center justify-center text-white group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                    <MapPin className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-900">Geospatial Matching</h3>
                <p className="text-gray-500 leading-relaxed text-sm">
                  Algoritma kami menemukan panen terdekat dari lokasi Anda. Efisiensi logistik maksimal dan kesegaran produk selalu terjamin.
                </p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="relative group rounded-[2.5rem] p-1 bg-gradient-to-b from-white/80 to-white/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-2 mt-0 md:mt-8">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative h-full bg-white/60 backdrop-blur-xl p-10 rounded-[2.3rem] border border-white/50 flex flex-col items-center text-center">
                <div className="relative w-20 h-20 mb-8">
                  <div className="absolute inset-0 bg-amber-400 blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-500 rounded-full"></div>
                  <div className="relative w-full h-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-xl shadow-amber-500/20 rounded-3xl flex items-center justify-center text-white group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500">
                    <Handshake className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-900">Lelang Pengadaan</h3>
                <p className="text-gray-500 leading-relaxed text-sm">
                  Kebutuhan tonase besar? Buka permintaan RFQ dan saksikan petani serta pemasok bersaing memberikan harga penawaran terbaik.
                </p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="relative group rounded-[2.5rem] p-1 bg-gradient-to-b from-white/80 to-white/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-2">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative h-full bg-white/60 backdrop-blur-xl p-10 rounded-[2.3rem] border border-white/50 flex flex-col items-center text-center">
                <div className="relative w-20 h-20 mb-8">
                  <div className="absolute inset-0 bg-blue-400 blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-500 rounded-full"></div>
                  <div className="relative w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 shadow-xl shadow-blue-500/20 rounded-3xl flex items-center justify-center text-white group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-900">Aman & Terlacak</h3>
                <p className="text-gray-500 leading-relaxed text-sm">
                  Sistem Escrow menahan dana Anda hingga barang tiba dan barcode terverifikasi. Transaksi miliaran rupiah dijamin 100% aman.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SDG Badges ──────────────────────────────────────────────────── */}
      <section className="relative py-24 bg-gray-900 overflow-hidden">
        {/* Dark aesthetic for high contrast */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] mix-blend-overlay"></div>
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
        
        <div className="container-app relative z-10 text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-12">
            Berkomitmen pada Tujuan Pembangunan Berkelanjutan (SDG)
          </p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-8">
            <div className="group relative flex items-center gap-4 bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-2 pr-6 rounded-full hover:bg-gray-800 transition-all duration-300 hover:border-red-500/50 cursor-default hover:-translate-y-1 hover:shadow-[0_10px_30px_-10px_rgba(229,36,59,0.3)]">
              <div className="w-12 h-12 flex items-center justify-center bg-[#E5243B] text-white rounded-full font-black text-xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]">
                1
              </div>
              <span className="font-bold text-white tracking-wide group-hover:text-[#E5243B] transition-colors">No Poverty</span>
            </div>
            
            <div className="group relative flex items-center gap-4 bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-2 pr-6 rounded-full hover:bg-gray-800 transition-all duration-300 hover:border-amber-500/50 cursor-default hover:-translate-y-1 hover:shadow-[0_10px_30px_-10px_rgba(221,166,58,0.3)]">
              <div className="w-12 h-12 flex items-center justify-center bg-[#DDA63A] text-white rounded-full font-black text-xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]">
                2
              </div>
              <span className="font-bold text-white tracking-wide group-hover:text-[#DDA63A] transition-colors">Zero Hunger</span>
            </div>

            <div className="group relative flex items-center gap-4 bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-2 pr-6 rounded-full hover:bg-gray-800 transition-all duration-300 hover:border-yellow-600/50 cursor-default hover:-translate-y-1 hover:shadow-[0_10px_30px_-10px_rgba(191,139,46,0.3)]">
              <div className="w-12 h-12 flex items-center justify-center bg-[#BF8B2E] text-white rounded-full font-black text-xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]">
                12
              </div>
              <span className="font-bold text-white tracking-wide group-hover:text-[#BF8B2E] transition-colors">Responsible Consumption</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="container-app grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="logo text-white text-2xl mb-4 inline-block">
              Agri<span className="text-[var(--amber-sun)]">Direct</span>
            </Link>
            <p className="max-w-sm">Membangun ekosistem ketahanan pangan digital Indonesia yang berkelanjutan dan berkeadilan.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Layanan</h4>
            <ul className="space-y-2">
              <li><Link href="/auth" className="hover:text-[var(--amber-sun)] transition-colors">Beli Langsung</Link></li>
              <li><Link href="/auth" className="hover:text-[var(--amber-sun)] transition-colors">Lelang Pangan</Link></li>
              <li><Link href="/auth" className="hover:text-[var(--amber-sun)] transition-colors">Jual Hasil Bumi</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Perusahaan</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-[var(--amber-sun)] transition-colors">Tentang Kami</a></li>
              <li><a href="#" className="hover:text-[var(--amber-sun)] transition-colors">Kontak</a></li>
              <li><a href="#" className="hover:text-[var(--amber-sun)] transition-colors">Privasi & Syarat</a></li>
            </ul>
          </div>
        </div>
        <div className="container-app mt-12 pt-8 border-t border-gray-800 text-center text-sm">
          <p>&copy; 2026 AgriDirect. Disusun oleh Alifia, Reta, Adella (Universitas Airlangga) untuk Lomba Web Technology.</p>
        </div>
      </footer>
    </div>
  )
}
