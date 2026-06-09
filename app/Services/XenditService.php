<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class XenditService
{
    private string $secretKey;
    private string $baseUrl;

    public function __construct()
    {
        $this->secretKey = config('xendit.secret_key');
        $this->baseUrl   = config('xendit.base_url', 'https://api.xendit.co');
    }

    /**
     * Create a Xendit xenPlatform Sub-Account for a Supplier.
     *
     * @param  array{email: string, full_name: string}  $data
     * @return array{id: string, ...}|null
     */
    public function createSubAccount(array $data): ?array
    {
        try {
            $response = Http::withBasicAuth($this->secretKey, '')
                ->post("{$this->baseUrl}/v2/accounts", [
                    'email'       => $data['email'],
                    'type'        => 'OWNED',
                    'public_profile' => [
                        'business_name' => $data['business_name'] ?? $data['full_name'],
                    ],
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('XenditService::createSubAccount failed', [
                'status'   => $response->status(),
                'response' => $response->json(),
                'data'     => $data,
            ]);

            return null;
        } catch (\Throwable $e) {
            Log::error('XenditService::createSubAccount exception', [
                'message' => $e->getMessage(),
                'data'    => $data,
            ]);

            return null;
        }
    }

   public function createInvoice(array $data, string $subAccountId): ?array
    {
        try {
            // Gunakan $data utuh dari controller
            $payload = array_merge($data, [
                'invoice_duration' => 86400, // 24 jam
                'currency'         => 'IDR',
            ]);

            // Route invoice via Supplier Sub-Account (xenPlatform) dan pasang aturan split payment
            $response = Http::withBasicAuth($this->secretKey, '')
                ->withHeaders([
                    'for-user-id'   => $subAccountId,
                    'with-fee-rule' => 'xpfeeru_56965b94-7bf9-436e-bf20-3fe9cb015531' 
                ])
                ->post("{$this->baseUrl}/v2/invoices", $payload);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('XenditService::createInvoice failed', [
                'status'        => $response->status(),
                'response'      => $response->json(),
                'subAccountId'  => $subAccountId,
                'payload_sent'  => $payload
            ]);

            return null;
        } catch (\Throwable $e) {
            Log::error('XenditService::createInvoice exception', [
                'message'      => $e->getMessage(),
                'subAccountId' => $subAccountId,
            ]);

            return null;
        }
    }

    /**
     * Create a Xendit Disbursement (for refund to customer).
     *
     * @param  array  $data  Disbursement payload
     * @param  string|null $subAccountId Supplier xenPlatform Sub-Account ID
     * @return array|null
     */
    public function createDisbursement(array $data, ?string $subAccountId = null): ?array
    {
        try {
            $request = Http::withBasicAuth($this->secretKey, '')
                ->withHeaders(['Idempotency-key' => $data['idempotency_key'] ?? uniqid('disb_', true)]);

            if ($subAccountId) {
                $request->withHeaders(['for-user-id' => $subAccountId]);
            }

            $response = $request->post("{$this->baseUrl}/disbursements", [
                    'external_id'        => $data['external_id'],
                    'bank_code'          => $data['bank_code'],
                    'account_holder_name'=> $data['account_holder_name'] ?? 'Customer',
                    'account_number'     => $data['account_number'],
                    'description'        => $data['description'],
                    'amount'             => $data['amount'],
                    'email_to'           => $data['email_to'] ?? [],
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('XenditService::createDisbursement failed', [
                'status'   => $response->status(),
                'response' => $response->json(),
                'data'     => $data,
            ]);

            return null;
        } catch (\Throwable $e) {
            Log::error('XenditService::createDisbursement exception', [
                'message' => $e->getMessage(),
                'data'    => $data,
            ]);

            return null;
        }
    }
    /**
     * Get Xendit Master Account Balance
     */
    public function getBalance(string $accountType = 'CASH'): ?int
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Basic ' . base64_encode($this->secretKey . ':')
            ])->get("{$this->baseUrl}/balance", [
                'account_type' => $accountType
            ]);

            if ($response->successful()) {
                return $response->json('balance');
            }

            Log::error('XenditService::getBalance failed', [
                'status'   => $response->status(),
                'response' => $response->json()
            ]);

            return null;
        } catch (\Throwable $e) {
            Log::error('XenditService::getBalance exception', [
                'message' => $e->getMessage()
            ]);

            return null;
        }
    }

    /**
     * Transfer funds from a xenPlatform Sub-Account to the Master Account.
     * Used for pulling Platform Fees for COD orders.
     */
    public function createTransferToMaster(string $subAccountId, float $amount, string $reference): ?array
    {
        try {
            $masterAccountId = config('xendit.master_account_id');

            if (!$masterAccountId) {
                Log::error('XenditService::createTransferToMaster failed: XENDIT_MASTER_ACCOUNT_ID is not set in .env');
                return null;
            }

            $response = Http::withBasicAuth($this->secretKey, '')
                ->post("{$this->baseUrl}/transfers", [
                    'reference'           => $reference,
                    'amount'              => (int) $amount,
                    'source_user_id'      => $subAccountId,
                    'destination_user_id' => $masterAccountId,
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('XenditService::createTransferToMaster failed', [
                'status'   => $response->status(),
                'response' => $response->json(),
                'subAccountId' => $subAccountId,
            ]);

            return null;
        } catch (\Throwable $e) {
            Log::error('XenditService::createTransferToMaster exception', [
                'message' => $e->getMessage(),
            ]);

            return null;
        }
    }
}
