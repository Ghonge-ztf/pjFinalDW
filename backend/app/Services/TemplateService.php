<?php

namespace App\Services;

use App\Models\Template;
use App\Models\Document;
use App\Models\File;
use App\Models\Directory;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\Element\Text;
use PhpOffice\PhpWord\Element\Table;
use PhpOffice\PhpWord\Element\Variable;
use App\Services\AppContainer;

class TemplateService
{
    private string $basePath;
    private PhpWord $phpword;

    public function __construct()
    {
        $this->basePath = AppContainer::get('settings')['upload_dir'];
        $this->phpword = new PhpWord();
    }

    public function getAll(): array
    {
        return Template::all()->toArray();
    }

    public function getById(int $id): ?Template
    {
        return Template::find($id);
    }

    public function createFromFile(array $file, array $fields, int $directoryId): Template
    {
        $originalName = pathinfo($file['name'], PATHINFO_FILENAME);
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $safeName = uniqid() . '_' . time() . '.' . $extension;

        $directory = Directory::findOrFail($directoryId);
        $relativePath = 'templates/' . $safeName;
        $fullPath = $this->basePath . '/' . $relativePath;

        $templatesDir = $this->basePath . '/templates';
        if (!is_dir($templatesDir)) {
            mkdir($templatesDir, 0755, true);
        }

        move_uploaded_file($file['tmp_name'], $fullPath);

        $template = new Template();
        $template->name = $originalName;
        $template->file_path = $relativePath;
        $template->fields = $fields;
        $template->save();

        return $template;
    }

    public function createDocumentFromTemplate(int $templateId, array $data, int $directoryId, string $documentName): Document
    {
        $template = Template::findOrFail($templateId);

        $templatePath = $this->basePath . '/' . $template->file_path;
        if (!file_exists($templatePath)) {
            throw new \Exception('Template file not found');
        }

        $document = new \PhpOffice\PhpWord\TemplateProcessor($templatePath);

        foreach ($data as $key => $value) {
            $document->setValue($key, $value);
        }

        $directory = Directory::findOrFail($directoryId);
        $safeName = uniqid() . '_' . time() . '.docx';
        $relativePath = $directory->path . '/' . $safeName;
        $fullPath = $this->basePath . '/documents/' . $relativePath;

        $documentsDir = dirname($fullPath);
        if (!is_dir($documentsDir)) {
            mkdir($documentsDir, 0755, true);
        }

        $document->saveAs($fullPath);

        $fileModel = new File();
        $fileModel->name = $documentName . '.docx';
        $fileModel->path = 'documents/' . $relativePath;
        $fileModel->type = 'docx';
        $fileModel->directory_id = $directoryId;
        $fileModel->size = filesize($fullPath);
        $fileModel->save();

        $documentModel = new Document();
        $documentModel->name = $documentName;
        $documentModel->file_id = $fileModel->id;
        $documentModel->template_id = $templateId;
        $documentModel->status = Document::STATUS_DRAFT;
        $documentModel->data = $data;
        $documentModel->save();

        return $documentModel;
    }

    public function updateDocumentContent(int $documentId, array $data): ?Document
    {
        $document = Document::find($documentId);
        if (!$document) {
            return null;
        }

        $document->data = array_merge($document->data ?? [], $data);
        $document->save();

        return $document;
    }

    public function markAsCompleted(int $documentId): ?Document
    {
        $document = Document::find($documentId);
        if (!$document) {
            return null;
        }

        $document->status = Document::STATUS_COMPLETED;
        $document->save();

        return $document;
    }

    public function exportToPdf(int $documentId): ?array
    {
        $document = Document::with('file')->find($documentId);
        if (!$document || !$document->file) {
            return null;
        }

        $docxPath = $this->basePath . '/' . $document->file->path;
        if (!file_exists($docxPath)) {
            return null;
        }

        $pdfPath = str_replace('.docx', '.pdf', $docxPath);
        $pdfRelativePath = str_replace('.docx', '.pdf', $document->file->path);

        $this->convertToPdf($docxPath, $pdfPath);

        return [
            'path' => $pdfPath,
            'relative_path' => $pdfRelativePath,
            'name' => pathinfo($document->file->name, PATHINFO_FILENAME) . '.pdf',
        ];
    }

    private function convertToPdf(string $docxPath, string $pdfPath): void
    {
        $command = sprintf(
            'libreoffice --headless --convert-to pdf --outdir %s %s 2>/dev/null',
            escapeshellarg(dirname($pdfPath)),
            escapeshellarg($docxPath)
        );
        exec($command);
    }

    public function delete(int $id): bool
    {
        $template = Template::find($id);
        if (!$template) {
            return false;
        }

        $fullPath = $this->basePath . '/' . $template->file_path;
        if (file_exists($fullPath)) {
            unlink($fullPath);
        }

        $template->delete();
        return true;
    }
}