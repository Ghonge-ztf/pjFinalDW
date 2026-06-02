<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Template extends Model
{
    protected $table = 'templates';
    protected $fillable = ['name', 'file_path', 'fields'];
    public $timestamps = true;

    protected $casts = [
        'fields' => 'array',
    ];

    public function documents()
    {
        return $this->hasMany(Document::class, 'template_id');
    }
}