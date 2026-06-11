<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Xendit API Configuration (Sandbox Mode)
    |--------------------------------------------------------------------------
    | Secret Key: Get from https://dashboard.xendit.co (Test Mode) → Settings → API Keys
    | Webhook Token: Get from Settings → Webhooks → Callback Token
    */
    'secret_key'          => env('XENDIT_SECRET_KEY', ''),
    'webhook_token'       => env('XENDIT_WEBHOOK_TOKEN', ''),
    'master_account_id'   => env('XENDIT_MASTER_ACCOUNT_ID', ''),
    'base_url'            => 'https://api.xendit.co',

    'platform_fee'   => 6000, // Rp6.000 — total fee platform per transaksi non-COD
    'admin_fee'      => 4000,  // Rp4.000 — bagian admin fee
    'service_fee'    => 2000,  // Rp2.000 — bagian service fee
];
