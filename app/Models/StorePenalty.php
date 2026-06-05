<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StorePenalty extends Model
{
    use HasUuids;

    protected $table = 'store_penalties';

    protected $fillable = [
        'store_id',
        'order_id',
        'penalty_amount',
        'reason',
    ];

    protected $casts = [
        'penalty_amount' => 'decimal:2',
    ];

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
