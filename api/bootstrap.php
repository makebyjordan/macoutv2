<?php

declare(strict_types=1);

require_once __DIR__ . '/config.php';

function ensureDatabase(): void
{
    $db = getConnection();
    $db->exec('CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        image TEXT NOT NULL,
        price REAL NOT NULL,
        buyLink TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    );');

    $db->exec('CREATE TABLE IF NOT EXISTS testimonials (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        review TEXT NOT NULL,
        stars INTEGER NOT NULL,
        avatar TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    );');

    $db->exec('CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    );');
}

function seedDatabaseIfEmpty(): void
{
    $db = getConnection();

    $count = (int) $db->query('SELECT COUNT(*) as total FROM products')->fetchColumn();
    if ($count > 0) {
        return;
    }

    $seedFile = __DIR__ . '/../data/seed.json';
    if (!file_exists($seedFile)) {
        return;
    }

    $seedData = json_decode((string) file_get_contents($seedFile), true);
    if (!is_array($seedData)) {
        return;
    }

    foreach ($seedData['products'] ?? [] as $product) {
        $stmt = $db->prepare('INSERT INTO products (id, name, description, image, price, buyLink, createdAt, updatedAt)
            VALUES (:id, :name, :description, :image, :price, :buyLink, :createdAt, :updatedAt)');
        $stmt->execute($product);
    }

    foreach ($seedData['transactions'] ?? [] as $transaction) {
        $stmt = $db->prepare('INSERT INTO transactions (id, type, title, description, amount, date, createdAt, updatedAt)
            VALUES (:id, :type, :title, :description, :amount, :date, :createdAt, :updatedAt)');
        $stmt->execute($transaction);
    }

    foreach ($seedData['testimonials'] ?? [] as $testimonial) {
        $stmt = $db->prepare('INSERT INTO testimonials (id, name, review, stars, avatar, createdAt, updatedAt)
            VALUES (:id, :name, :review, :stars, :avatar, :createdAt, :updatedAt)');
        $stmt->execute($testimonial);
    }
}

ensureDatabase();
seedDatabaseIfEmpty();
