<?php

namespace App\Services;

use App\Models\Directory;
use App\Services\AppContainer;

class DirectoryService
{
    private string $basePath;

    public function __construct()
    {
        $this->basePath = AppContainer::get('settings')['upload_dir'];
    }

    public function getAll(): array
    {
        return Directory::with(['children', 'files'])->whereNull('parent_id')->get()->toArray();
    }

    public function getById(int $id): ?Directory
    {
        return Directory::with(['children', 'files'])->find($id);
    }

    public function create(array $data): Directory
    {
        $directory = new Directory();
        $directory->name = $data['name'];
        $directory->parent_id = $data['parent_id'] ?? null;

        $path = $this->buildPath($directory->parent_id, $data['name']);
        $directory->path = $path;

        $this->createPhysicalDirectory($path);
        $directory->save();

        return $directory;
    }

    public function update(int $id, array $data): ?Directory
    {
        $directory = Directory::find($id);
        if (!$directory) {
            return null;
        }

        $oldPath = $directory->path;
        $directory->name = $data['name'];

        $newPath = $this->buildPath($directory->parent_id, $data['name']);
        $directory->path = $newPath;

        $this->renamePhysicalDirectory($oldPath, $newPath);
        $directory->save();

        return $directory;
    }

    public function delete(int $id): bool
    {
        $directory = Directory::find($id);
        if (!$directory) {
            return false;
        }

        $this->deletePhysicalDirectory($directory->path);
        $directory->delete();

        return true;
    }

    private function buildPath(?int $parentId, string $name): string
    {
        if ($parentId) {
            $parent = Directory::find($parentId);
            return $parent ? $parent->path . '/' . $name : $name;
        }
        return $name;
    }

    private function createPhysicalDirectory(string $path): void
    {
        $fullPath = $this->basePath . '/files/' . $path;
        if (!is_dir($fullPath)) {
            mkdir($fullPath, 0755, true);
        }
    }

    private function renamePhysicalDirectory(string $oldPath, string $newPath): void
    {
        $oldFullPath = $this->basePath . '/files/' . $oldPath;
        $newFullPath = $this->basePath . '/files/' . $newPath;

        if (is_dir($oldFullPath)) {
            rename($oldFullPath, $newFullPath);
        }
    }

    private function deletePhysicalDirectory(string $path): void
    {
        $fullPath = $this->basePath . '/files/' . $path;
        if (is_dir($fullPath)) {
            rmdir($fullPath);
        }
    }
}