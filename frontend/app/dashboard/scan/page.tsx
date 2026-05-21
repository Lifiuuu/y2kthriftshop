'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode'
import { ScanLine, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react'

export default function ConsumerScannerPage() {
  const router = useRouter()
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'processing' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)

  useEffect(() => {
    if (scanState === 'scanning') {
      // Delay initialization slightly to let DOM render
      const timer = setTimeout(() => {
        scannerRef.current = new Html5QrcodeScanner(
          'reader',
          { 
            fps: 10, 
            qrbox: { width: 250, height: 150 },
            supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
            aspectRatio: 1.0
          },
          false
        )

        scannerRef.current.render(
          (decodedText) => handleScanResult(decodedText),
          (errorMessage) => { /* ignore normal scanning errors */ }
        )
      }, 300)

      return () => {
        clearTimeout(timer)
        if (scannerRef.current) {
          scannerRef.current.clear().catch(console.error)
        }
      }
    }
  }, [scanState])

  const handleScanResult = async (decodedText: string) => {
    // Stop scanning immediately on detection
    if (scannerRef.current) {
      scannerRef.current.clear()
    }
    setScanState('processing')
    
    try {
      await api.orders.scanBarcode(decodedText)
      
      // Success! Play sound if possible
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')
        audio.play()
      } catch (e) {}

      setScanState('success')
      
      // Auto redirect after 3 seconds
      setTimeout(() => {
        router.push('/dashboard/pesanan')
      }, 3000)

    } catch (err: any) {
      setScanState('error')
      // Map common error codes
      if (err.data?.error === 'BARCODE_NOT_FOUND') {
        setErrorMsg('Barcode tidak dikenali atau tidak valid.')
      } else if (err.data?.error === 'BARCODE_ALREADY_USED') {
        setErrorMsg('Barcode ini sudah pernah di-scan (Pesanan sudah selesai).')
      } else if (err.data?.error === 'BARCODE_WRONG_OWNER') {
        setErrorMsg('Ini bukan pesanan Anda.')
      } else if (err.data?.error === 'BARCODE_WRONG_STATUS') {
        setErrorMsg('Pesanan belum dikirim oleh penjual.')
      } else {
        setErrorMsg(err.message || 'Gagal memverifikasi barcode.')
      }
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Scan Tanda Terima</h1>
        <p className="text-gray-500 mt-2 text-sm">Pindai barcode pada paket yang Anda terima dari kurir/pemasok untuk menyelesaikan pesanan.</p>
      </div>

      <div className="card p-6 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
        
        {scanState === 'idle' && (
          <div className="text-center">
            <ScanLine className="w-24 h-24 mx-auto text-gray-300 mb-6" />
            <button 
              onClick={() => setScanState('scanning')}
              className="btn btn-primary btn-lg"
            >
              Mulai Kamera Scanner
            </button>
          </div>
        )}

        {scanState === 'scanning' && (
          <div className="w-full">
            <div id="reader" className="w-full rounded-xl overflow-hidden shadow-inner"></div>
            <button 
              onClick={() => setScanState('idle')}
              className="btn btn-ghost btn-full mt-4"
            >
              Batal
            </button>
          </div>
        )}

        {scanState === 'processing' && (
          <div className="text-center">
            <Loader2 className="w-16 h-16 animate-spin text-[var(--green-nature)] mx-auto mb-4" />
            <p className="font-bold text-gray-700 animate-pulse">Memverifikasi Barcode...</p>
          </div>
        )}

        {scanState === 'success' && (
          <div className="success-animation absolute inset-0 rounded-xl">
            <CheckCircle2 className="success-checkmark w-24 h-24 text-white mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Terkonfirmasi!</h2>
            <p className="text-white/90 text-center max-w-[250px]">
              Pesanan selesai. Dana akan diteruskan ke saldo pemasok.
            </p>
          </div>
        )}

        {scanState === 'error' && (
          <div className="text-center w-full">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Scan Gagal</h2>
            <p className="text-red-600 mb-6">{errorMsg}</p>
            
            <button 
              onClick={() => setScanState('scanning')}
              className="btn btn-primary btn-full"
            >
              Coba Scan Ulang
            </button>
          </div>
        )}

      </div>
      
      {/* Required global styles override for html5-qrcode UI */}
      <style dangerouslySetInnerHTML={{__html: `
        #reader { border: none !important; }
        #reader__dashboard_section_csr button {
          background: var(--green-nature) !important;
          color: white !important;
          border: none !important;
          padding: 8px 16px !important;
          border-radius: 8px !important;
          font-weight: bold !important;
          margin-top: 10px;
        }
      `}} />
    </div>
  )
}
