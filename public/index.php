<?php
// Servir archivos estáticos y redirigir /api a router.php
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$staticFile = __DIR__ . $path;

if ($path !== '/' && file_exists($staticFile) && !is_dir($staticFile)) {
    return readfile($staticFile);
}

if (str_starts_with($path, '/api')) {
    require __DIR__ . '/../api/router.php';
    exit;
}

if ($path === '/dashboard') {
    require __DIR__ . '/dashboard.html';
    exit;
}

require __DIR__ . '/landing.html';
