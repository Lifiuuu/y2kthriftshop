import { MessageCircle } from 'lucide-react'

export default function ChatPage() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[70vh] bg-transparent text-center p-8">
      <div className="glass-panel p-12 flex flex-col items-center rounded-[3rem] shadow-sm border-0 bg-white/60 backdrop-blur-md max-w-lg w-full">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-emerald-400 rounded-full blur-xl opacity-20 animate-pulse"></div>
          <div className="w-28 h-28 rounded-full bg-emerald-50/80 backdrop-blur flex items-center justify-center shadow-inner border border-emerald-100 relative z-10">
            <MessageCircle className="w-14 h-14 text-emerald-500" />
          </div>
        </div>
        <h3 className="font-black text-slate-900 text-3xl mb-4 tracking-tight">Mulai Percakapan</h3>
        <p className="text-slate-500 text-center leading-relaxed font-medium">
          Pilih percakapan dari daftar di sebelah kiri untuk mulai mengirim pesan, bernegosiasi harga, atau sekadar menyapa pemasok Anda.
        </p>
      </div>
    </div>
  )
}
