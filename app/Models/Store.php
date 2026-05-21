<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Store extends Model
{
    use HasUuids;

    protected $table = 'stores';

    protected $fillable = [
        'owner_id',
        'store_name',
        'description',
        'address',
        'location_lat',
        'location_long',
        'verified',
        'wallet_balance',
    ];

    protected $casts = [
        'verified' => 'boolean',
        'location_lat' => 'decimal:8',
        'location_long' => 'decimal:8',
        'wallet_balance' => 'decimal:2',
    ];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(Profile::class, 'owner_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class);
    }
}
