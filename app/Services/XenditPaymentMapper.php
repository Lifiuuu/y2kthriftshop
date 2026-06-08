<?php

namespace App\Services;

/**
 * Maps Xendit invoice callback fields to AgriDirect order payment fields.
 *
 * @see https://developers.xendit.co/api-reference/#invoice-callback
 */
class XenditPaymentMapper
{
    private const BANK_CHANNELS = [
        'BCA', 'BNI', 'BRI', 'MANDIRI', 'PERMATA', 'BSI', 'CIMB', 'BJB', 'BNC', 'SAHABAT_SAMPOERNA',
    ];

    /**
     * @return array{payment_method: string, xendit_payment_channel: string|null}
     */
    public static function fromInvoiceCallback(?string $paymentMethod, ?string $paymentChannel): array
    {
        $method  = strtoupper(trim($paymentMethod ?? ''));
        $channel = strtoupper(trim($paymentChannel ?? ''));

        if ($channel === 'QRIS' || $method === 'QR_CODE') {
            return [
                'payment_method'           => 'qris',
                'xendit_payment_channel' => $paymentChannel ? trim($paymentChannel) : 'QRIS',
            ];
        }

        if ($method === 'BANK_TRANSFER' || $method === 'VIRTUAL_ACCOUNT' || self::isBankChannel($channel)) {
            return [
                'payment_method'           => 'va',
                'xendit_payment_channel'   => $paymentChannel ? trim($paymentChannel) : null,
            ];
        }

        if ($method) {
            return [
                'payment_method'           => strtolower($method),
                'xendit_payment_channel'   => $paymentChannel ? trim($paymentChannel) : null,
            ];
        }

        return [
            'payment_method'           => 'va',
            'xendit_payment_channel'   => null,
        ];
    }

    private static function isBankChannel(string $channel): bool
    {
        return in_array($channel, self::BANK_CHANNELS, true);
    }
}
