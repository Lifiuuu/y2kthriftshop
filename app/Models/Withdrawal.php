<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Withdrawal extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'store_id',
        'admin_id',
        'amount',
        'status',
        'xendit_disbursement_id',
        'bank_code',
        'account_number',
        'account_owner',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
    ];

    /** Belongs to a Supplier Store (nullable for admin withdrawals) */
    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    /** Belongs to an Admin Profile (nullable for supplier withdrawals) */
    public function admin()
    {
        return $this->belongsTo(Profile::class, 'admin_id');
    }

    /** Helper: is this a supplier withdrawal? */
    public function isSupplierWithdrawal(): bool
    {
        return $this->store_id !== null;
    }

    /** Helper: is this an admin withdrawal? */
    public function isAdminWithdrawal(): bool
    {
        return $this->admin_id !== null;
    }
}
