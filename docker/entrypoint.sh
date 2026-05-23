#!/bin/sh
set -e

cd /var/www/html

# Create SQLite DB if not exists
touch database/database.sqlite
chown www-data:www-data database/database.sqlite

# Run migrations
php artisan migrate --force

# Clear & cache config for production
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Start services
exec /usr/bin/supervisord -c /etc/supervisord.conf
