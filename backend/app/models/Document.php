<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $table = 'documents';
    protected $fillable = ['name', 'file_id', 'template_id', 'status', 'data'];
    public $timestamps = true;

    const STATUS_DRAFT = 'draft';
    const STATUS_IN_PROGRESS = 'in_progress';
    const STATUS_COMPLETED = 'completed';

    protected $casts = [
        'data' => 'array',
    ];

    public function file()
    {
        return $this->belongsTo(File::class, 'file_id');
    }

    public function template()
    {
        return $this->belongsTo(Template::class, 'template_id');
    }
}