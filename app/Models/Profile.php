<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Profile extends Model
{
    use HasUuids;

    protected $table = 'profiles';

    protected $fillable = [
        'id',
        'email',
        'full_name',
        'role',
        'avatar_url',
        'phone',
    ];

    protected $hidden = ['created_at', 'updated_at'];

    public function store(): HasOne
    {
        return $this->hasOne(Store::class, 'owner_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'customer_id');
    }

    public function requests(): HasMany
    {
        return $this->hasMany(AgriRequest::class, 'customer_id');
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class, 'user_id');
    }
}
