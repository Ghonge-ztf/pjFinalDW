<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class File extends Model
{
    protected $table = 'files';
    protected $fillable = ['name', 'path', 'type', 'directory_id', 'size'];
    public $timestamps = true;

    public function directory()
    {
        return $this->belongsTo(Directory::class, 'directory_id');
    }

    public function document()
    {
        return $this->hasOne(Document::class, 'file_id');
    }
}