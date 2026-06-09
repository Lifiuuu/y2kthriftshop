<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasUuids;

    protected $table = 'orders';

    protected $fillable = [
        'customer_id',
        'store_id',
        'bid_id',
        'source',
        'is_from_auction',
        'payment_method',
        'payment_status',
        'payment_url',
        'xendit_invoice_id',
        'xendit_payment_channel',
        'delivery_barcode',
        'status',
        'total_price',
        'delivery_distance_km',
        'delivery_fee',
        'admin_fee',
        'service_fee',
        'delivery_address',
        'delivery_time',
        'payment_receipt_url',
        'xendit_dp_invoice_id',
        'xendit_dp_invoice_url',
        'xendit_pelunasan_invoice_id',
        'xendit_pelunasan_invoice_url',
    ];

    protected $casts = [
        'total_price'          => 'decimal:2',
        'delivery_distance_km' => 'decimal:2',
        'delivery_fee'         => 'decimal:2',
        'admin_fee'            => 'decimal:2',
        'service_fee'          => 'decimal:2',
    ];

    // Valid state machine transitions
    public const VALID_TRANSITIONS = [
        'pending'    => ['processing', 'cancelled'],
        'processing' => ['shipped', 'cancelled'],
        'shipped'    => ['completed', 'komplain', 'cancelled'],
        'completed'  => ['komplain'],
        'komplain'   => ['refunded', 'completed'],
        'refunded'   => [],
        'cancelled'  => [],
    ];

    public function canTransitionTo(string $newStatus): bool
    {
        return in_array($newStatus, self::VALID_TRANSITIONS[$this->status] ?? []);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Profile::class, 'customer_id');
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function bid(): BelongsTo
    {
        return $this->belongsTo(Bid::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function refund(): HasOne
    {
        return $this->hasOne(Refund::class);
    }
}
