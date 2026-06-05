<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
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
        'proof_of_land_image',
        'qris_image',
        'bank_name',
        'account_number',
        'account_owner',
        'delivery_fee_per_km',
        'delivery_time_slots',
        // Xendit xenPlatform fields
        'xendit_sub_account_id',
        'active_balance',
        'escrow_balance',
    ];

    protected $casts = [
        'verified'       => 'boolean',
        'location_lat'   => 'decimal:8',
        'location_long'  => 'decimal:8',
        'delivery_fee_per_km' => 'decimal:2',
        'active_balance' => 'decimal:2',
        'escrow_balance' => 'decimal:2',
    ];

    protected function deliveryTimeSlots(): Attribute
    {
        return Attribute::make(
            get: function ($value) {
                if (is_array($value)) {
                    return $value;
                }

                if ($value === null || $value === '') {
                    return [];
                }

                $text = (string) $value;

                if ($text[0] === '{' && str_ends_with($text, '}')) {
                    $inner = trim(substr($text, 1, -1));
                    if ($inner === '') {
                        return [];
                    }

                    $items = preg_split('/","|,/', $inner) ?: [];

                    return array_values(array_filter(array_map(function ($item) {
                        $item = trim($item);
                        $item = trim($item, '"');
                        $item = str_replace(['\\"', '\\\\'], ['"', '\\'], $item);
                        return $item;
                    }, $items), fn ($item) => $item !== ''));
                }

                $decoded = json_decode($text, true);
                if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                    return array_values(array_filter(array_map('strval', $decoded)));
                }

                return [$text];
            },
            set: function ($value) {
                $items = is_array($value) ? $value : [$value];
                $items = array_values(array_filter(array_map(function ($item) {
                    return trim((string) $item);
                }, $items), fn ($item) => $item !== '' && $item !== ' - '));

                $escaped = array_map(function ($item) {
                    $item = str_replace(['\\', '"'], ['\\\\', '\\"'], $item);
                    return '"' . $item . '"';
                }, $items);

                return '{' . implode(',', $escaped) . '}';
            }
        );
    }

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

    public function penalties(): HasMany
    {
        return $this->hasMany(StorePenalty::class);
    }
}
