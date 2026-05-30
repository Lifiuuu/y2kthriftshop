'use client'

import { ScanLine, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'
import { useScanner } from './useScanner'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  card: 'glass-panel p-6 md:p-10 min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden rounded-[2.5rem] border-0 shadow-lg',
  successPanel: 'success-animation absolute inset-0 rounded-[2.5rem] flex flex-col items-center justify-center bg-gradient-to-br from-emerald-500 to-emerald-600',
  errorIcon: 'w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner',
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ConsumerScannerPage() {
  const { scanState, errorMsg, startScanning, stopScanning, retryScanning } = useScanner()

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Scan Tanda Terima</h1>
        <p className="text-gray-500 mt-2 text-sm">Pindai barcode pada paket yang Anda terima dari kurir/pemasok untuk menyelesaikan pesanan.</p>
      </div>

      <div className={styles.card}>
        {scanState === 'idle' && (
          <div className="text-center">
            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border-2 border-emerald-100/50">
              <ScanLine className="w-12 h-12 text-emerald-500" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-800 mb-2">Mulai Pemindaian</h2>
            <p className="text-slate-500 mb-8 max-w-[280px] mx-auto text-sm font-medium">Arahkan kamera ke QR Code atau Barcode pada kemasan paket Anda.</p>
            <button onClick={startScanning} className="btn bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/30 hover:-translate-y-1 hover:shadow-xl transition-all font-bold px-8 py-4 text-base">Buka Kamera Scanner</button>
          </div>
        )}
        {scanState === 'scanning' && (
          <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex flex-col justify-center items-center">
            
            {/* Floating Instruction Card */}
            <div className="absolute top-12 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-[400px] z-10 glass-panel bg-white/10 backdrop-blur-xl p-5 rounded-3xl border border-white/20 text-center shadow-2xl">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-emerald-500/30">
                <ScanLine className="w-6 h-6 text-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-white font-extrabold text-xl mb-1 tracking-wide">Pindai QR Code</h3>
              <p className="text-emerald-100/80 text-sm font-medium">Arahkan kamera agar kode berada di dalam kotak area pemindaian.</p>
            </div>

            {/* Scanner Target Box Enclosure */}
            <div className="relative w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] mt-8">
               <div id="reader" className="w-full h-full rounded-[2rem] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]" />
               
               {/* Overlay Reticles */}
               <div className="absolute inset-0 border-[3px] border-emerald-500/30 rounded-[2rem] pointer-events-none"></div>
               
               {/* Organic Glowing Green Corners */}
               <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-emerald-400 rounded-tl-[2rem] pointer-events-none shadow-[0_0_20px_rgba(52,211,153,0.6)]"></div>
               <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-emerald-400 rounded-tr-[2rem] pointer-events-none shadow-[0_0_20px_rgba(52,211,153,0.6)]"></div>
               <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-emerald-400 rounded-bl-[2rem] pointer-events-none shadow-[0_0_20px_rgba(52,211,153,0.6)]"></div>
               <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-emerald-400 rounded-br-[2rem] pointer-events-none shadow-[0_0_20px_rgba(52,211,153,0.6)]"></div>
               
               {/* Pulse Animation Wrapper */}
               <div className="absolute inset-0 border-4 border-emerald-400/20 rounded-[2rem] pointer-events-none animate-pulse"></div>
            </div>

            <button onClick={stopScanning} className="absolute bottom-12 px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 rounded-2xl font-bold shadow-xl transition-all active:scale-95">Tutup Kamera</button>
          </div>
        )}
        {scanState === 'processing' && (
          <div className="text-center">
            <Loader2 className="w-20 h-20 animate-spin text-emerald-500 mx-auto mb-6" />
            <p className="font-extrabold text-slate-700 text-lg animate-pulse">Memverifikasi Traceability...</p>
          </div>
        )}
        {scanState === 'success' && (
          <div className={styles.successPanel}>
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-6 backdrop-blur-md">
              <CheckCircle2 className="w-16 h-16 text-white" />
            </div>
            <h2 className="text-3xl font-black text-white mb-3">Terkonfirmasi!</h2>
            <p className="text-emerald-50 text-center max-w-[280px] font-medium leading-relaxed">Status pemindaian berhasil. Dana akan diteruskan secara otomatis ke saldo pemasok.</p>
          </div>
        )}
        {scanState === 'error' && (
          <div className="text-center w-full max-w-sm mx-auto">
            <div className={styles.errorIcon}><AlertTriangle className="w-12 h-12 text-red-500" /></div>
            <h2 className="text-2xl font-black text-slate-900 mb-3">Gagal Memindai</h2>
            <p className="text-red-600 mb-8 font-medium">{errorMsg}</p>
            <button onClick={retryScanning} className="btn w-full bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/30 font-bold py-4 active:scale-95 transition-all">Coba Scan Ulang</button>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        #reader { border: none !important; }
        #reader__dashboard_section_csr button {
          background: #059669 !important; color: white !important;
          border: none !important; padding: 12px 24px !important;
          border-radius: 12px !important; font-weight: bold !important; margin-top: 15px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }
        #reader__dashboard_section_swaplink {
          color: white !important; font-weight: bold; margin-top: 15px; text-decoration: underline;
        }
      ` }} />
    </div>
  )
}
