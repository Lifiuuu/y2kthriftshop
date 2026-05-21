<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AgriRequest extends Model
{
    use HasUuids;

    protected $table = 'requests';

    protected $fillable = [
        'customer_id',
        'item_name',
        'category',
        'volume',
        'budget_limit',
        'deadline',
        'notes',
        'status',
        'location_lat',
        'location_long',
    ];

    protected $casts = [
        'volume' => 'integer',
        'budget_limit' => 'decimal:2',
        'deadline' => 'date',
        'location_lat' => 'decimal:8',
        'location_long' => 'decimal:8',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Profile::class, 'customer_id');
    }

    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class, 'request_id');
    }

    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }
}
