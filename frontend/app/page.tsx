import Link from 'next/link'
import { ArrowRight, Leaf, ShieldCheck, MapPin, Handshake } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <nav className="navbar">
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
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight text-white">
              Dari Lahan Langsung ke <span className="text-[var(--amber-sun)]">Meja Anda.</span>
            </h1>
            <p className="text-lg md:text-xl text-green-50 leading-relaxed max-w-lg">
              Putus rantai pasok yang panjang. Beli hasil bumi segar langsung dari petani lokal, atau lelang kebutuhan pengadaan Anda untuk mendapatkan harga terbaik.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/auth?role=customer" className="btn btn-amber btn-lg">
                Mulai Belanja <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/auth?role=supplier" className="btn bg-white/10 hover:bg-white/20 text-white border border-white/30 btn-lg backdrop-blur-sm">
                Daftar Sebagai Petani
              </Link>
            </div>
          </div>
          
          <div className="hidden md:block relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--amber-sun)] to-[var(--green-light)] rounded-full blur-3xl opacity-30 animate-pulse"></div>
            <img 
              src="https://images.unsplash.com/photo-1595856453655-b772c695a705?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Hasil bumi segar" 
              className="relative z-10 w-full rounded-2xl shadow-2xl border-4 border-white/20 transform rotate-2 hover:rotate-0 transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* ── Features Section ────────────────────────────────────────────── */}
      <section className="py-24 bg-gray-50">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Kenapa Memilih AgriDirect?</h2>
            <p className="text-gray-600 text-lg">Platform hibrida yang menguntungkan kedua belah pihak: harga lebih murah untuk konsumen, untung lebih besar untuk petani.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card p-8 bg-white text-center group hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 mx-auto bg-green-100 rounded-2xl flex items-center justify-center text-[var(--green-nature)] mb-6 group-hover:scale-110 transition-transform">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Geospatial Matching</h3>
              <p className="text-gray-600 leading-relaxed">
                Temukan hasil panen terdekat dari lokasi Anda. Menghemat biaya logistik dan menjaga kesegaran produk secara optimal.
              </p>
            </div>

            <div className="card p-8 bg-white text-center group hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 mx-auto bg-amber-100 rounded-2xl flex items-center justify-center text-[var(--amber-sun)] mb-6 group-hover:scale-110 transition-transform">
                <Handshake className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Lelang Pengadaan</h3>
              <p className="text-gray-600 leading-relaxed">
                Butuh pasokan besar untuk restoran? Buat permintaan lelang (RFQ) dan biarkan petani bersaing memberikan harga terbaik.
              </p>
            </div>

            <div className="card p-8 bg-white text-center group hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 mx-auto bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Aman & Terlacak</h3>
              <p className="text-gray-600 leading-relaxed">
                Pembayaran ditahan oleh sistem hingga Anda menerima barang dan memindai barcode pengiriman. 100% aman tanpa penipuan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SDG Badges ──────────────────────────────────────────────────── */}
      <section className="py-20 border-t border-gray-100">
        <div className="container-app text-center">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-8">Mendukung Tujuan Pembangunan Berkelanjutan (SDG)</p>
          <div className="flex flex-wrap justify-center gap-6 opacity-80 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-lg font-bold border border-red-200">
              <span className="text-xl">1</span> No Poverty
            </div>
            <div className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-lg font-bold border border-amber-200">
              <span className="text-xl">2</span> Zero Hunger
            </div>
            <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg font-bold border border-green-200">
              <span className="text-xl">12</span> Responsible Consumption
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
