<?php

use App\Services\AppContainer;
use DI\Container;
use Illuminate\Database\Capsule\Manager as Capsule;
use Monolog\Logger;
use Monolog\Handler\StreamHandler;
use Psr\Log\LogLevel;
use Psr\Container\ContainerInterface;
use Slim\Factory\AppFactory;
use Slim\Factory\ServerRequestCreatorFactory;

require_once __DIR__ . '/../vendor/autoload.php';


ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);


class SimpleContainer implements ContainerInterface
{
    private $entries = [];

    public function get($id)
    {
        if (!$this->has($id)) {
            throw new class("No entry found for '$id'.") extends RuntimeException implements \Psr\Container\NotFoundExceptionInterface {
            };
        }

        $entry = $this->entries[$id];
        return is_callable($entry) ? $entry($this) : $entry;
    }

    public function has($id): bool
    {
        return array_key_exists($id, $this->entries);
    }

    public function set(string $id, $value): void
    {
        $this->entries[$id] = $value;
    }
}

$container = new SimpleContainer();

AppContainer::setContainer($container);

$container->set('settings', function () {
    return [
        'displayErrorDetails' => true,
        'logErrors' => true,
        'logErrorDetails' => true,
        'upload_dir' => __DIR__ . '/../uploads',
        'templates_dir' => __DIR__ . '/../uploads/templates',
        'documents_dir' => __DIR__ . '/../uploads/documents',
        'files_dir' => __DIR__ . '/../uploads/files',
    ];
});

$container->set('logger', function () {
    $logger = new Logger('app');
    $logger->pushHandler(new StreamHandler(__DIR__ . '/../logs/app.log', LogLevel::DEBUG));
    return $logger;
});

$capsule = new Capsule();
$capsule->addConnection([
    'driver' => 'mysql',
    'host' => 'localhost',
    'database' => 'academic_manager',
    'username' => 'root',
    'password' => '15265294',
    'charset' => 'utf8mb4',
    'collation' => 'utf8mb4_unicode_ci',
    'prefix' => '',
]);

$capsule->setAsGlobal();
$capsule->bootEloquent();

$container->set('db', function () use ($capsule) {
    return $capsule->getDatabaseManager();
});

AppFactory::setContainer($container);
$app = AppFactory::create();

$app->addBodyParsingMiddleware();

$serverRequestCreator = ServerRequestCreatorFactory::create();
$request = $serverRequestCreator->createServerRequestFromGlobals();

$app->addRoutingMiddleware();

$errorMiddleware = $app->addErrorMiddleware(true, true, true);

require_once __DIR__ . '/../app/routes/index.php';

$app->run($request);
