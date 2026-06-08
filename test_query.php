<?php
echo json_encode(\App\Models\AgriRequest::with(['bids' => function($q) {
    $q->whereIn('payment_status', ['menunggu_verifikasi_dp', 'dp_dibayar'])->with('store');
}])->get());
