<?php

namespace App\Services;

use App\Models\File;
use App\Models\Directory;
use App\Services\AppContainer;

class FileService
{
    private string $basePath;

    public function __construct()
    {
        $this->basePath = AppContainer::get('settings')['upload_dir'];
    }

    public function getAll(?int $directoryId = null): array
    {
        $query = File::with('directory');
        if ($directoryId !== null) {
            $query->where('directory_id', $directoryId);
        }
        return $query->get()->toArray();
    }

    public function getById(int $id): ?File
    {
        return File::find($id);
    }

    public function upload(array $file, int $directoryId): File
    {
        $directory = Directory::findOrFail($directoryId);

        $originalName = $file['name'];
        $extension = pathinfo($originalName, PATHINFO_EXTENSION);
        $safeName = uniqid() . '_' . time() . '.' . $extension;

        $relativePath = $directory->path . '/' . $safeName;
        $fullPath = $this->basePath . '/files/' . $relativePath;

        $dirPath = dirname($fullPath);
        if (!is_dir($dirPath)) {
            mkdir($dirPath, 0755, true);
        }

        move_uploaded_file($file['tmp_name'], $fullPath);

        $fileModel = new File();
        $fileModel->name = $originalName;
        $fileModel->path = $relativePath;
        $fileModel->type = $extension;
        $fileModel->directory_id = $directoryId;
        $fileModel->size = $file['size'];
        $fileModel->save();

        return $fileModel;
    }

    public function download(int $id): ?array
    {
        $file = File::find($id);
        if (!$file) {
            return null;
        }

        $fullPath = $this->basePath . '/files/' . $file->path;
        if (!file_exists($fullPath)) {
            return null;
        }

        return [
            'path' => $fullPath,
            'name' => $file->name,
            'type' => $file->type,
        ];
    }

    public function delete(int $id): bool
    {
        $file = File::find($id);
        if (!$file) {
            return false;
        }

        $fullPath = $this->basePath . '/files/' . $file->path;
        if (file_exists($fullPath)) {
            unlink($fullPath);
        }

        $file->delete();
        return true;
    }

    public function updateContent(int $id, string $content): bool
    {
        $file = File::find($id);
        if (!$file) {
            return false;
        }

        $fullPath = $this->basePath . '/files/' . $file->path;
        return file_put_contents($fullPath, $content) !== false;
    }
}