<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Order;
use App\Models\Product;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ExpireUnpaidOrders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'orders:expire';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Batalkan pesanan yang belum dibayar setelah 24 jam';

    /**
     * Execute the console command.
     */
    public function handle(NotificationService $notifications)
    {
        // Mencari pesanan pending, belum bayar, dan sudah lebih dari 24 jam
        $expiredOrders = Order::where('status', 'pending')
            ->where('payment_status', 'unpaid')
            ->whereNull('payment_receipt_url')
            ->where('created_at', '<', Carbon::now()->subHours(24))
            ->get();

        if ($expiredOrders->isEmpty()) {
            $this->info('Tidak ada pesanan kadaluarsa yang ditemukan.');
            return;
        }

        $count = 0;

        foreach ($expiredOrders as $order) {
            try {
                DB::transaction(function () use ($order) {
                    // Kembalikan stok produk
                    foreach ($order->items as $item) {
                        $product = Product::lockForUpdate()->find($item->product_id);
                        if ($product) {
                            $product->increment('stock', $item->quantity);
                            // Jika sebelumnya produk dinonaktifkan karena stok 0, aktifkan kembali
                            if ($product->stock > 0 && !$product->is_active) {
                                $product->update(['is_active' => true]);
                            }
                        }
                    }

                    // Batalkan pesanan
                    $order->update(['status' => 'cancelled']);
                });

                // Kirim notifikasi ke pelanggan
                $notifications->send(
                    $order->customer_id,
                    'order_completed', // Menggunakan tipe yang valid dari db constraint sebelumnya
                    "Pesanan #{$order->id} dibatalkan otomatis karena melebihi batas waktu pembayaran 24 jam.",
                    $order->id
                );

                // Kirim notifikasi ke supplier
                $notifications->send(
                    $order->store->owner_id,
                    'order_completed',
                    "Pesanan #{$order->id} dibatalkan otomatis karena pembeli tidak melakukan pembayaran dalam 24 jam.",
                    $order->id
                );

                $count++;
            } catch (\Exception $e) {
                $this->error("Gagal membatalkan pesanan #{$order->id}: " . $e->getMessage());
            }
        }

        $this->info("Berhasil membatalkan {$count} pesanan yang belum dibayar.");
    }
}
