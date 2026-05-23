#!/bin/sh
set -e

cd /var/www/html

# Ensure database file exists and is writable
touch database/database.sqlite
chown www-data:www-data database/database.sqlite
chmod 666 database/database.sqlite

# Run migrations (--force required in production)
php artisan migrate --force

# Cache config/routes/views for performance
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Start nginx + php-fpm via supervisor
exec /usr/bin/supervisord -c /etc/supervisord.conf
