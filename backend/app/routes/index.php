<?php

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use App\Services\DirectoryService;
use App\Services\FileService;
use App\Services\TemplateService;

$directoryService = new DirectoryService();
$fileService = new FileService();
$templateService = new TemplateService();

function jsonResponse(ResponseInterface $response, mixed $data, int $status = 200): ResponseInterface
{
    $response->getBody()->write(json_encode($data));
    return $response->withHeader('Content-Type', 'application/json')->withStatus($status);
}

$app = \Slim\Factory\AppFactory::create();

$app->get('/', function (ServerRequestInterface $request, ResponseInterface $response) {
    return jsonResponse($response, ['message' => 'Academic Manager API', 'version' => '1.0.0']);
});

$app->group('/api', function ($group) use ($directoryService, $fileService, $templateService) {

    $group->get('/directories', function (ServerRequestInterface $request, ResponseInterface $response) use ($directoryService) {
        $data = $directoryService->getAll();
        return jsonResponse($response, $data);
    });

    $group->get('/directories/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($directoryService) {
        $id = (int) $request->getAttribute('id');
        $data = $directoryService->getById($id);
        if (!$data) {
            return jsonResponse($response, ['error' => 'Directory not found'], 404);
        }
        return jsonResponse($response, $data);
    });

    $group->post('/directories', function (ServerRequestInterface $request, ResponseInterface $response) use ($directoryService) {
        $body = $request->getParsedBody();
        $directory = $directoryService->create($body);
        return jsonResponse($response, $directory->toArray(), 201);
    });

    $group->put('/directories/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($directoryService) {
        $id = (int) $request->getAttribute('id');
        $body = $request->getParsedBody();
        $directory = $directoryService->update($id, $body);
        if (!$directory) {
            return jsonResponse($response, ['error' => 'Directory not found'], 404);
        }
        return jsonResponse($response, $directory->toArray());
    });

    $group->delete('/directories/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($directoryService) {
        $id = (int) $request->getAttribute('id');
        $result = $directoryService->delete($id);
        return jsonResponse($response, ['success' => $result]);
    });

    $group->get('/files', function (ServerRequestInterface $request, ResponseInterface $response) use ($fileService) {
        $directoryId = $request->getQueryParams('directory_id');
        $data = $fileService->getAll($directoryId ? (int) $directoryId : null);
        return jsonResponse($response, $data);
    });

    $group->get('/files/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($fileService) {
        $id = (int) $request->getAttribute('id');
        $data = $fileService->getById($id);
        if (!$data) {
            return jsonResponse($response, ['error' => 'File not found'], 404);
        }
        return jsonResponse($response, $data);
    });

    $group->post('/files', function (ServerRequestInterface $request, ResponseInterface $response) use ($fileService) {
        $uploadedFiles = $request->getUploadedFiles();
        $body = $request->getParsedBody();

        if (empty($uploadedFiles['file'])) {
            return jsonResponse($response, ['error' => 'No file uploaded'], 400);
        }

        $uploadedFile = $uploadedFiles['file'];
        $directoryId = (int) ($body['directory_id'] ?? 1);

        $file = $fileService->upload($uploadedFile->toArray(), $directoryId);
        return jsonResponse($response, $file->toArray(), 201);
    });

    $group->get('/files/{id}/download', function (ServerRequestInterface $request, ResponseInterface $response) use ($fileService) {
        $id = (int) $request->getAttribute('id');
        $fileData = $fileService->download($id);

        if (!$fileData) {
            return jsonResponse($response, ['error' => 'File not found'], 404);
        }

        $response = $response->withHeader('Content-Type', 'application/octet-stream');
        $response = $response->withHeader('Content-Disposition', 'attachment; filename="' . $fileData['name'] . '"');

        $stream = fopen($fileData['path'], 'rb');
        $response->getBody()->write(fread($stream, filesize($fileData['path'])));
        fclose($stream);

        return $response;
    });

    $group->delete('/files/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($fileService) {
        $id = (int) $request->getAttribute('id');
        $result = $fileService->delete($id);
        return jsonResponse($response, ['success' => $result]);
    });

    $group->get('/templates', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $data = $templateService->getAll();
        return jsonResponse($response, $data);
    });

    $group->get('/templates/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $id = (int) $request->getAttribute('id');
        $data = $templateService->getById($id);
        if (!$data) {
            return jsonResponse($response, ['error' => 'Template not found'], 404);
        }
        return jsonResponse($response, $data);
    });

    $group->post('/templates', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $uploadedFiles = $request->getUploadedFiles();
        $body = $request->getParsedBody();

        if (empty($uploadedFiles['file'])) {
            return jsonResponse($response, ['error' => 'No file uploaded'], 400);
        }

        $fields = json_decode($body['fields'] ?? '[]', true) ?? [];
        $directoryId = (int) ($body['directory_id'] ?? 1);

        $template = $templateService->createFromFile(
            $uploadedFiles['file']->toArray(),
            $fields,
            $directoryId
        );

        return jsonResponse($response, $template->toArray(), 201);
    });

    $group->post('/documents/from-template', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $body = $request->getParsedBody();

        $templateId = (int) ($body['template_id'] ?? 0);
        $directoryId = (int) ($body['directory_id'] ?? 1);
        $documentName = $body['name'] ?? 'Untitled';
        $data = json_decode($body['data'] ?? '{}', true) ?? [];

        $document = $templateService->createDocumentFromTemplate($templateId, $data, $directoryId, $documentName);
        return jsonResponse($response, $document->toArray(), 201);
    });

    $group->put('/documents/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $id = (int) $request->getAttribute('id');
        $body = $request->getParsedBody();
        $data = json_decode($body['data'] ?? '{}', true) ?? [];

        $document = $templateService->updateDocumentContent($id, $data);
        if (!$document) {
            return jsonResponse($response, ['error' => 'Document not found'], 404);
        }
        return jsonResponse($response, $document->toArray());
    });

    $group->post('/documents/{id}/complete', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $id = (int) $request->getAttribute('id');
        $document = $templateService->markAsCompleted($id);
        if (!$document) {
            return jsonResponse($response, ['error' => 'Document not found'], 404);
        }
        return jsonResponse($response, $document->toArray());
    });

    $group->get('/documents/{id}/export-pdf', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $id = (int) $request->getAttribute('id');
        $result = $templateService->exportToPdf($id);

        if (!$result) {
            return jsonResponse($response, ['error' => 'Document not found or PDF conversion failed'], 404);
        }

        $stream = fopen($result['path'], 'rb');
        $response = $response->withHeader('Content-Type', 'application/pdf');
        $response = $response->withHeader('Content-Disposition', 'attachment; filename="' . $result['name'] . '"');
        $response->getBody()->write(fread($stream, filesize($result['path'])));
        fclose($stream);

        return $response;
    });

    $group->delete('/templates/{id}', function (ServerRequestInterface $request, ResponseInterface $response) use ($templateService) {
        $id = (int) $request->getAttribute('id');
        $result = $templateService->delete($id);
        return jsonResponse($response, ['success' => $result]);
    });
});

return $app;