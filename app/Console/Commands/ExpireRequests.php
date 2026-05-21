<?php

namespace App\Console\Commands;

use App\Models\AgriRequest;
use App\Services\NotificationService;
use Illuminate\Console\Command;

class ExpireRequests extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'requests:expire';

    /**
     * The console command description.
     */
    protected $description = 'Auto-close open RFQs whose deadline has passed without an accepted bid.';

    public function __construct(private NotificationService $notifications)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $expiredRequests = AgriRequest::where('status', 'open')
            ->whereDate('deadline', '<', now()->toDateString())
            ->get();

        $count = 0;

        foreach ($expiredRequests as $rfq) {
            $rfq->update(['status' => 'closed']);

            $this->notifications->send(
                $rfq->customer_id,
                'new_rfq', // reuse type; could add 'rfq_expired' to enum in future
                "Permintaan lelang Anda untuk {$rfq->item_name} telah kadaluarsa karena tidak ada penawaran yang diterima dalam tenggat waktu.",
                $rfq->id
            );

            $count++;
        }

        $this->info("Expired {$count} request(s).");

        return self::SUCCESS;
    }
}
