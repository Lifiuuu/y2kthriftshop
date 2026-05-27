'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode'

export type ScanState = 'idle' | 'scanning' | 'processing' | 'success' | 'error'

export function useScanner() {
  const router = useRouter()
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)

  useEffect(() => {
    if (scanState === 'scanning') {
      const timer = setTimeout(() => {
        scannerRef.current = new Html5QrcodeScanner(
          'reader',
          {
            fps: 10,
            qrbox: { width: 250, height: 150 },
            supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
            aspectRatio: 1.0,
          },
          false
        )
        scannerRef.current.render(
          (decodedText) => handleScanResult(decodedText),
          () => { /* ignore normal scanning errors */ }
        )
      }, 300)

      return () => {
        clearTimeout(timer)
        if (scannerRef.current) scannerRef.current.clear().catch(console.error)
      }
    }
  }, [scanState])

  const handleScanResult = async (decodedText: string) => {
    if (scannerRef.current) scannerRef.current.clear()
    setScanState('processing')
    try {
      await api.orders.scanBarcode(decodedText)
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')
        audio.play()
      } catch { /* ignore audio errors */ }
      setScanState('success')
      setTimeout(() => router.push('/dashboard/pesanan'), 3000)
    } catch (err: any) {
      setScanState('error')
      if (err.data?.error === 'BARCODE_NOT_FOUND') setErrorMsg('Barcode tidak dikenali atau tidak valid.')
      else if (err.data?.error === 'BARCODE_ALREADY_USED') setErrorMsg('Barcode ini sudah pernah di-scan (Pesanan sudah selesai).')
      else if (err.data?.error === 'BARCODE_WRONG_OWNER') setErrorMsg('Ini bukan pesanan Anda.')
      else if (err.data?.error === 'BARCODE_WRONG_STATUS') setErrorMsg('Pesanan belum dikirim oleh penjual.')
      else setErrorMsg(err.message || 'Gagal memverifikasi barcode.')
    }
  }

  const startScanning = () => setScanState('scanning')
  const stopScanning = () => setScanState('idle')
  const retryScanning = () => setScanState('scanning')

  return { scanState, errorMsg, startScanning, stopScanning, retryScanning }
}
