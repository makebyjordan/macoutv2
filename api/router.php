<?php

declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$segments = array_values(array_filter(explode('/', trim($path, '/'))));

if (($segments[0] ?? '') !== 'api') {
    jsonResponse(['error' => 'Not found'], 404);
}

$resource = $segments[1] ?? '';
$id = $segments[2] ?? null;

switch ($resource) {
    case 'products':
        handleProducts($method, $id);
        break;
    case 'testimonials':
        handleTestimonials($method, $id);
        break;
    case 'transactions':
        handleTransactions($method, $id);
        break;
    default:
        jsonResponse(['error' => 'Not found'], 404);
}

function handleProducts(string $method, ?string $id): void
{
    $db = getConnection();

    if ($method === 'GET' && $id === null) {
        $stmt = $db->query('SELECT * FROM products ORDER BY name ASC');
        jsonResponse($stmt->fetchAll());
    }

    if ($method === 'GET' && $id !== null) {
        $stmt = $db->prepare('SELECT * FROM products WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $product = $stmt->fetch();
        if (!$product) {
            jsonResponse(['error' => 'Product not found'], 404);
        }
        jsonResponse($product);
    }

    if ($method === 'POST') {
        $data = readJsonBody();
        $newProduct = [
            'id' => $data['id'] ?? generateId('prod_'),
            'name' => $data['name'] ?? '',
            'description' => $data['description'] ?? '',
            'image' => $data['image'] ?? '',
            'price' => (float) ($data['price'] ?? 0),
            'buyLink' => $data['buyLink'] ?? '',
            'createdAt' => isoNow(),
            'updatedAt' => isoNow(),
        ];

        $stmt = $db->prepare('INSERT INTO products (id, name, description, image, price, buyLink, createdAt, updatedAt)
            VALUES (:id, :name, :description, :image, :price, :buyLink, :createdAt, :updatedAt)');
        $stmt->execute($newProduct);
        jsonResponse($newProduct, 201);
    }

    if ($method === 'PUT' && $id !== null) {
        $data = readJsonBody();
        $stmt = $db->prepare('UPDATE products SET name = :name, description = :description, image = :image,
            price = :price, buyLink = :buyLink, updatedAt = :updatedAt WHERE id = :id');
        $stmt->execute([
            'id' => $id,
            'name' => $data['name'] ?? '',
            'description' => $data['description'] ?? '',
            'image' => $data['image'] ?? '',
            'price' => (float) ($data['price'] ?? 0),
            'buyLink' => $data['buyLink'] ?? '',
            'updatedAt' => isoNow(),
        ]);

        handleProducts('GET', $id);
    }

    if ($method === 'DELETE' && $id !== null) {
        $stmt = $db->prepare('DELETE FROM products WHERE id = :id');
        $stmt->execute(['id' => $id]);
        jsonResponse(['success' => true]);
    }

    jsonResponse(['error' => 'Unsupported method'], 405);
}

function handleTestimonials(string $method, ?string $id): void
{
    $db = getConnection();

    if ($method === 'GET' && $id === null) {
        $stmt = $db->query('SELECT * FROM testimonials ORDER BY createdAt DESC');
        jsonResponse($stmt->fetchAll());
    }

    if ($method === 'POST') {
        $data = readJsonBody();
        $newTestimonial = [
            'id' => $data['id'] ?? generateId('testi_'),
            'name' => $data['name'] ?? '',
            'review' => $data['review'] ?? '',
            'stars' => (int) ($data['stars'] ?? 5),
            'avatar' => $data['avatar'] ?? '',
            'createdAt' => isoNow(),
            'updatedAt' => isoNow(),
        ];

        $stmt = $db->prepare('INSERT INTO testimonials (id, name, review, stars, avatar, createdAt, updatedAt)
            VALUES (:id, :name, :review, :stars, :avatar, :createdAt, :updatedAt)');
        $stmt->execute($newTestimonial);
        jsonResponse($newTestimonial, 201);
    }

    if ($method === 'DELETE' && $id !== null) {
        $stmt = $db->prepare('DELETE FROM testimonials WHERE id = :id');
        $stmt->execute(['id' => $id]);
        jsonResponse(['success' => true]);
    }

    jsonResponse(['error' => 'Unsupported method'], 405);
}

function handleTransactions(string $method, ?string $id): void
{
    $db = getConnection();

    if ($method === 'GET' && $id === null) {
        $stmt = $db->query('SELECT * FROM transactions ORDER BY date DESC');
        $transactions = $stmt->fetchAll();
        jsonResponse($transactions);
    }

    if ($method === 'GET' && $id !== null) {
        $stmt = $db->prepare('SELECT * FROM transactions WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $transaction = $stmt->fetch();
        if (!$transaction) {
            jsonResponse(['error' => 'Transaction not found'], 404);
        }
        jsonResponse($transaction);
    }

    if ($method === 'POST') {
        $data = readJsonBody();
        $newTransaction = [
            'id' => $data['id'] ?? generateId('txn_'),
            'type' => $data['type'] ?? 'income',
            'title' => $data['title'] ?? '',
            'description' => $data['description'] ?? null,
            'amount' => (float) ($data['amount'] ?? 0),
            'date' => $data['date'] ?? isoNow(),
            'createdAt' => isoNow(),
            'updatedAt' => isoNow(),
        ];

        $stmt = $db->prepare('INSERT INTO transactions (id, type, title, description, amount, date, createdAt, updatedAt)
            VALUES (:id, :type, :title, :description, :amount, :date, :createdAt, :updatedAt)');
        $stmt->execute($newTransaction);
        jsonResponse($newTransaction, 201);
    }

    if ($method === 'PUT' && $id !== null) {
        $data = readJsonBody();
        $stmt = $db->prepare('UPDATE transactions SET type = :type, title = :title, description = :description,
            amount = :amount, date = :date, updatedAt = :updatedAt WHERE id = :id');
        $stmt->execute([
            'id' => $id,
            'type' => $data['type'] ?? 'income',
            'title' => $data['title'] ?? '',
            'description' => $data['description'] ?? null,
            'amount' => (float) ($data['amount'] ?? 0),
            'date' => $data['date'] ?? isoNow(),
            'updatedAt' => isoNow(),
        ]);

        handleTransactions('GET', $id);
    }

    if ($method === 'DELETE' && $id !== null) {
        $stmt = $db->prepare('DELETE FROM transactions WHERE id = :id');
        $stmt->execute(['id' => $id]);
        jsonResponse(['success' => true]);
    }

    jsonResponse(['error' => 'Unsupported method'], 405);
}
