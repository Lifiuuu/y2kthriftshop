import Link from 'next/link'
import { ArrowRight, Leaf, ShieldCheck, MapPin, Handshake } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-[100] bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm">
        <div className="navbar-inner px-4 lg:px-2 xl:px-0">
          <Link href="/" className="logo text-xl flex items-center gap-1.5 font-serif font-bold text-[#1A3626]">
            <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 flex items-center justify-center">
              <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover scale-[1.35]" />
            </div>
            Agri<span className="text-amber-600 italic">Direct</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/auth" className="btn btn-primary shadow-md">Login</Link>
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
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight !text-[#FAFAF8] drop-shadow-md tracking-tight">
              Dari Tangan Pertama Langsung ke <span className="text-[var(--amber-sun)] drop-shadow-lg">Meja Anda.</span>
            </h1>
            <p className="text-lg md:text-xl text-green-50 leading-relaxed max-w-lg opacity-90">
              Putus rantai pasok yang panjang. Beli pasokan pangan segar langsung dari petani, peternak, dan nelayan lokal, atau lelang kebutuhan pengadaan Anda untuk mendapatkan harga terbaik.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/auth?role=customer" className="btn bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white border-0 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 btn-lg">
                Mulai Belanja <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/auth?role=supplier" className="btn bg-white/10 hover:bg-white/20 text-white border border-white/30 btn-lg backdrop-blur-sm hover:scale-105 transition-all duration-300">
                Daftar Sebagai Pemasok
              </Link>
            </div>
          </div>

          <div className="hidden md:block relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-amber-400 to-emerald-500 rounded-full filter blur-3xl opacity-30 animate-pulse"></div>
            <div className="relative z-10 grid grid-cols-2 gap-4 h-[400px] w-full max-w-md mx-auto transform rotate-2 hover:rotate-0 transition-transform duration-500">
              {/* Petani */}
              <div className="row-span-2 rounded-2xl overflow-hidden shadow-xl border-4 border-white/20 group">
                <img src="/farmer-collage.png" alt="Petani Lokal" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </div>
              {/* Nelayan */}
              <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-white/20 group">
                <img src="/fisherman-collage.png" alt="Nelayan Lokal" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </div>
              {/* Peternak */}
              <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-white/20 group">
                <img src="/breeder-collage.png" alt="Peternak Lokal" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute -bottom-[1px] left-0 right-0 w-full overflow-hidden leading-[0] translate-y-[1px] z-10">
          <svg className="relative block w-[calc(100%+1.3px)] h-[60px] md:h-[90px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="#faf6f0"></path>
          </svg>
        </div>
      </section>

      {/* ── Features Section (Organic Earth-Tone) ─────────────────────── */}
      <section className="py-24 relative overflow-hidden bg-[#faf6f0]">
        {/* Organic Texture Overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.25] mix-blend-overlay pointer-events-none"></div>

        <div className="container-app relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <span className="text-[#d97706] font-black tracking-[0.15em] uppercase text-xs mb-4 block">
              Keunggulan Platform
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-[#042b15] mb-6 tracking-tight">
              Kenapa Memilih <span className="text-[#d97706]">AgriDirect?</span>
            </h2>
            <p className="text-[#4a3f35] text-lg leading-relaxed font-medium">
              Platform hibrida revolusioner yang menciptakan keseimbangan sempurna: <strong className="text-[#042b15]">harga lebih kompetitif untuk konsumen</strong>, dan <strong className="text-[#d97706]">margin lebih besar untuk petani, peternak, dan nelayan</strong>.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 px-4">
            {/* Card 1: Geospatial (Olive) */}
            <div className="relative group p-8 bg-[#fffdfa] rounded-tl-[2.5rem] rounded-br-[2.5rem] rounded-tr-2xl rounded-bl-2xl shadow-[0_10px_30px_rgb(62,51,40,0.06)] border border-[#3e3328]/5 hover:-translate-y-2 transition-transform duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay pointer-events-none"></div>

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-16 h-16 mb-8 flex items-center justify-center bg-[#6b724b] text-[#faf6f0] rounded-tl-2xl rounded-br-2xl rounded-tr-lg rounded-bl-lg shadow-md group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <MapPin className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black mb-4 text-[#042b15]">Geospatial Matching</h3>
                <p className="text-[#5a4d40] leading-relaxed text-sm font-medium">
                  Algoritma kami menemukan panen terdekat dari lokasi Anda. Efisiensi logistik maksimal dan kesegaran produk selalu terjamin.
                </p>
              </div>
            </div>

            {/* Card 2: Lelang (Amber) */}
            <div className="relative group p-8 bg-[#fffdfa] rounded-tr-[2.5rem] rounded-bl-[2.5rem] rounded-tl-2xl rounded-br-2xl shadow-[0_10px_30px_rgb(62,51,40,0.06)] border border-[#3e3328]/5 hover:-translate-y-2 transition-transform duration-500 overflow-hidden mt-0 md:mt-8">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay pointer-events-none"></div>

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-16 h-16 mb-8 flex items-center justify-center bg-[#d97706] text-[#faf6f0] rounded-tr-2xl rounded-bl-2xl rounded-tl-lg rounded-br-lg shadow-md group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
                  <Handshake className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black mb-4 text-[#042b15]">Lelang Pengadaan</h3>
                <p className="text-[#5a4d40] leading-relaxed text-sm font-medium">
                  Kebutuhan tonase besar? Buka permintaan RFQ dan saksikan petani, peternak, dan nelayan bersaing memberikan harga penawaran terbaik.
                </p>
              </div>
            </div>

            {/* Card 3: Aman (Terracotta) */}
            <div className="relative group p-8 bg-[#fffdfa] rounded-tl-[2.5rem] rounded-br-[2.5rem] rounded-tr-2xl rounded-bl-2xl shadow-[0_10px_30px_rgb(62,51,40,0.06)] border border-[#3e3328]/5 hover:-translate-y-2 transition-transform duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay pointer-events-none"></div>

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="w-16 h-16 mb-8 flex items-center justify-center bg-[#c55a4e] text-[#faf6f0] rounded-tl-2xl rounded-br-2xl rounded-tr-lg rounded-bl-lg shadow-md group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black mb-4 text-[#042b15]">Aman & Terlacak</h3>
                <p className="text-[#5a4d40] leading-relaxed text-sm font-medium">
                  Sistem Escrow menahan dana Anda hingga barang tiba dan barcode terverifikasi. Transaksi miliaran rupiah dijamin 100% aman.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SDG Badges ──────────────────────────────────────────────────── */}
      <section className="relative pt-16 pb-20 bg-[#042b15] overflow-hidden">
        {/* Organic texture */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>

        <div className="container-app relative z-10 text-center">
          <p className="text-sm font-bold text-amber-50/80 uppercase tracking-[0.2em] mb-8">
            Berkomitmen pada Tujuan Pembangunan Berkelanjutan (SDG)
          </p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            {/* Card 1 */}
            <div className="group relative flex items-center gap-4 bg-[#c55a4e] p-3 pr-8 rounded-tl-[2rem] rounded-br-[2rem] rounded-tr-xl rounded-bl-xl shadow-lg transition-transform duration-300 hover:-translate-y-1 overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-15 mix-blend-overlay"></div>
              <div className="relative z-10 w-12 h-12 flex items-center justify-center bg-white/20 text-white rounded-full font-black text-xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.2)]">
                1
              </div>
              <span className="relative z-10 font-bold text-amber-50 tracking-wide">No Poverty</span>
            </div>

            {/* Card 2 */}
            <div className="group relative flex items-center gap-4 bg-[#d97706] p-3 pr-8 rounded-tr-[2rem] rounded-bl-[2rem] rounded-tl-xl rounded-br-xl shadow-lg transition-transform duration-300 hover:-translate-y-1 overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-15 mix-blend-overlay"></div>
              <div className="relative z-10 w-12 h-12 flex items-center justify-center bg-white/20 text-white rounded-full font-black text-xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.2)]">
                2
              </div>
              <span className="relative z-10 font-bold text-amber-50 tracking-wide">Zero Hunger</span>
            </div>

            {/* Card 12 */}
            <div className="group relative flex items-center gap-4 bg-[#6b724b] p-3 pr-8 rounded-tl-[2rem] rounded-br-[2rem] rounded-tr-xl rounded-bl-xl shadow-lg transition-transform duration-300 hover:-translate-y-1 overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-15 mix-blend-overlay"></div>
              <div className="relative z-10 w-12 h-12 flex items-center justify-center bg-white/20 text-white rounded-full font-black text-xl shadow-[inset_0_2px_4px_rgba(255,255,255,0.2)]">
                12
              </div>
              <span className="relative z-10 font-bold text-amber-50 tracking-wide">Responsible Consumption</span>
            </div>
          </div>
        </div>

        {/* Transition Wave to Footer */}
        <div className="absolute -bottom-[1px] left-0 right-0 w-full overflow-hidden leading-[0] z-20 translate-y-[1px]">
          <svg className="relative block w-[calc(100%+1.3px)] h-[40px] md:h-[60px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="#f4ebe1"></path>
          </svg>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="relative bg-[#f4ebe1] pt-12 pb-16 overflow-hidden">
        {/* Organic texture for footer */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay pointer-events-none"></div>

        {/* --- BAGIAN ATAS: Info & Link --- */}
        <div className="container-app relative z-10 grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-1 text-3xl font-black mb-4 tracking-tight hover:opacity-90 transition-opacity">
              <span className="text-[#042b15]">Agri</span><span className="text-[#d97706]">Direct</span>
            </Link>
            <p className="max-w-sm text-[#4a3f35] leading-relaxed font-medium text-sm">
              Membangun ekosistem ketahanan pangan digital Indonesia yang berkelanjutan dan berkeadilan.
            </p>
          </div>
          <div>
            <h4 className="text-[#3e3328] font-black mb-4 tracking-wide uppercase text-sm">Layanan</h4>
            <ul className="space-y-2 font-medium text-sm">
              <li><Link href="/auth" className="text-[#4a3f35] hover:text-[#d97706] transition-colors">Beli Langsung</Link></li>
              <li><Link href="/auth" className="text-[#4a3f35] hover:text-[#d97706] transition-colors">Lelang Pangan</Link></li>
              <li><Link href="/auth" className="text-[#4a3f35] hover:text-[#d97706] transition-colors">Jual Hasil Pangan</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#3e3328] font-black mb-4 tracking-wide uppercase text-sm">Perusahaan</h4>
            <ul className="space-y-2 font-medium text-sm">
              <li><a href="#" className="text-[#4a3f35] hover:text-[#d97706] transition-colors">Tentang Kami</a></li>
              <li><a href="#" className="text-[#4a3f35] hover:text-[#d97706] transition-colors">Kontak</a></li>
              <li><a href="#" className="text-[#4a3f35] hover:text-[#d97706] transition-colors">Privasi & Syarat</a></li>
            </ul>
          </div>
        </div>

        {/* --- BAGIAN BAWAH: Copyright & Border --- */}
        {/* pt-24 memberikan jarak ekstra antara daftar layanan di atas dengan garis border di bawah */}
        <div className="relative z-10 pt-10">
          <div className="container-app text-center text-sm font-medium text-[#5a4d40]">
            {/* pt-6 memberikan jarak antara teks copyright dengan garis border */}
            <div className="pt-6 border-t border-[#3e3328]/10">
              <p>&copy; 2026 AgriDirect. Disusun oleh Kelompok 6 (Universitas Airlangga) untuk Lomba Web Technology.</p>
            </div>
          </div>
        </div>

        {/* Bottom Undulating Wave */}
        <div className="absolute -bottom-[1px] left-0 right-0 w-full overflow-hidden leading-[0] pointer-events-none translate-y-[1px]">
          <svg className="relative block w-[calc(100%+1.3px)] h-[20px] md:h-[30px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="#3e3328"></path>
          </svg>
        </div>
      </footer>
    </div>
  )
}
