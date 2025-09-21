<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    public $fillable = ["payment_id", "match_id", "host_id", "amount", "payment_method", "status", "transaction_id", "payment_details", "paid_at"];
}
