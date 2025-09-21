<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RoleUser extends Model
{
    public $fillable = ["user_id", "role_id"];
    public $table = "role_user";
}
