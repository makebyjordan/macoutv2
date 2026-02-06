# Version 2 – Frontend HTML + Backend PHP

Esta carpeta contiene una versión ligera de Mac Out que mantiene el mismo look & feel del proyecto original, pero usa:

- **Frontend:** HTML + CSS + JavaScript vanilla (landing + dashboard).
- **Backend:** PHP (PDO) con SQLite embebido (`data/app.db`).
- **API:** Rutas REST accesibles bajo `/api/products`, `/api/transactions` y `/api/testimonials`.

## Estructura

```
version2/
├── api/
│   ├── bootstrap.php   # Inicializa la BD y la rellena con seed.json si está vacía
│   ├── config.php      # Conexión PDO + helpers
│   └── router.php      # Endpoints CRUD
├── data/
│   ├── app.db          # Se crea automáticamente
│   └── seed.json       # Datos iniciales
├── public/
│   ├── css/styles.css
│   ├── js/
│   │   ├── api.js
│   │   ├── landing.js
│   │   └── dashboard.js
│   ├── landing.html
│   ├── dashboard.html
│   ├── index.php       # Enruta landing, dashboard y API
│   └── .htaccess       # Reescrituras para Apache
└── README.md
```

## Puesta en marcha local

1. Asegúrate de tener PHP 8.1+ con extensiones `pdo_sqlite`.
2. Desde `version2/public`, ejecuta un servidor embebido:
   ```bash
   php -S localhost:8080 index.php
   ```
3. Abre `http://localhost:8080` para ver la landing.
4. Entra a `http://localhost:8080/dashboard` para gestionar catálogo y testimonios.

La primera ejecución creará `data/app.db` y copiará los datos de `data/seed.json`.

## Despliegue en servidor

1. Copia toda la carpeta `version2/` al hosting (mantén `data/` con permisos de lectura/escritura).
2. Configura tu servidor web (Apache/Nginx) para apuntar el DocumentRoot a `version2/public`.
   - En Apache, asegúrate de permitir `AllowOverride All` para que `.htaccess` redirija `/api/*` a PHP.
   - En Nginx, crea un location `/api/` que pase las peticiones a `php-fpm` ejecutando `api/router.php`.
3. Verifica que PHP pueda escribir en `version2/data` para guardar los cambios de la base.

## API

- `GET /api/products` — Lista completa.
- `POST /api/products` — Crea (campos: name, description, image, price, buyLink).
- `PUT /api/products/{id}` — Actualiza un producto.
- `DELETE /api/products/{id}` — Elimina.

Los endpoints de `transactions` y `testimonials` siguen el mismo patrón.

## Backups

Los datos persisten en `version2/data/app.db`. Haz copias periódicas de ese archivo para conservar tu inventario y testimonios.
