#!/bin/sh
set -eu

cd /var/www/html

export DB_HOST="${DB_HOST:?DB_HOST must be set by the container environment}"
export DB_PORT="${DB_PORT:?DB_PORT must be set by the container environment}"
export DB_DATABASE="${DB_DATABASE:?DB_DATABASE must be set by the container environment}"
export DB_USERNAME="${DB_USERNAME:?DB_USERNAME must be set by the container environment}"
export DB_PASSWORD="${DB_PASSWORD:?DB_PASSWORD must be set by the container environment}"

if [ ! -f .env ]; then
    cp .env.example .env
fi

php artisan config:clear

if ! grep -Eq '^APP_KEY=.+' .env; then
    php artisan key:generate --force
fi

attempt=1
max_attempts=30

until php artisan migrate --force; do
    if [ "$attempt" -ge "$max_attempts" ]; then
        echo "Database migrations did not complete after $max_attempts attempts." >&2
        exit 1
    fi

    echo "Database is not ready yet. Retrying migration ($attempt/$max_attempts)..." >&2
    attempt=$((attempt + 1))
    sleep 2
done

exec "$@"
