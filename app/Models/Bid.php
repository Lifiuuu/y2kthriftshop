<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Bid extends Model
{
    use HasUuids;

    protected $table = 'bids';

    protected $fillable = [
        'request_id',
        'store_id',
        'bid_price',
        'notes',
        'status',
    ];

    protected $casts = [
        'bid_price' => 'decimal:2',
    ];

    public function request(): BelongsTo
    {
        return $this->belongsTo(AgriRequest::class, 'request_id');
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }
}
