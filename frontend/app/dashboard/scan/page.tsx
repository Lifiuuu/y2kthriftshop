'use client'

import { ScanLine, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'
import { useScanner } from './useScanner'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  card: 'card p-6 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden',
  successPanel: 'success-animation absolute inset-0 rounded-xl',
  errorIcon: 'w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4',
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
            <ScanLine className="w-24 h-24 mx-auto text-gray-300 mb-6" />
            <button onClick={startScanning} className="btn btn-primary btn-lg">Mulai Kamera Scanner</button>
          </div>
        )}
        {scanState === 'scanning' && (
          <div className="w-full">
            <div id="reader" className="w-full rounded-xl overflow-hidden shadow-inner" />
            <button onClick={stopScanning} className="btn btn-ghost btn-full mt-4">Batal</button>
          </div>
        )}
        {scanState === 'processing' && (
          <div className="text-center">
            <Loader2 className="w-16 h-16 animate-spin text-[var(--green-nature)] mx-auto mb-4" />
            <p className="font-bold text-gray-700 animate-pulse">Memverifikasi Barcode...</p>
          </div>
        )}
        {scanState === 'success' && (
          <div className={styles.successPanel}>
            <CheckCircle2 className="success-checkmark w-24 h-24 text-white mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Terkonfirmasi!</h2>
            <p className="text-white/90 text-center max-w-[250px]">Pesanan selesai. Dana akan diteruskan ke saldo pemasok.</p>
          </div>
        )}
        {scanState === 'error' && (
          <div className="text-center w-full">
            <div className={styles.errorIcon}><AlertTriangle className="w-10 h-10 text-red-500" /></div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Scan Gagal</h2>
            <p className="text-red-600 mb-6">{errorMsg}</p>
            <button onClick={retryScanning} className="btn btn-primary btn-full">Coba Scan Ulang</button>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        #reader { border: none !important; }
        #reader__dashboard_section_csr button {
          background: var(--green-nature) !important; color: white !important;
          border: none !important; padding: 8px 16px !important;
          border-radius: 8px !important; font-weight: bold !important; margin-top: 10px;
        }
      ` }} />
    </div>
  )
}
