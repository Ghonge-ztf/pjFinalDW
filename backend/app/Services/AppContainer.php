<?php

namespace App\Services;

use Psr\Container\ContainerInterface;

class AppContainer
{
    private static ?ContainerInterface $container = null;

    public static function setContainer(ContainerInterface $container): void
    {
        self::$container = $container;
    }

    public static function getContainer(): ContainerInterface
    {
        return self::$container;
    }

    public static function get(string $id)
    {
        return self::$container->get($id);
    }
}